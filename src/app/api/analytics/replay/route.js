import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { requireStaffPermission } from "@/lib/server/auth";
import { sanitizeText, checkRateLimit, getClientIp } from "@/lib/server/security";

export const dynamic = "force-dynamic";

const REPLAY_DIR = path.join(process.cwd(), ".bb_replays");
const MAX_FRAMES_PER_SESSION = 400;
const BOT_UA_RE = /bot|crawler|spider|headless|lighthouse|uptime|slurp|bingpreview|facebookexternalhit|curl|wget|python-requests/i;

function safeSessionKey(raw) {
  const clean = String(raw || "").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 80);
  return clean.length >= 4 ? clean : "";
}

async function ensureReplayDir() {
  await fs.mkdir(REPLAY_DIR, { recursive: true });
}

export async function POST(req) {
  try {
    const ua = req.headers.get("user-agent") || "";
    if (BOT_UA_RE.test(ua)) {
      return NextResponse.json({ ok: true, skipped: "bot" });
    }

    const ip = getClientIp(req);
    const rl = checkRateLimit(`replay:${ip}`, 180, 60_000);
    if (!rl.allowed) {
      return NextResponse.json({ ok: true, skipped: "rate_limit" });
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    const sessionKey = safeSessionKey(body.sessionId);
    if (!sessionKey) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    const incomingFrames = Array.isArray(body.frames) ? body.frames : [];
    if (incomingFrames.length === 0) {
      return NextResponse.json({ ok: true });
    }

    const vw = Math.min(2560, Math.max(240, Number(body.vw) || 390));
    const vh = Math.min(1800, Math.max(320, Number(body.vh) || 844));

    const cleanFrames = incomingFrames.slice(0, 60).map((f) => ({
      t: Math.max(0, Number(f.t) || 0),
      kind: sanitizeText(f.kind || "move", 16),
      path: sanitizeText(f.path || "/", 220),
      x: f.x !== undefined ? Math.round(Number(f.x) || 0) : undefined,
      y: f.y !== undefined ? Math.round(Number(f.y) || 0) : undefined,
      scrollX: f.scrollX !== undefined ? Math.round(Number(f.scrollX) || 0) : undefined,
      scrollY: f.scrollY !== undefined ? Math.round(Number(f.scrollY) || 0) : undefined,
      label: f.label ? sanitizeText(f.label, 80) : undefined,
      vw: f.vw ? Math.min(2560, Math.max(240, Number(f.vw) || vw)) : undefined,
      vh: f.vh ? Math.min(1800, Math.max(320, Number(f.vh) || vh)) : undefined,
    }));

    await ensureReplayDir();
    const filePath = path.join(REPLAY_DIR, `${sessionKey}.json`);

    let existing = { sessionId: sessionKey, vw, vh, startedAt: Date.now(), frames: [] };
    try {
      const raw = await fs.readFile(filePath, "utf8");
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.frames)) {
        existing = parsed;
      }
    } catch {}

    const merged = [...existing.frames, ...cleanFrames].slice(-MAX_FRAMES_PER_SESSION);
    const payload = {
      sessionId: sessionKey,
      vw: existing.vw || vw,
      vh: existing.vh || vh,
      startedAt: existing.startedAt || Date.now(),
      updatedAt: Date.now(),
      frames: merged,
    };

    await fs.writeFile(filePath, JSON.stringify(payload), "utf8");

    // Light probabilistic disk cleanup (>7 days old)
    if (Math.random() < 0.02) {
      const cutoff = Date.now() - 7 * 86400_000;
      const files = await fs.readdir(REPLAY_DIR).catch(() => []);
      for (const file of files.slice(0, 50)) {
        if (!file.endsWith(".json")) continue;
        const fp = path.join(REPLAY_DIR, file);
        const st = await fs.stat(fp).catch(() => null);
        if (st && st.mtimeMs < cutoff) {
          await fs.unlink(fp).catch(() => {});
        }
      }
    }

    return NextResponse.json({ ok: true, count: merged.length });
  } catch (err) {
    console.error("POST /api/analytics/replay error:", err);
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}

export async function GET(req) {
  const { errorResponse } = await requireStaffPermission("dashboard.view");
  if (errorResponse) return errorResponse;

  try {
    const { searchParams } = new URL(req.url);
    const sessionKey = safeSessionKey(searchParams.get("sessionId"));
    if (!sessionKey) {
      return NextResponse.json({ error: "Valid sessionId required" }, { status: 400 });
    }

    const filePath = path.join(REPLAY_DIR, `${sessionKey}.json`);
    const raw = await fs.readFile(filePath, "utf8").catch(() => null);
    if (!raw) {
      return NextResponse.json({ sessionId: sessionKey, vw: 390, vh: 844, frames: [] });
    }

    const parsed = JSON.parse(raw);
    return NextResponse.json({
      sessionId: sessionKey,
      vw: parsed.vw || 390,
      vh: parsed.vh || 844,
      startedAt: parsed.startedAt || Date.now(),
      frames: Array.isArray(parsed.frames) ? parsed.frames : [],
    });
  } catch (err) {
    console.error("GET /api/analytics/replay error:", err);
    return NextResponse.json({ error: "Failed to load replay recording" }, { status: 500 });
  }
}
