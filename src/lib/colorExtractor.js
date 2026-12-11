"use client";

export const LUXURY_BRAND_PALETTES = [
  {
    nameBn: "অবসিডিয়ান ও গোল্ড (লাক্সারি)",
    nameEn: "Obsidian & Champagne Gold",
    primary: "#0C0D10",
    accent: "#B58D3D",
  },
  {
    nameBn: "রয়্যাল স্যাফায়ার ও অ্যাম্বার",
    nameEn: "Royal Sapphire & Amber",
    primary: "#13294B",
    accent: "#D97706",
  },
  {
    nameBn: "হেরিটেজ এমারেল্ড ও গোল্ড",
    nameEn: "Heritage Emerald & Gold",
    primary: "#153E2F",
    accent: "#B58D3D",
  },
  {
    nameBn: "ক্রিমসন ও চারকোল",
    nameEn: "Crimson & Charcoal",
    primary: "#881337",
    accent: "#1C1D22",
  },
];

function componentToHex(c) {
  const hex = Math.max(0, Math.min(255, Math.round(c))).toString(16);
  return hex.length === 1 ? "0" + hex : hex;
}

function rgbToHex(r, g, b) {
  return "#" + componentToHex(r) + componentToHex(g) + componentToHex(b);
}

export function hexToRgbChannels(hex, fallback = "12 13 16") {
  if (!hex || typeof hex !== "string") return fallback;
  const clean = hex.replace("#", "").trim();
  const full = clean.length === 3
    ? clean.split("").map((c) => c + c).join("")
    : clean;
  if (full.length !== 6) return fallback;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return fallback;
  return `${r} ${g} ${b}`;
}

export function brightenForDarkBg(hex) {
  if (!hex || typeof hex !== "string") return "#D4AF37";
  const clean = hex.replace("#", "").trim();
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
  if (full.length !== 6) return "#D4AF37";
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return "#D4AF37";
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  if (lum >= 0.55) return hex;
  // If accent is dark (e.g., charcoal #1C1D22), brighten warmly so it reads crisply on dark surfaces
  if (Math.max(r, g, b) - Math.min(r, g, b) < 25) {
    return "#E5C17B";
  }
  const boost = 0.65 / Math.max(lum, 0.15);
  return rgbToHex(
    Math.min(255, r * boost + 28),
    Math.min(255, g * boost + 28),
    Math.min(255, b * boost + 28)
  );
}

function getLuminance(r, g, b) {
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

function darkenForLightBg(r, g, b, maxLum = 0.48) {
  let cr = r;
  let cg = g;
  let cb = b;
  let lum = getLuminance(cr, cg, cb);
  if (lum <= maxLum) return { r: cr, g: cg, b: cb };
  const factor = maxLum / Math.max(lum, 0.01);
  return {
    r: cr * factor,
    g: cg * factor,
    b: cb * factor,
  };
}

function colorDistance(c1, c2) {
  return Math.sqrt(
    Math.pow(c1.r - c2.r, 2) +
    Math.pow(c1.g - c2.g, 2) +
    Math.pow(c1.b - c2.b, 2)
  );
}

/**
 * Extracts dominant readable primary and accent colors from an image URL or Data URL.
 */
export function extractBrandColorsFromImage(imageUrl) {
  return new Promise((resolve) => {
    const fallback = { primary: "#0C0D10", accent: "#B58D3D" };
    if (!imageUrl || typeof window === "undefined" || typeof document === "undefined") {
      resolve(fallback);
      return;
    }

    const img = new Image();
    img.crossOrigin = "anonymous";

    img.onload = () => {
      try {
        const size = 48;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(fallback);
          return;
        }

        ctx.drawImage(img, 0, 0, size, size);
        const { data } = ctx.getImageData(0, 0, size, size);

        const buckets = new Map();
        const step = 24;

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const a = data[i + 3];

          // Skip transparent or near-white background pixels
          if (a < 128) continue;
          if (r > 235 && g > 235 && b > 235) continue;

          const qr = Math.round(r / step) * step;
          const qg = Math.round(g / step) * step;
          const qb = Math.round(b / step) * step;
          const key = `${qr},${qg},${qb}`;

          const maxC = Math.max(r, g, b);
          const minC = Math.min(r, g, b);
          const saturation = maxC === 0 ? 0 : (maxC - minC) / maxC;

          const existing = buckets.get(key);
          if (existing) {
            existing.count += 1;
            existing.rSum += r;
            existing.gSum += g;
            existing.bSum += b;
            existing.satSum += saturation;
          } else {
            buckets.set(key, {
              count: 1,
              rSum: r,
              gSum: g,
              bSum: b,
              satSum: saturation,
            });
          }
        }

        if (buckets.size === 0) {
          resolve(fallback);
          return;
        }

        const candidates = Array.from(buckets.values())
          .map((item) => {
            const r = item.rSum / item.count;
            const g = item.gSum / item.count;
            const b = item.bSum / item.count;
            const sat = item.satSum / item.count;
            // Weight frequency + vibrancy slightly so logo brand hues win over grey shadows
            const score = item.count * (1 + sat * 1.4);
            return { r, g, b, sat, count: item.count, score };
          })
          .sort((a, b) => b.score - a.score);

        const top = candidates[0];
        const safePrimaryRgb = darkenForLightBg(top.r, top.g, top.b, 0.45);
        const primary = rgbToHex(safePrimaryRgb.r, safePrimaryRgb.g, safePrimaryRgb.b);

        // Pick a visually distinct second color from the logo for the accent
        const distinctSecond = candidates.find(
          (c) => colorDistance(c, top) >= 65 && (c.sat > 0.15 || getLuminance(c.r, c.g, c.b) < 0.7)
        );

        let accent = "#B58D3D";
        if (distinctSecond) {
          const safeAccentRgb = darkenForLightBg(distinctSecond.r, distinctSecond.g, distinctSecond.b, 0.62);
          accent = rgbToHex(safeAccentRgb.r, safeAccentRgb.g, safeAccentRgb.b);
        } else if (top.sat > 0.25) {
          // Single-hue colorful logo: use the vibrant original hue as accent and darker obsidian as primary
          const safeAccentRgb = darkenForLightBg(top.r, top.g, top.b, 0.60);
          accent = rgbToHex(safeAccentRgb.r, safeAccentRgb.g, safeAccentRgb.b);
        }

        resolve({ primary, accent });
      } catch (err) {
        console.warn("Logo color extraction fallback:", err);
        resolve(fallback);
      }
    };

    img.onerror = () => resolve(fallback);
    img.src = imageUrl;
  });
}
