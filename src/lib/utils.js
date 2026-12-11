import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function formatPrice(amount) {
  return new Intl.NumberFormat('bn-BD', {
    style: 'currency',
    currency: 'BDT',
    maximumFractionDigits: 0
  }).format(amount).replace('BDT', '৳');
}

const SECONDARY_IMAGE_BY_ID = {
  "bb-elec-1": "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=800&q=80",
  "bb-elec-2": "https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?auto=format&fit=crop&w=800&q=80",
  "bb-elec-3": "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=800&q=80",
  "bb-men-1": "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=800&q=80",
  "bb-men-2": "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=800&q=80",
  "bb-men-3": "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=800&q=80",
  "bb-wom-1": "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80",
  "bb-wom-2": "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=80",
  "bb-wom-3": "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80",
  "bb-groc-1": "https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?auto=format&fit=crop&w=800&q=80",
  "bb-groc-2": "https://images.unsplash.com/photo-1620706857370-e1a9770e8bb1?auto=format&fit=crop&w=800&q=80",
  "bb-groc-3": "https://images.unsplash.com/photo-1601493700631-2b16ec4b4716?auto=format&fit=crop&w=800&q=80",
  "bb-kit-1": "https://images.unsplash.com/photo-1585515320310-259814833e62?auto=format&fit=crop&w=800&q=80",
  "bb-kit-2": "https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=800&q=80",
  "bb-kit-3": "https://images.unsplash.com/photo-1517256064527-09c73fc73e38?auto=format&fit=crop&w=800&q=80",
  "bb-beau-1": "https://images.unsplash.com/photo-1526947425960-945c6e72858f?auto=format&fit=crop&w=800&q=80",
  "bb-beau-2": "https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?auto=format&fit=crop&w=800&q=80",
  "bb-kid-1": "https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=800&q=80",
  "bb-kid-2": "https://images.unsplash.com/photo-1581235720704-06d3acfcb36f?auto=format&fit=crop&w=800&q=80",
};

const CATEGORY_FALLBACK_SECONDARY = {
  "Electronics & Gadgets": "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",
  "Men's Fashion": "https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=800&q=80",
  "Women's Fashion": "https://images.unsplash.com/photo-1483985988635-767283938a84?auto=format&fit=crop&w=800&q=80",
  "Grocery & Organic": "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80",
  "Home & Kitchen": "https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=800&q=80",
  "Health & Beauty": "https://images.unsplash.com/photo-1612817288484-6f916006741a?auto=format&fit=crop&w=800&q=80",
  "Baby & Kids": "https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=800&q=80",
};

export function getSecondaryImage(product) {
  if (!product) return "";
  if (product.secondaryImage) return product.secondaryImage;
  if (SECONDARY_IMAGE_BY_ID[product.id]) return SECONDARY_IMAGE_BY_ID[product.id];
  return CATEGORY_FALLBACK_SECONDARY[product.category] || product.image;
}

export function getProductGallery(product) {
  if (!product) return [];
  if (Array.isArray(product.gallery) && product.gallery.length > 0) {
    return product.gallery;
  }
  const sec = getSecondaryImage(product);
  const third = CATEGORY_FALLBACK_SECONDARY[product.category] || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80";
  return Array.from(new Set([product.image, sec, third].filter(Boolean)));
}

const CATEGORY_IMAGE_MAP = {
  "Electronics & Gadgets": "https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=700&q=80",
  "Men's Fashion": "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=700&q=80",
  "Women's Fashion": "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=700&q=80",
  "Grocery & Organic": "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=700&q=80",
  "Home & Kitchen": "https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=700&q=80",
  "Health & Beauty": "https://images.unsplash.com/photo-1608248597359-2d1f95304192?auto=format&fit=crop&w=700&q=80",
  "Baby & Kids": "https://images.unsplash.com/photo-1522771930-78848d9293e8?auto=format&fit=crop&w=700&q=80",
};

export function getCategoryImage(cat) {
  if (cat?.image) return cat.image;
  const key = typeof cat === "string" ? cat : cat?.id || cat?.name;
  return (
    CATEGORY_IMAGE_MAP[key] ||
    "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=700&q=80"
  );
}

export function formatWhatsAppPhone(rawNumber, fallback = "01712000777") {
  const digits = String(rawNumber || fallback).replace(/\D/g, "");
  if (!digits) return "8801712000777";
  if (digits.startsWith("880")) return digits;
  if (digits.startsWith("0")) return `88${digits}`;
  return `880${digits}`;
}

export function getWhatsAppUrl(rawNumber, message = "") {
  const phone = formatWhatsAppPhone(rawNumber);
  if (!message) return `https://wa.me/${phone}`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}


