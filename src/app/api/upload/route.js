import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import { requireUser } from "@/lib/server/auth";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const IMAGE_EXTENSIONS = new Set([".png", ".jpg", ".jpeg", ".webp", ".gif", ".ico", ".svg", ".avif", ".heic", ".heif"]);
const VIDEO_EXTENSIONS = new Set([".mp4", ".webm", ".mov", ".m4v", ".3gp", ".mkv", ".avi"]);
const MAX_IMAGE_BYTES = 15 * 1024 * 1024; // 15 MB
const MAX_VIDEO_BYTES = 80 * 1024 * 1024; // 80 MB

const EXT_BY_MIME = {
  "image/png": ".png",
  "image/jpeg": ".jpg",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/svg+xml": ".svg",
  "image/avif": ".avif",
  "image/heic": ".heic",
  "image/heif": ".heif",
  "video/mp4": ".mp4",
  "video/webm": ".webm",
  "video/quicktime": ".mov",
  "video/x-m4v": ".m4v",
  "video/3gpp": ".3gp",
  "video/x-matroska": ".mkv",
};

export async function POST(req) {
  const { user, errorResponse } = await requireUser();
  if (errorResponse) return errorResponse;

  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file || typeof file === "string") {
      return NextResponse.json({ error: "No file provided." }, { status: 400 });
    }

    const mime = (file.type || "").toLowerCase().split(";")[0].trim();
    const rawExt = path.extname(file.name || "").toLowerCase();
    const ext = rawExt || EXT_BY_MIME[mime] || ".png";

    const isVideo = VIDEO_EXTENSIONS.has(ext) || mime.startsWith("video/");
    const isImage = !isVideo && (IMAGE_EXTENSIONS.has(ext) || mime.startsWith("image/"));

    if (isVideo) {
      if (user.userType === "CUSTOMER") {
        return NextResponse.json({ error: "Only staff can upload product videos." }, { status: 403 });
      }
      if (file.size > MAX_VIDEO_BYTES) {
        return NextResponse.json({ error: "Video exceeds maximum 80MB limit." }, { status: 400 });
      }
    } else if (isImage) {
      if (file.size > MAX_IMAGE_BYTES) {
        return NextResponse.json({ error: "Image exceeds maximum 15MB limit." }, { status: 400 });
      }
    } else {
      return NextResponse.json(
        { error: "Unsupported format. Allowed images: PNG, JPG, WebP, GIF, AVIF. Videos: MP4, WebM, MOV." },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const safeExt = /^[a-z0-9.]+$/i.test(ext) ? ext : isVideo ? ".mp4" : ".jpg";
    const safeName = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${safeExt}`;
    const uploadDir = path.join(process.cwd(), "public", "uploads");
    await fs.mkdir(uploadDir, { recursive: true });
    await fs.writeFile(path.join(uploadDir, safeName), buffer);

    return NextResponse.json({
      url: `/api/uploads/${safeName}`,
      fileName: safeName,
      uploadedBy: user.id,
      mediaType: isVideo ? "video" : "image",
    });
  } catch (err) {
    console.error("File upload error:", err);
    return NextResponse.json({ error: "File upload failed." }, { status: 500 });
  }
}
