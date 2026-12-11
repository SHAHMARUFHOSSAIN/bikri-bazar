import prisma from "@/lib/server/prisma";

export async function generateMetadata({ params }) {
  const idOrSlug = params?.id;
  if (!idOrSlug) return {};

  try {
    const product = await prisma.product.findFirst({
      where: {
        deletedAt: null,
        status: "PUBLISHED",
        OR: [{ id: idOrSlug }, { slug: idOrSlug }],
      },
      select: {
        name: true,
        bengaliName: true,
        shortDescription: true,
        description: true,
        price: true,
        image: true,
        categoryName: true,
      },
    });

    if (!product) return {};

    const title = `${product.name}${product.bengaliName ? ` | ${product.bengaliName}` : ""} — Bikri Bazar`;
    const description =
      product.shortDescription ||
      (product.description ? product.description.slice(0, 160) : null) ||
      `${product.name} — ৳${product.price}. Cash on Delivery nationwide in Bangladesh.`;

    const rawImg = String(product.image || "");
    const images = rawImg.startsWith("http") ? [{ url: rawImg, alt: product.name }] : undefined;

    return {
      title,
      description,
      openGraph: {
        title,
        description,
        type: "website",
        ...(images ? { images } : {}),
      },
      other: {
        "product:price:amount": String(product.price),
        "product:price:currency": "BDT",
      },
    };
  } catch {
    return {};
  }
}

export default function ProductDetailLayout({ children }) {
  return children;
}
