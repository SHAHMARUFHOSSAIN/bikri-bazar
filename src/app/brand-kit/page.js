"use client";

import { useState } from "react";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import { useCMS } from "../../context/CMSContext";
import { useLanguage } from "../../context/LanguageContext";
import { Download, Check, Sparkles, Palette, Image as ImageIcon, FileCode2 } from "lucide-react";

function buildEmblemSvg({ primary = "#0C0D10", accent = "#D4AF37", transparentBox = false, size = 1024 }) {
  if (transparentBox) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M12.5 13V10.5C12.5 7.46243 14.9624 5 18 5C21.0376 5 23.5 7.46243 23.5 10.5V13" stroke="${accent}" stroke-width="1.9" stroke-linecap="round"/>
  <path d="M7.5 13.5C7.5 12.6716 8.17157 12 9 12H27C27.8284 12 28.5 12.6716 28.5 13.5L29.6 27.5C29.74 29.27 28.34 30.8 26.56 30.8H9.44C7.66 30.8 6.26 29.27 6.4 27.5L7.5 13.5Z" stroke="${primary}" stroke-width="1.8"/>
  <path d="M15 18.2H18.8C20.1 18.2 21 19 21 20.1C21 21.1 20.3 21.8 19.2 22C20.5 22.2 21.4 23 21.4 24.2C21.4 25.5 20.3 26.4 18.8 26.4H15V18.2Z" stroke="${accent}" stroke-width="1.65" stroke-linejoin="round"/>
</svg>`;
  }

  return `<svg width="${size}" height="${size}" viewBox="0 0 512 512" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect x="8" y="8" width="496" height="496" rx="136" fill="${primary}" stroke="${accent}" stroke-opacity="0.35" stroke-width="6"/>
  <g transform="translate(93.2 93.2) scale(9.0444)">
    <path d="M12.5 13V10.5C12.5 7.46243 14.9624 5 18 5C21.0376 5 23.5 7.46243 23.5 10.5V13" stroke="${accent}" stroke-width="1.9" stroke-linecap="round"/>
    <path d="M7.5 13.5C7.5 12.6716 8.17157 12 9 12H27C27.8284 12 28.5 12.6716 28.5 13.5L29.6 27.5C29.74 29.27 28.34 30.8 26.56 30.8H9.44C7.66 30.8 6.26 29.27 6.4 27.5L7.5 13.5Z" stroke="#FAF9F6" stroke-width="1.8"/>
    <path d="M15 18.2H18.8C20.1 18.2 21 19 21 20.1C21 21.1 20.3 21.8 19.2 22C20.5 22.2 21.4 23 21.4 24.2C21.4 25.5 20.3 26.4 18.8 26.4H15V18.2Z" stroke="${accent}" stroke-width="1.65" stroke-linejoin="round"/>
  </g>
</svg>`;
}

function escapeXml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildHorizontalSvg({
  primary = "#0C0D10",
  accent = "#B58D3D",
  darkMode = false,
  brandName = "BIKRI BAZAR",
  tagline = "ONLINE SHOPPING BANGLADESH",
  width = 2400,
  height = 600,
}) {
  const words = brandName.trim().split(/\s+/);
  const lastWord = words.length > 1 ? words.pop() : "";
  const firstPart = words.join(" ");

  const boxFill = darkMode ? "#18191F" : primary;
  const emblemStroke = darkMode ? "#D4AF37" : accent === "#B58D3D" ? "#D4AF37" : accent;
  const wordFirstFill = darkMode ? "#FFFFFF" : primary;
  const wordSecondFill = darkMode ? "#D4AF37" : accent;
  const taglineFill = darkMode ? "#C7C5BE" : "#6E6D68";

  return `<svg width="${width}" height="${height}" viewBox="0 0 1200 300" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect x="44" y="42" width="216" height="216" rx="58" fill="${boxFill}" stroke="${emblemStroke}" stroke-opacity="0.4" stroke-width="3"/>
  <g transform="translate(83 81) scale(3.82)">
    <path d="M12.5 13V10.5C12.5 7.46243 14.9624 5 18 5C21.0376 5 23.5 7.46243 23.5 10.5V13" stroke="${emblemStroke}" stroke-width="1.9" stroke-linecap="round"/>
    <path d="M7.5 13.5C7.5 12.6716 8.17157 12 9 12H27C27.8284 12 28.5 12.6716 28.5 13.5L29.6 27.5C29.74 29.27 28.34 30.8 26.56 30.8H9.44C7.66 30.8 6.26 29.27 6.4 27.5L7.5 13.5Z" stroke="#FAF9F6" stroke-width="1.8"/>
    <path d="M15 18.2H18.8C20.1 18.2 21 19 21 20.1C21 21.1 20.3 21.8 19.2 22C20.5 22.2 21.4 23 21.4 24.2C21.4 25.5 20.3 26.4 18.8 26.4H15V18.2Z" stroke="${emblemStroke}" stroke-width="1.65" stroke-linejoin="round"/>
  </g>
  <rect x="304" y="88" width="2.5" height="124" rx="1.25" fill="${wordSecondFill}" fill-opacity="0.35"/>
  <text x="352" y="156" font-family="'Plus Jakarta Sans', 'Inter', 'Segoe UI', Arial, sans-serif" font-size="94" font-weight="800" letter-spacing="-2.5">
    <tspan fill="${wordFirstFill}">${escapeXml(firstPart)}${lastWord ? " " : ""}</tspan>${
      lastWord ? `<tspan fill="${wordSecondFill}">${escapeXml(lastWord)}</tspan>` : ""
    }
  </text>
  <rect x="354" y="198" width="44" height="5" rx="2.5" fill="${wordSecondFill}"/>
  <text x="412" y="207" font-family="'Plus Jakarta Sans', 'Inter', 'Segoe UI', Arial, sans-serif" font-size="25" font-weight="600" letter-spacing="6" fill="${taglineFill}">${escapeXml(tagline.toUpperCase())}</text>
</svg>`;
}

export default function BrandKitPage() {
  const { siteSettings } = useCMS();
  const { lang } = useLanguage();
  const [useLiveColors, setUseLiveColors] = useState(false);
  const [downloadedId, setDownloadedId] = useState("");

  const activePrimary = useLiveColors ? siteSettings.brandPrimaryColor || "#0C0D10" : "#0C0D10";
  const activeAccent = useLiveColors ? siteSettings.brandAccentColor || "#B58D3D" : "#B58D3D";
  const emblemAccent = useLiveColors ? siteSettings.brandAccentColor || "#D4AF37" : "#D4AF37";
  const brandName = (siteSettings.siteName || "BIKRI BAZAR").toUpperCase();
  const tagline = (siteSettings.tagline || "Online Shopping Bangladesh").toUpperCase();

  const triggerDownload = (blob, filename, id) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setDownloadedId(id);
    setTimeout(() => setDownloadedId(""), 2200);
  };

  const downloadSvg = (svgContent, filename, id) => {
    const blob = new Blob([svgContent], { type: "image/svg+xml;charset=utf-8" });
    triggerDownload(blob, filename, id);
  };

  const downloadPng = (svgContent, width, height, filename, bgFill, id) => {
    const svgBlob = new Blob([svgContent], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);
    const img = new window.Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (bgFill) {
        ctx.fillStyle = bgFill;
        ctx.fillRect(0, 0, width, height);
      }
      ctx.drawImage(img, 0, 0, width, height);
      URL.revokeObjectURL(url);
      canvas.toBlob((pngBlob) => {
        if (pngBlob) triggerDownload(pngBlob, filename, id);
      }, "image/png");
    };
    img.src = url;
  };

  const assets = [
    {
      id: "emblem-badge",
      title: lang === "bn" ? "অ্যাপ ও প্রোফাইল আইকন লোগো (Square Emblem)" : "App & Social Profile Icon (Square Emblem)",
      desc: lang === "bn" ? "ফেসবুক পেজ, ইনস্টাগ্রাম, অ্যাপ আইকন বা favicon হিসেবে ব্যবহারের জন্য পারফেক্ট।" : "Ideal for social media profile pictures, favicons, stickers, and mobile app icons.",
      previewBg: "bg-[#FAF9F6]",
      width: 1024,
      height: 1024,
      fileBase: "bikri-bazar-emblem",
      svg: buildEmblemSvg({ primary: activePrimary, accent: emblemAccent, transparentBox: false, size: 1024 }),
      solidBg: "#FAF9F6",
    },
    {
      id: "mark-transparent",
      title: lang === "bn" ? "ট্রান্সপারেন্ট মনোগ্রাম মার্ক (Transparent Mark)" : "Minimal Transparent Monogram Mark",
      desc: lang === "bn" ? "যে কোনো ছবি, প্যাকেজিং বা পোস্টারের ওপর ওয়াটারমার্ক হিসেবে বসানোর জন্য।" : "Clean transparent icon paths for product watermarks, packaging, and stamps.",
      previewBg: "bg-[radial-gradient(#d4d0c5_1px,transparent_1px)] [background-size:14px_14px] bg-white",
      width: 1024,
      height: 1024,
      fileBase: "bikri-bazar-mark-transparent",
      svg: buildEmblemSvg({ primary: activePrimary, accent: activeAccent, transparentBox: true, size: 1024 }),
      solidBg: null,
    },
    {
      id: "horizontal-light",
      title: lang === "bn" ? "ফুল হরাইজন্টাল লোগো — লাইট ভার্সন" : "Full Horizontal Logo — Light Background",
      desc: lang === "bn" ? "ওয়েবসাইট, ইনভয়েস, বিজনেস কার্ড ও ডকুমেন্ট হেডারের জন্য।" : "Perfect for websites, printed invoices, letterheads, and light backgrounds.",
      previewBg: "bg-white",
      width: 2400,
      height: 600,
      fileBase: "bikri-bazar-logo-light",
      svg: buildHorizontalSvg({
        primary: activePrimary,
        accent: activeAccent,
        darkMode: false,
        brandName,
        tagline,
        width: 2400,
        height: 600,
      }),
      solidBg: "#FFFFFF",
      wide: true,
    },
    {
      id: "horizontal-dark",
      title: lang === "bn" ? "ফুল হরাইজন্টাল লোগো — ডার্ক ভার্সন" : "Full Horizontal Logo — Dark Background",
      desc: lang === "bn" ? "ব্যানার, ভিডিও আউট্রো ও ডার্ক থিমের পোস্টারের জন্য।" : "Designed for dark social banners, video overlays, packaging boxes, and dark footers.",
      previewBg: "bg-[#0C0D10]",
      width: 2400,
      height: 600,
      fileBase: "bikri-bazar-logo-dark",
      svg: buildHorizontalSvg({
        primary: activePrimary,
        accent: activeAccent,
        darkMode: true,
        brandName,
        tagline,
        width: 2400,
        height: 600,
      }),
      solidBg: "#0C0D10",
      wide: true,
    },
  ];

  return (
    <main className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#0C0D10]">
      <Navbar />

      <section className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#E6E2D8]">
          <div className="space-y-3 max-w-2xl">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-brand-accent">
              <Sparkles className="w-3.5 h-3.5" />
              {lang === "bn" ? "অফিসিয়াল ব্র্যান্ড কিট" : "OFFICIAL BRAND IDENTITY KIT"}
            </span>
            <h1 className="font-serif-luxury text-3xl sm:text-5xl font-semibold text-[#0C0D10]">
              {lang === "bn" ? "বিক্রি বাজার লোগো ডাউনলোড" : "Download Brand Logos"}
            </h1>
            <p className="text-sm text-[#6E6D68] leading-relaxed">
              {lang === "bn"
                ? "হাই-রেজোলিউশন ট্রান্সপারেন্ট PNG ও ভেক্টর SVG ফরম্যাটে লোগো ডাউনলোড করুন — সোশ্যাল মিডিয়া, প্যাকেজিং, ইনভয়েস বা যে কোনো জায়গায় সরাসরি ব্যবহার করতে পারবেন।"
                : "Download high-resolution transparent PNG and scalable vector SVG logos ready for social media, invoices, packaging, and external campaigns."}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setUseLiveColors((prev) => !prev)}
            className={`inline-flex items-center gap-2.5 px-4 py-2.5 rounded-full border text-[13px] font-semibold transition-all shrink-0 ${
              useLiveColors
                ? "bg-brand-primary text-white border-brand-primary shadow-sm"
                : "bg-white text-[#0C0D10] border-[#E6E2D8] hover:border-brand-primary"
            }`}
          >
            <Palette className="w-4 h-4 text-brand-accentBright" />
            <span>
              {useLiveColors
                ? lang === "bn"
                  ? "বর্তমান CMS থিম কালার চালু"
                  : "Using Active CMS Colors"
                : lang === "bn"
                ? "ক্লাসিক গোল্ড ও ব্ল্যাক কালার"
                : "Classic Obsidian & Gold"}
            </span>
          </button>
        </div>

        {/* Asset Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {assets.map((asset) => {
            const svgUri = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(asset.svg)}`;
            return (
              <div
                key={asset.id}
                className={`bg-white rounded-3xl border border-[#E6E2D8] overflow-hidden shadow-xs flex flex-col justify-between ${
                  asset.wide ? "md:col-span-2" : ""
                }`}
              >
                {/* Live Preview Stage */}
                <div
                  className={`${asset.previewBg} h-52 sm:h-60 flex items-center justify-center p-8 border-b border-[#E6E2D8]`}
                >
                  <img
                    src={svgUri}
                    alt={asset.title}
                    className={`${
                      asset.wide ? "max-h-28 sm:max-h-36 w-auto" : "w-32 h-32 sm:w-36 sm:h-36"
                    } object-contain`}
                  />
                </div>

                {/* Info & Download Buttons */}
                <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h3 className="font-editorial text-base font-bold text-[#0C0D10]">
                      {asset.title}
                    </h3>
                    <p className="text-[13px] text-[#6E6D68]">{asset.desc}</p>
                    <span className="inline-block text-[11px] font-mono text-brand-accent pt-1">
                      {asset.width} × {asset.height}px • SVG & PNG
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        downloadPng(
                          asset.svg,
                          asset.width,
                          asset.height,
                          `${asset.fileBase}-transparent.png`,
                          null,
                          `${asset.id}-png-t`
                        )
                      }
                      className="px-4 py-2.5 rounded-xl bg-brand-primary hover:opacity-90 text-white text-[13px] font-semibold inline-flex items-center gap-1.5 transition-all"
                    >
                      {downloadedId === `${asset.id}-png-t` ? (
                        <Check className="w-3.5 h-3.5 text-brand-accentBright" />
                      ) : (
                        <ImageIcon className="w-3.5 h-3.5 text-brand-accentBright" />
                      )}
                      <span>PNG (Transparent)</span>
                    </button>

                    {asset.solidBg && (
                      <button
                        type="button"
                        onClick={() =>
                          downloadPng(
                            asset.svg,
                            asset.width,
                            asset.height,
                            `${asset.fileBase}.png`,
                            asset.solidBg,
                            `${asset.id}-png-s`
                          )
                        }
                        className="px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] hover:bg-[#F1EFEA] text-[#0C0D10] border border-[#E6E2D8] text-[13px] font-semibold inline-flex items-center gap-1.5 transition-all"
                      >
                        {downloadedId === `${asset.id}-png-s` ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Download className="w-3.5 h-3.5" />
                        )}
                        <span>PNG (Solid)</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => downloadSvg(asset.svg, `${asset.fileBase}.svg`, `${asset.id}-svg`)}
                      className="px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] hover:bg-[#F1EFEA] text-[#0C0D10] border border-[#E6E2D8] text-[13px] font-semibold inline-flex items-center gap-1.5 transition-all"
                    >
                      {downloadedId === `${asset.id}-svg` ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <FileCode2 className="w-3.5 h-3.5 text-brand-accent" />
                      )}
                      <span>SVG Vector</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <Footer />
    </main>
  );
}
