import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export const dynamic = "force-dynamic";

const MIME_BY_EXT = {
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".mov": "video/quicktime",
  ".m4v": "video/x-m4v",
  ".3gp": "video/3gpp",
  ".mkv": "video/x-matroska",
  ".avi": "video/x-msvideo",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".avif": "image/avif",
  ".heic": "image/heic",
  ".heif": "image/heif",
  ".ico": "image/x-icon",
  ".svg": "image/svg+xml",
};

export async function GET(request, { params }) {
  try {
    const rawName = String(params?.filename || "");
    const safeName = path.basename(rawName);
    if (!safeName || safeName !== rawName || !/^[a-zA-Z0-9._-]+$/.test(safeName)) {
      return new NextResponse("Invalid filename", { status: 400 });
    }

    const filePath = path.join(process.cwd(), "public", "uploads", safeName);
    if (!fs.existsSync(filePath)) {
      return new NextResponse("File not found", { status: 404 });
    }

    const ext = path.extname(safeName).toLowerCase();
    const contentType = MIME_BY_EXT[ext] || "application/octet-stream";
    const stat = fs.statSync(filePath);
    const fileSize = stat.size;
    const range = request.headers.get("range");

    if (range && contentType.startsWith("video/") && fileSize > 0) {
      const parts = range.replace(/bytes=/, "").split("-");
      const start = Math.min(fileSize - 1, Math.max(0, parseInt(parts[0], 10) || 0));
      const parsedEnd = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
      const end = Math.max(start, Math.min(fileSize - 1, Number.isNaN(parsedEnd) ? fileSize - 1 : parsedEnd));
      const chunkSize = Math.max(1, end - start + 1);
      const stream = fs.createReadStream(filePath, { start, end });

      return new NextResponse(stream, {
        status: 206,
        headers: {
          "Content-Range": `bytes ${start}-${end}/${fileSize}`,
          "Accept-Ranges": "bytes",
          "Content-Length": String(chunkSize),
          "Content-Type": contentType,
          "Cache-Control": "public, max-age=31536000, immutable",
        },
      });
    }

    const stream = fs.createReadStream(filePath);
    return new NextResponse(stream, {
      status: 200,
      headers: {
        "Content-Length": String(fileSize),
        "Content-Type": contentType,
        ...(contentType.startsWith("video/") ? { "Accept-Ranges": "bytes" } : {}),
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (err) {
    console.error("GET /api/uploads/[filename] error:", err);
    return new NextResponse("Failed to stream file", { status: 500 });
  }
}
