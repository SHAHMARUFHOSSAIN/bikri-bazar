import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import { requireUser } from "@/lib/server/auth";

const IMAGE_EXTENSIONS = new Set([".png", ".jpg", ".jpeg", ".webp", ".gif", ".ico", ".svg"]);
const IMAGE_MIME_PREFIXES = ["image/png", "image/jpeg", "image/webp", "image/gif", "image/x-icon", "image/vnd.microsoft.icon", "image/svg+xml"];
const VIDEO_EXTENSIONS = new Set([".mp4", ".webm", ".mov"]);
const VIDEO_MIME_PREFIXES = ["video/mp4", "video/webm", "video/quicktime"];
const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_VIDEO_BYTES = 25 * 1024 * 1024; // 25 MB

export async function POST(req) {
  const { user, errorResponse } = await requireUser();
  if (errorResponse) return errorResponse;

  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file || typeof file === "string") {
      return NextResponse.json({ error: "No file provided." }, { status: 400 });
    }

    const ext = path.extname(file.name || "").toLowerCase() || ".png";
    const mime = (file.type || "").toLowerCase();
    const isVideo = VIDEO_EXTENSIONS.has(ext) || VIDEO_MIME_PREFIXES.some((m) => mime.startsWith(m));
    const isImage = IMAGE_EXTENSIONS.has(ext) && (IMAGE_MIME_PREFIXES.some((m) => mime.startsWith(m)) || ext === ".ico");

    if (isVideo) {
      if (user.userType === "CUSTOMER") {
        return NextResponse.json({ error: "Only staff can upload product videos." }, { status: 403 });
      }
      if (file.size > MAX_VIDEO_BYTES) {
        return NextResponse.json({ error: "Video exceeds maximum 25MB limit." }, { status: 400 });
      }
    } else if (isImage) {
      if (file.size > MAX_IMAGE_BYTES) {
        return NextResponse.json({ error: "Image exceeds maximum 5MB limit." }, { status: 400 });
      }
    } else {
      return NextResponse.json(
        { error: "Unsupported format. Allowed images: PNG, JPG, WebP, GIF, ICO. Videos: MP4, WebM, MOV." },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const safeName = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;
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
