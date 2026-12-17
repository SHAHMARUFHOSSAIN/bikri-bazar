import { NextResponse } from "next/server";
import prisma from "@/lib/server/prisma";

export const dynamic = "force-dynamic";

export async function GET(req, { params }) {
  try {
    const id = params?.id;
    if (!id) {
      return NextResponse.json({ error: "Product ID required" }, { status: 400 });
    }

    const { searchParams } = new URL(req.url);
    const slot = searchParams.get("slot") || "";
    const indexParam = searchParams.get("index");

    const product = await prisma.product.findFirst({
      where: { id, deletedAt: null },
      select: { image: true, secondaryImage: true, galleryJson: true },
    });

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    let parsedGallery = [];
    try {
      const g = product.galleryJson ? JSON.parse(product.galleryJson) : [];
      if (Array.isArray(g)) parsedGallery = g;
    } catch {}

    const allImages = Array.from(
      new Set([product.image, product.secondaryImage, ...parsedGallery].filter(Boolean))
    );

    let raw = allImages[0] || "";
    if (slot === "secondary" && product.secondaryImage) {
      raw = product.secondaryImage;
    } else if (indexParam !== null) {
      const idx = Math.max(0, Math.min(allImages.length - 1, Number(indexParam) || 0));
      raw = allImages[idx] || allImages[0] || "";
    }

    if (!raw) {
      return NextResponse.json({ error: "No media found" }, { status: 404 });
    }

    if (raw.startsWith("http://") || raw.startsWith("https://")) {
      return NextResponse.redirect(raw, 302);
    }

    if (raw.startsWith("/")) {
      const origin = process.env.NEXT_PUBLIC_SITE_URL || "https://bikribazar.com";
      return NextResponse.redirect(`${origin.replace(/\/$/, "")}${raw}`, 302);
    }

    const match = raw.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/);
    if (!match) {
      return NextResponse.json({ error: "Unsupported image format" }, { status: 400 });
    }

    const mime = match[1];
    const buffer = Buffer.from(match[2], "base64");
    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": mime,
        "Content-Length": String(buffer.length),
        "Cache-Control": "public, max-age=86400",
      },
    });
  } catch (err) {
    console.error("GET /api/products/[id]/media error:", err);
    return NextResponse.json({ error: "Failed to serve product media" }, { status: 500 });
  }
}
