import crypto from "crypto";
import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import prisma from "./prisma";

export const SESSION_COOKIE_NAME = "bikri_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getSecretKey() {
  const secret = process.env.AUTH_SECRET || "bikri-bazar-dev-fallback-secret-change-me";
  return new TextEncoder().encode(secret);
}

export async function hashPassword(password) {
  return bcrypt.hash(String(password), 10);
}

export async function verifyPassword(password, hash) {
  if (!hash) return false;
  return bcrypt.compare(String(password), hash);
}

export function hashToken(token) {
  return crypto.createHash("sha256").update(String(token)).digest("hex");
}

export async function signSessionJwt(payload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .sign(getSecretKey());
}

export async function verifySessionJwt(token) {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    return payload;
  } catch {
    return null;
  }
}

export function getClientIp(req) {
  const xff = req?.headers?.get?.("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim();
  return req?.headers?.get?.("x-real-ip") || "127.0.0.1";
}

/**
 * Basic Origin/Referer check for state-changing requests (CSRF defense-in-depth).
 */
export function assertSameOrigin(req) {
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (!origin || !host) return true; // non-browser or curl/same-origin without Origin header
  try {
    const originHost = new URL(origin).host;
    return originHost === host;
  } catch {
    return false;
  }
}

/**
 * Strip dangerous script/control characters from plain-text inputs.
 */
export function sanitizeText(val, maxLen = 2000) {
  if (val === null || val === undefined) return "";
  return String(val)
    .replace(/<\s*script[^>]*>.*?<\s*\/\s*script\s*>/gis, "")
    .replace(/[<>]/g, "")
    .trim()
    .slice(0, maxLen);
}

export function slugify(text) {
  return String(text || "")
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// ==========================================
// IN-MEMORY SLIDING-WINDOW RATE LIMITER
// ==========================================
const rateBuckets = globalThis.__bikriRateBuckets || new Map();
if (!globalThis.__bikriRateBuckets) {
  globalThis.__bikriRateBuckets = rateBuckets;
}

export function checkRateLimit(key, limit = 60, windowMs = 60_000) {
  const now = Date.now();
  const entry = rateBuckets.get(key);
  if (!entry || now > entry.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: limit - 1 };
  }
  if (entry.count >= limit) {
    return { allowed: false, remaining: 0, retryAfterMs: entry.resetAt - now };
  }
  entry.count += 1;
  return { allowed: true, remaining: limit - entry.count };
}

// ==========================================
// PURE NODE RFC-6238 TOTP (2FA)
// ==========================================
const BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

export function generateBase32Secret(byteLength = 20) {
  const bytes = crypto.randomBytes(byteLength);
  let bits = 0;
  let value = 0;
  let output = "";
  for (const byte of bytes) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) {
    output += BASE32_ALPHABET[(value << (5 - bits)) & 31];
  }
  return output;
}

function decodeBase32(secret) {
  const cleaned = String(secret || "").toUpperCase().replace(/[^A-Z2-7]/g, "");
  let bits = 0;
  let value = 0;
  const bytes = [];
  for (const char of cleaned) {
    const idx = BASE32_ALPHABET.indexOf(char);
    if (idx === -1) continue;
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return Buffer.from(bytes);
}

function hotp(secretBuffer, counter) {
  const buf = Buffer.alloc(8);
  buf.writeBigInt64BE(BigInt(counter));
  const hmac = crypto.createHmac("sha1", secretBuffer).update(buf).digest();
  const offset = hmac[hmac.length - 1] & 0x0f;
  const code =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff);
  return String(code % 1_000_000).padStart(6, "0");
}

export function verifyTotpCode(secret, code, windowSteps = 1) {
  const cleanCode = String(code || "").trim();
  if (!/^\d{6}$/.test(cleanCode) || !secret) return false;
  const keyBuf = decodeBase32(secret);
  const currentStep = Math.floor(Date.now() / 1000 / 30);
  for (let delta = -windowSteps; delta <= windowSteps; delta++) {
    if (hotp(keyBuf, currentStep + delta) === cleanCode) {
      return true;
    }
  }
  return false;
}

export function buildTotpUri(accountLabel, secret, issuer = "Bikri Bazar") {
  return `otpauth://totp/${encodeURIComponent(issuer)}:${encodeURIComponent(accountLabel)}?secret=${secret}&issuer=${encodeURIComponent(issuer)}&digits=6&period=30`;
}

// ==========================================
// AUDIT & ERROR LOGGERS
// ==========================================
export async function logAdminActivity({ userId, action, entityType, entityId, details, ipAddress }) {
  try {
    await prisma.adminActivityLog.create({
      data: {
        userId: userId || null,
        action,
        entityType,
        entityId: entityId ? String(entityId) : null,
        details: details ? JSON.stringify(details) : null,
        ipAddress: ipAddress || null,
      },
    });
  } catch (err) {
    console.error("Failed to write AdminActivityLog:", err);
  }
}

export async function logServerError(source, error, context = null) {
  try {
    await prisma.errorLog.create({
      data: {
        source,
        message: error?.message || String(error),
        stack: error?.stack || null,
        context: context ? JSON.stringify(context) : null,
      },
    });
  } catch (err) {
    console.error("Failed to write ErrorLog:", err);
  }
}
