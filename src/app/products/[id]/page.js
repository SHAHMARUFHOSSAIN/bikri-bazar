"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "../../../components/Navbar";
import Footer from "../../../components/Footer";
import LuxuryBreadcrumb from "../../../components/LuxuryBreadcrumb";
import ProductCard from "../../../components/ProductCard";
import CartDrawer from "../../../components/CartDrawer";
import WishlistDrawer from "../../../components/WishlistDrawer";
import ProductQuickViewModal from "../../../components/ProductQuickViewModal";
import CompareModal from "../../../components/CompareModal";
import AIChatAssistant from "../../../components/AIChatAssistant";
import MobileBottomNav from "../../../components/MobileBottomNav";
import { initialProducts } from "../../../lib/data";
import { getProductGallery, getWhatsAppUrl } from "../../../lib/utils";
import { useStore } from "../../../context/StoreContext";
import { useCMS } from "../../../context/CMSContext";
import { useLanguage } from "../../../context/LanguageContext";
import { LUXURY_EASE } from "../../../components/MotionPrimitives";
import { AcceptedPaymentsStrip } from "../../../components/PaymentBadges";
import { trackMetaEvent, generateEventId, getMetaBrowserCookies } from "../../../lib/metaPixel";
import { getStoredAttribution, getOrCreateVisitorSessionId, detectDeviceType } from "../../../lib/attribution";
import {
  Star,
  ShoppingBag,
  Heart,
  BarChart2,
  Truck,
  ShieldCheck,
  RotateCcw,
  Clock,
  CheckCircle2,
  Share2,
  Plus,
  Minus,
  Zap,
  Sparkles,
  ArrowRight,
  HelpCircle,
  Check,
  ZoomIn,
  X,
  Play,
  AlertCircle
} from "lucide-react";
import WhatsAppIcon from "../../../components/WhatsAppIcon";

function getVideoEmbedInfo(url) {
  if (!url) return { type: "none", src: "" };
  const clean = String(url).trim();
  const lower = clean.toLowerCase();

  // Direct uploaded or MP4/WebM/MOV files play natively inline
  if (
    lower.startsWith("/api/uploads/") ||
    lower.startsWith("/uploads/") ||
    /\.(mp4|webm|mov)(\?.*)?$/i.test(lower)
  ) {
    return { type: "native", src: clean };
  }

  try {
    const u = new URL(clean);
    if (u.hostname.includes("youtu.be")) {
      const id = u.pathname.replace(/\//g, "");
      if (id) return { type: "iframe", src: `https://www.youtube.com/embed/${id}?autoplay=1&rel=0` };
    }
    if (u.hostname.includes("youtube.com")) {
      const v = u.searchParams.get("v");
      if (v) return { type: "iframe", src: `https://www.youtube.com/embed/${v}?autoplay=1&rel=0` };
      if (u.pathname.includes("/shorts/")) {
        const id = u.pathname.split("/shorts/")[1]?.split("/")[0];
        if (id) return { type: "iframe", src: `https://www.youtube.com/embed/${id}?autoplay=1&rel=0` };
      }
      if (u.pathname.includes("/embed/")) return { type: "iframe", src: clean };
    }
    if (u.hostname.includes("facebook.com") || u.hostname.includes("fb.watch")) {
      return {
        type: "iframe",
        src: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(clean)}&show_text=false&autoplay=1`,
      };
    }
  } catch {}

  return { type: "native", src: clean };
}

const COLOR_SWATCHES = [
  { label: "Obsidian Black", bn: "কালো", hex: "#141519" },
  { label: "Midnight Navy", bn: "নেভি ব্লু", hex: "#1E2D4C" },
  { label: "Warm Stone", bn: "অ্যাশ / স্টোন", hex: "#B5AFA4" },
];

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const productId = params?.id;

  const { lang, t } = useLanguage();
  const { siteSettings } = useCMS();
  const {
    addToCart,
    setIsCartOpen,
    toggleWishlist,
    isInWishlist,
    toggleCompare,
    isInCompare,
    formatMoney,
    addRecentlyViewed,
    quickViewProduct,
    setQuickViewProduct
  } = useStore();

  const [product, setProduct] = useState(null);
  const [catalogList, setCatalogList] = useState(initialProducts);
  const [selectedImage, setSelectedImage] = useState("");
  const [showVideo, setShowVideo] = useState(false);
  const [activeVideoUrl, setActiveVideoUrl] = useState("");
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [selectedColor, setSelectedColor] = useState("Obsidian Black");
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedVariantId, setSelectedVariantId] = useState(null);
  const [activeTab, setActiveTab] = useState("specifications");
  const [bundleAdded, setBundleAdded] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const [reviewsList, setReviewsList] = useState([]);
  const [reviewForm, setReviewForm] = useState({ authorName: "", rating: 5, comment: "" });
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  // Express 1-step inline COD Order Form state
  const [quickName, setQuickName] = useState("");
  const [quickPhone, setQuickPhone] = useState("");
  const [quickArea, setQuickArea] = useState("outside-dhaka");
  const [quickAddress, setQuickAddress] = useState("");
  const [quickSubmitting, setQuickSubmitting] = useState(false);
  const [quickError, setQuickError] = useState("");
  const [quickConfirmedOrder, setQuickConfirmedOrder] = useState(null);
  const [quickTrackedInitiate, setQuickTrackedInitiate] = useState(false);

  useEffect(() => {
    try {
      const storedProds = localStorage.getItem("bikri_bazar_products");
      const list = storedProds ? JSON.parse(storedProds) : initialProducts;
      if (Array.isArray(list) && list.length > 0) setCatalogList(list);
      const found = list.find((p) => p.id === productId || p.slug === productId);
      if (found) {
        setProduct(found);
        setSelectedImage(found.image);
        addRecentlyViewed(found);
        if (found.category === "Men's Fashion" || found.category === "Women's Fashion") {
          setSelectedSize("L (42)");
        } else {
          setSelectedSize("");
        }
      }
    } catch (e) {
      console.error(e);
    }

    fetch("/api/products?limit=100", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (Array.isArray(data?.products) && data.products.length > 0) {
          setCatalogList(data.products);
        }
      })
      .catch(() => {});

    if (productId) {
      fetch(`/api/products/${encodeURIComponent(productId)}`, { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (data?.product) {
            setProduct(data.product);
            setSelectedImage(data.product.image);
            setReviewsList(data.reviews || []);
            if (Array.isArray(data.product.variants) && data.product.variants.length > 0) {
              setSelectedVariantId(data.product.variants[0].id);
            }
          } else {
            setProduct((prev) => prev || initialProducts[0]);
            setSelectedImage((prev) => prev || initialProducts[0].image);
          }
        })
        .catch(() => {
          setProduct((prev) => prev || initialProducts[0]);
          setSelectedImage((prev) => prev || initialProducts[0].image);
        });
    }
  }, [productId]);

  useEffect(() => {
    if (!product?.id) return;
    trackMetaEvent("ViewContent", {
      content_ids: [product.id],
      content_name: product.name,
      content_category: product.category,
      content_type: "product",
      value: Number(product.price || 0),
      currency: "BDT",
    });
  }, [product?.id]);

  if (!product) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-[#0C0D10] border-t-transparent animate-spin" />
      </div>
    );
  }

  const galleryImages = getProductGallery(product);
  const productVideos = Array.from(
    new Set([product.videoUrl, ...(Array.isArray(product.videos) ? product.videos : [])].filter(Boolean))
  );
  const currentVideoUrl = activeVideoUrl || productVideos[0] || "";
  const isFavorited = isInWishlist(product.id);
  const isCompared = isInCompare(product.id);

  const dbVariants = Array.isArray(product.variants) ? product.variants : [];
  const activeDbVariant = dbVariants.find((v) => v.id === selectedVariantId) || null;
  const activePrice = activeDbVariant?.priceOverride ? Number(activeDbVariant.priceOverride) : Number(product.price);
  const stockCount = activeDbVariant ? Number(activeDbVariant.stock ?? 0) : Number(product.stock ?? 0);
  const isOutOfStock = stockCount <= 0 || product.inStock === false;
  const reviewTotalCount = Number(product.reviewsCount || reviewsList.length || 0);

  const discountPercent = product.originalPrice && product.originalPrice > activePrice
    ? Math.round(((product.originalPrice - activePrice) / product.originalPrice) * 100)
    : 0;
  const savingsAmount = product.originalPrice && product.originalPrice > activePrice ? product.originalPrice - activePrice : 0;

  const displayName = lang === "bn" ? (product.bengaliName || product.name) : product.name;
  const secondaryName = lang === "bn" ? product.name : (product.bengaliName || "");

  const relatedProducts = catalogList
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  const bundleCompanion = catalogList.find((p) => p.id !== product.id && p.price < 2000) || catalogList.find((p) => p.id !== product.id) || product;
  const bundleCombinedPrice = Math.round((activePrice + Number(bundleCompanion.price || 0)) * 0.9);

  const handleMouseMoveZoom = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomOrigin({ x, y });
  };

  const isFashionCategory =
    product.category === "Men's Fashion" || product.category === "Women's Fashion";
  const currentVariantSelection = activeDbVariant
    ? { id: activeDbVariant.id, color: activeDbVariant.color, size: activeDbVariant.size }
    : isFashionCategory
    ? { color: selectedColor, size: selectedSize }
    : undefined;

  const productForCart = { ...product, price: activePrice };

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    addToCart(productForCart, quantity, currentVariantSelection);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1400);
  };

  const handleBuyNow = () => {
    if (isOutOfStock) return;
    addToCart(productForCart, quantity, currentVariantSelection);
    setIsCartOpen(false);
    router.push("/checkout");
  };

  const quickSubtotal = Number(activePrice || 0) * Number(quantity || 1);
  const freeThreshold = Number(siteSettings?.freeDeliveryThreshold ?? 1500);
  const quickDeliveryFee =
    quickSubtotal >= freeThreshold ? 0 : quickArea === "inside-dhaka" ? 60 : 120;
  const quickGrandTotal = quickSubtotal + quickDeliveryFee;

  const handleQuickFormFocus = () => {
    if (quickTrackedInitiate || !product) return;
    setQuickTrackedInitiate(true);
    trackMetaEvent("InitiateCheckout", {
      content_ids: [product.id],
      content_type: "product",
      content_name: product.name,
      num_items: quantity,
      value: quickSubtotal,
      currency: "BDT",
    });
  };

  const handleQuickOrderSubmit = async (e) => {
    e.preventDefault();
    if (quickSubmitting || isOutOfStock) return;
    setQuickError("");

    if (!quickName.trim() || !quickPhone.trim() || !quickAddress.trim()) {
      setQuickError(
        lang === "bn"
          ? "অনুগ্রহ করে আপনার নাম, মোবাইল নম্বর এবং পূর্ণ ঠিকানা লিখুন।"
          : "Please fill in your name, phone number, and full delivery address."
      );
      return;
    }

    const normalizedPhone = quickPhone.replace(/[০-৯]/g, (d) => "০১২৩৪৫৬৭৮৯".indexOf(d));
    const digitsOnly = normalizedPhone.replace(/\D/g, "");
    if (digitsOnly.length < 11) {
      setQuickError(
        lang === "bn"
          ? "সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন (যেমন: 017XXXXXXXX)"
          : "Please enter a valid 11-digit mobile number."
      );
      return;
    }

    setQuickSubmitting(true);
    const eventId = generateEventId("purchase");
    const { fbp, fbc, ttp } = getMetaBrowserCookies();
    const attr = getStoredAttribution();
    const visitorSessionId = getOrCreateVisitorSessionId();
    const deviceType = detectDeviceType();
    const isDhaka = quickArea === "inside-dhaka";

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: quickName.trim(),
          phone: quickPhone.trim(),
          division: isDhaka ? "Dhaka (ঢাকা)" : "Outside Dhaka",
          district: isDhaka ? "Dhaka (ঢাকা - City)" : "Bangladesh (Outside Dhaka)",
          address: quickAddress.trim(),
          deliveryNotes: "1-Step Express Order (Product Page)",
          paymentMethod: "Cash on Delivery",
          eventId,
          fbp,
          fbc,
          ttp,
          orderSource: attr.source,
          utmSource: attr.utmSource,
          utmMedium: attr.utmMedium,
          utmCampaign: attr.utmCampaign,
          visitorSessionId,
          deviceType,
          eventSourceUrl: typeof window !== "undefined" ? window.location.href : undefined,
          items: [
            {
              productId: product.id,
              variantId: activeDbVariant?.id || null,
              quantity,
              selectedVariant: currentVariantSelection || null,
            },
          ],
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.order) {
        trackMetaEvent(
          "Purchase",
          {
            content_ids: [product.id],
            content_type: "product",
            content_name: product.name,
            num_items: quantity,
            value: Number(data.order.total || quickGrandTotal || 0),
            currency: "BDT",
            order_id: data.order.orderNumber || data.order.id,
          },
          eventId
        );
        setQuickConfirmedOrder(data.order);
        return;
      }

      setQuickError(
        data?.error ||
          (lang === "bn"
            ? "অর্ডার সম্পন্ন করা যায়নি। তথ্য যাচাই করে আবার চেষ্টা করুন।"
            : "Could not complete order. Please verify your info and try again.")
      );
    } catch {
      setQuickError(
        lang === "bn"
          ? "সার্ভারে সংযোগ ব্যর্থ হয়েছে। আবার চেষ্টা করুন।"
          : "Connection error. Please try again."
      );
    } finally {
      setQuickSubmitting(false);
    }
  };

  const handleAddBundle = () => {
    if (isOutOfStock) return;
    addToCart(productForCart, 1, currentVariantSelection);
    if (bundleCompanion && bundleCompanion.id !== product.id) {
      addToCart(bundleCompanion, 1);
    }
    setBundleAdded(true);
    setTimeout(() => setBundleAdded(false), 2000);
  };

  const handleShare = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const tabOptions = [
    { id: "specifications", label: lang === "bn" ? "স্পেসিফিকেশন" : "Specifications" },
    { id: "description", label: lang === "bn" ? "বিস্তারিত বৈশিষ্ট্য" : "Craft & Details" },
    { id: "reviews", label: lang === "bn" ? `রিভিউ (${reviewTotalCount})` : `Reviews (${reviewTotalCount})` },
    { id: "qa", label: lang === "bn" ? "প্রশ্ন ও উত্তর" : "Q&A" }
  ];

  return (
    <div className="min-h-screen bg-white text-[#222222] flex flex-col justify-between pb-24 lg:pb-0">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 flex-1 w-full space-y-12">
        {/* Luxury Breadcrumb */}
        <LuxuryBreadcrumb
          items={[
            { label: lang === "bn" ? "সব পণ্য" : "Collection", href: "/products" },
            { label: product.category, href: `/products?cat=${encodeURIComponent(product.category)}` },
            { label: displayName }
          ]}
        />

        {/* Product Hero: Large Editorial Gallery + Interactive Configurator */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-12 items-start">
          {/* Left: High-Res Interactive Zoom Gallery + Video */}
          <div className="lg:col-span-6 space-y-3">
            <div
              onMouseEnter={() => !showVideo && setIsZoomed(true)}
              onMouseLeave={() => setIsZoomed(false)}
              onMouseMove={handleMouseMoveZoom}
              onClick={() => {
                if (!showVideo) setIsLightboxOpen(true);
              }}
              className={`relative aspect-square sm:aspect-[4/5] max-h-[340px] sm:max-h-none rounded-none overflow-hidden bg-[#f5f5f5] border border-[#e7e8eb] shadow-xs group ${
                showVideo ? "" : "cursor-zoom-in"
              }`}
            >
              {showVideo && currentVideoUrl ? (
                (() => {
                  const info = getVideoEmbedInfo(currentVideoUrl);
                  return (
                    <div className="relative w-full h-full bg-black">
                      {info.type === "iframe" ? (
                        <iframe
                          src={info.src}
                          title={product.name}
                          className="w-full h-full bg-black"
                          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                          allowFullScreen
                        />
                      ) : (
                        <video
                          src={info.src}
                          controls
                          autoPlay
                          playsInline
                          preload="auto"
                          onLoadedData={(e) => {
                            const vid = e.currentTarget;
                            vid.play().catch(() => {
                              vid.muted = true;
                              vid.play().catch(() => {});
                            });
                          }}
                          className="w-full h-full object-contain bg-black"
                        />
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setShowVideo(false);
                        }}
                        className="absolute top-3 left-3 z-20 px-3 py-1.5 rounded-none bg-black/75 hover:bg-black text-white text-[11px] font-bold border border-white/25 backdrop-blur-md"
                      >
                        ← {lang === "bn" ? "ছবি দেখুন" : "Back to Photo"}
                      </button>
                    </div>
                  );
                })()
              ) : (
                <AnimatePresence mode="wait">
                  <motion.img
                    key={selectedImage}
                    initial={{ opacity: 0.4 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0.4 }}
                    transition={{ duration: 0.3 }}
                    src={selectedImage || galleryImages[0]}
                    alt={product.name}
                    onError={(e) => {
                      const fallback = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='750' viewBox='0 0 600 750'%3E%3Crect width='600' height='750' fill='%23f2f2f2'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' dominant-baseline='middle' fill='%23888888' font-family='sans-serif' font-size='20' font-weight='bold'%3EBIKRI BAZAR%3C/text%3E%3C/svg%3E";
                      if (e.currentTarget.src !== fallback) e.currentTarget.src = fallback;
                    }}
                    style={
                      isZoomed
                        ? {
                            transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                            transform: "scale(1.65)",
                          }
                        : undefined
                    }
                    className="w-full h-full object-cover transition-transform duration-200 ease-out"
                  />
                </AnimatePresence>
              )}

              {/* Editorial Badges */}
              {!showVideo && (
                <div className="absolute top-3 left-3 sm:top-4 sm:left-4 flex flex-col gap-1.5 items-start pointer-events-none">
                  {product.badge && (
                    <span className="px-3 py-1 rounded-none text-[11px] font-bold uppercase tracking-[0.16em] bg-white/95 backdrop-blur-md text-[#0C0D10] border border-[#E6E2D8]">
                      {product.badge}
                    </span>
                  )}
                  {discountPercent > 0 && (
                    <span className="px-3 py-1 rounded-none text-[11px] font-bold uppercase tracking-wider bg-[#fb5300] text-white">
                      -{discountPercent}% OFF
                    </span>
                  )}
                </div>
              )}

              {/* Center Play Button Overlay on Image when Product Video exists */}
              {!showVideo && productVideos.length > 0 && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowVideo(true);
                    setIsZoomed(false);
                  }}
                  aria-label="Play Product Video"
                  className="absolute inset-0 m-auto w-16 h-16 sm:w-20 sm:h-20 rounded-none bg-black/60 hover:bg-[#fb5300] text-white border-2 border-white/80 backdrop-blur-sm flex flex-col items-center justify-center gap-0.5 shadow-2xl transition-all hover:scale-105"
                >
                  <Play className="w-7 h-7 sm:w-8 sm:h-8 fill-white translate-x-0.5" />
                  <span className="text-[9px] font-bold uppercase tracking-wider">Video</span>
                </button>
              )}

              {/* Zoom Hint / Video Switch Pill */}
              {!showVideo && (
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
                  <div className="hidden sm:flex px-3 py-1.5 rounded-none bg-white/90 backdrop-blur-md border border-[#E6E2D8] text-[11px] font-semibold text-[#0C0D10] items-center gap-1.5">
                    <ZoomIn className="w-3.5 h-3.5" />
                    <span>{lang === "bn" ? "জুম করতে হোভার বা ক্লিক করুন" : "Hover to zoom • Click to expand"}</span>
                  </div>
                  {productVideos.length > 0 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowVideo(true);
                        setIsZoomed(false);
                      }}
                      className="pointer-events-auto ml-auto px-3.5 py-1.5 rounded-none bg-[#fb5300] hover:bg-[#d64700] text-white text-[11px] font-bold flex items-center gap-1.5 shadow-lg border border-white/30"
                    >
                      <Play className="w-3.5 h-3.5 fill-white text-white" />
                      <span>{lang === "bn" ? "ভিডিও প্লে করুন" : "Play Video"}</span>
                    </button>
                  )}
                </div>
              )}

              {/* Wishlist & Compare Buttons */}
              {!showVideo && (
                <div className="absolute top-3 right-3 sm:top-4 sm:right-4 flex flex-col gap-2" onClick={(e) => e.stopPropagation()}>
                  <motion.button
                    whileTap={{ scale: 0.85 }}
                    onClick={() => toggleWishlist(product)}
                    className={`p-2.5 rounded-none shadow-xs backdrop-blur-md border transition-all ${
                      isFavorited
                        ? "bg-white text-rose-600 border-rose-200"
                        : "bg-white/90 text-[#0C0D10] border-[#E6E2D8] hover:text-rose-600"
                    }`}
                    title={isFavorited ? "Remove from Wishlist" : "Add to Wishlist"}
                    aria-label="Toggle Wishlist"
                  >
                    <Heart className={`w-4 h-4 ${isFavorited ? "fill-rose-600" : ""}`} />
                  </motion.button>

                  <motion.button
                    whileTap={{ scale: 0.85 }}
                    onClick={() => toggleCompare(product)}
                    className={`p-2.5 rounded-none shadow-xs backdrop-blur-md border transition-all ${
                      isCompared
                        ? "bg-brand-primary text-white border-brand-primary"
                        : "bg-white/90 text-[#0C0D10] border-[#E6E2D8] hover:border-brand-primary"
                    }`}
                    title="Compare"
                    aria-label="Compare Product"
                  >
                    <BarChart2 className="w-4 h-4" />
                  </motion.button>
                </div>
              )}
            </div>

            {/* Thumbnail Strip (Images + Optional Product Video) */}
            <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-0.5">
              {galleryImages.map((imgUrl, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setShowVideo(false);
                    setSelectedImage(imgUrl);
                  }}
                  className={`w-16 h-16 sm:w-20 sm:h-24 rounded-none overflow-hidden border-2 bg-[#F3F1EC] shrink-0 transition-all ${
                    !showVideo && selectedImage === imgUrl
                      ? "border-[#0C0D10] shadow-xs"
                      : "border-transparent opacity-65 hover:opacity-100"
                  }`}
                >
                  <img src={imgUrl} alt={`View ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}

              {productVideos.map((vUrl, vIdx) => (
                <button
                  key={`vid-${vIdx}`}
                  type="button"
                  onClick={() => {
                    setActiveVideoUrl(vUrl);
                    setShowVideo(true);
                    setIsZoomed(false);
                  }}
                  className={`w-16 h-16 sm:w-20 sm:h-24 rounded-none overflow-hidden border-2 bg-[#0C0D10] text-white shrink-0 flex flex-col items-center justify-center gap-1 transition-all ${
                    showVideo && currentVideoUrl === vUrl
                      ? "border-emerald-500 ring-2 ring-emerald-400/40"
                      : "border-transparent opacity-85 hover:opacity-100"
                  }`}
                >
                  <Play className="w-5 h-5 fill-white text-white" />
                  <span className="text-[10px] font-bold uppercase tracking-wider">
                    {productVideos.length > 1 ? `Video ${vIdx + 1}` : "Video"}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Right: Editorial Details, Variants & Actions */}
          <div className="lg:col-span-6 space-y-6 lg:sticky lg:top-28">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-brand-accent">
                  {product.category}
                </span>
                <span className="text-xs text-[#6E6D68] font-mono">
                  SKU: {(activeDbVariant?.sku || product.sku || product.id).toUpperCase()}
                </span>
              </div>

              <h1 className="font-serif-luxury text-3xl sm:text-4xl md:text-5xl font-semibold text-[#0C0D10] leading-[1.08]">
                {displayName}
              </h1>

              {secondaryName && (
                <p className="text-[13px] sm:text-sm text-[#6E6D68] font-normal">
                  {secondaryName}
                </p>
              )}

              {/* Rating & Live Stock */}
              <div className="flex flex-wrap items-center gap-4 pt-2 text-[13px]">
                <div className="flex items-center gap-1.5">
                  <div className="flex items-center text-brand-accent">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-brand-accent" />
                    ))}
                  </div>
                  <span className="font-bold text-[#0C0D10]">{product.rating || 4.9}</span>
                  <span className="text-[#6E6D68]">({reviewTotalCount} {t("reviewsCount")})</span>
                </div>

                <span className="text-[#E6E2D8]">|</span>

                {isOutOfStock ? (
                  <div className="flex items-center gap-1.5 text-rose-600 font-semibold">
                    <Clock className="w-4 h-4" />
                    <span>{lang === "bn" ? "স্টক শেষ (Out of Stock)" : "Out of Stock"}</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-1.5 text-[#153E2F] font-semibold">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{lang === "bn" ? `ইন-স্টক (${stockCount} টি বাকি)` : `In Stock (${stockCount} available)`}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Clean Pricing Band */}
            <div className="py-5 border-y border-[#E6E2D8] flex flex-wrap items-baseline gap-3">
              <span className="font-editorial text-3xl sm:text-4xl font-bold text-brand-primary">
                {formatMoney(activePrice)}
              </span>

              {product.originalPrice && product.originalPrice > activePrice && (
                <>
                  <span className="text-base text-[#6E6D68] line-through">
                    {formatMoney(product.originalPrice)}
                  </span>
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-brand-accent/15 text-brand-primary">
                    {lang === "bn"
                      ? `সাশ্রয় ${formatMoney(savingsAmount)} (${discountPercent}% ছাড়)`
                      : `Save ${formatMoney(savingsAmount)} (${discountPercent}% OFF)`}
                  </span>
                </>
              )}
            </div>

            {/* Product Variants (DB) or Tactile Color Swatches & Size Pills */}
            <div className="space-y-5">
              {dbVariants.length > 0 ? (
                <div>
                  <label className="block text-xs font-bold uppercase tracking-[0.16em] text-[#6E6D68] mb-2.5">
                    {lang === "bn" ? "ভ্যারিয়েন্ট নির্বাচন করুন:" : "Select Variant:"}{" "}
                    <span className="text-[#0C0D10]">
                      {activeDbVariant?.name || [activeDbVariant?.size, activeDbVariant?.color].filter(Boolean).join(" / ")}
                    </span>
                  </label>
                  <div className="flex flex-wrap items-center gap-2.5">
                    {dbVariants.map((variant) => {
                      const isSelected = selectedVariantId === variant.id;
                      const variantOutOfStock = Number(variant.stock ?? 0) <= 0;
                      const label = variant.name || [variant.size, variant.color].filter(Boolean).join(" / ") || variant.sku;
                      return (
                        <button
                          key={variant.id}
                          type="button"
                          onClick={() => {
                            setSelectedVariantId(variant.id);
                            setQuantity(1);
                          }}
                          className={`px-3.5 py-2 rounded-full text-[13px] font-semibold border transition-all flex items-center gap-2 ${
                            isSelected
                              ? "border-brand-primary bg-brand-primary text-white shadow-xs"
                              : variantOutOfStock
                              ? "border-[#E6E2D8] bg-[#FAF9F6] text-[#9A9790] line-through"
                              : "border-[#E6E2D8] bg-white text-[#0C0D10] hover:border-brand-primary/60"
                          }`}
                        >
                          <span>{label}</span>
                          {variant.priceOverride ? (
                            <span className={`text-[11px] ${isSelected ? "text-brand-accentBright" : "text-[#6E6D68]"}`}>
                              {formatMoney(variant.priceOverride)}
                            </span>
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : isFashionCategory ? (
                <>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-[0.16em] text-[#6E6D68] mb-2.5">
                      {lang === "bn" ? "কালার:" : "Finish / Color:"}{" "}
                      <span className="text-[#0C0D10]">{selectedColor}</span>
                    </label>
                    <div className="flex flex-wrap items-center gap-3">
                      {COLOR_SWATCHES.map((swatch) => {
                        const isSelected = selectedColor === swatch.label;
                        return (
                          <button
                            key={swatch.label}
                            onClick={() => setSelectedColor(swatch.label)}
                            className={`flex items-center gap-2 px-3.5 py-2 rounded-full text-[13px] font-semibold border transition-all ${
                              isSelected
                                ? "border-brand-primary bg-white shadow-xs text-brand-primary"
                                : "border-[#E6E2D8] bg-white/60 text-[#6E6D68] hover:border-brand-primary/50"
                            }`}
                          >
                            <span
                              className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
                              style={{ backgroundColor: swatch.hex }}
                            />
                            <span>{lang === "bn" ? swatch.bn : swatch.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2.5">
                      <label className="text-xs font-bold uppercase tracking-[0.16em] text-[#6E6D68]">
                        {lang === "bn" ? "সাইজ:" : "Size:"}{" "}
                        <span className="text-[#0C0D10]">{selectedSize}</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => setIsSizeGuideOpen(true)}
                        className="text-xs text-brand-primary font-semibold underline hover:text-brand-accent transition-colors"
                      >
                        {lang === "bn" ? "সাইজ গাইড দেখুন" : "Size Guide"}
                      </button>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {["M (40)", "L (42)", "XL (44)", "XXL (46)"].map((size) => {
                        const active = selectedSize === size;
                        return (
                          <button
                            key={size}
                            onClick={() => setSelectedSize(size)}
                            className={`relative px-4 py-2 rounded-full text-[13px] font-semibold border transition-colors ${
                              active
                                ? "text-white border-brand-primary"
                                : "bg-white text-[#0C0D10] border-[#E6E2D8] hover:border-brand-primary"
                            }`}
                          >
                            {active && (
                              <motion.span
                                layoutId="productSizeActivePill"
                                transition={{ duration: 0.25, ease: LUXURY_EASE }}
                                className="absolute inset-0 bg-brand-primary rounded-full z-0"
                              />
                            )}
                            <span className="relative z-10">{size}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              ) : null}

              {/* Primary Conversion Action Dock — Buy Now FIRST so visitors immediately see how to checkout */}
              <div className="space-y-3 pt-2">
                {/* #1 Hero CTA: Unmistakable Express Buy Now / Go to Checkout */}
                <motion.button
                  type="button"
                  whileTap={isOutOfStock ? undefined : { scale: 0.99 }}
                  whileHover={isOutOfStock ? undefined : { y: -1 }}
                  onClick={handleBuyNow}
                  disabled={isOutOfStock}
                  style={{ background: "linear-gradient(90deg, #FB5300 0%, #FF5C00 50%, #D64700 100%)" }}
                  className="btn-sheen relative w-full h-14 sm:h-16 px-4 sm:px-6 rounded-none overflow-hidden text-white font-bold text-[14px] sm:text-[16px] flex items-center justify-between gap-2.5 border border-[#FB5300] shadow-[0_18px_40px_-10px_rgba(251,83,0,0.72)] ring-2 ring-[#FB5300]/30 hover:brightness-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed group"
                >
                  <span className="relative z-10 flex items-center gap-2.5 min-w-0">
                    <span className="relative w-9 h-9 rounded-none bg-white/20 border border-white/30 flex items-center justify-center shrink-0">
                      <Zap className="w-4 h-4 text-white fill-white" />
                      {!isOutOfStock && (
                        <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-white animate-ping opacity-80" />
                      )}
                    </span>
                    <span className="flex flex-col items-start leading-tight text-left min-w-0">
                      <span className="truncate font-extrabold tracking-tight">
                        {isOutOfStock
                          ? (lang === "bn" ? "এই মুহূর্তে স্টক নেই" : "Currently Unavailable")
                          : (lang === "bn" ? "অর্ডার করতে ক্লিক করুন • Buy Now" : "ORDER NOW • GO TO CHECKOUT")}
                      </span>
                      {!isOutOfStock && (
                        <span className="text-[10px] sm:text-[11px] font-medium text-orange-100 tracking-wide truncate">
                          {lang === "bn" ? "১ ক্লিকেই চেকআউট • ক্যাশ অন ডেলিভারি" : "Click to enter Name & Address • Cash on Delivery"}
                        </span>
                      )}
                    </span>
                  </span>
                  {!isOutOfStock && (
                    <span className="relative z-10 flex items-center gap-2 shrink-0">
                      <span className="px-2.5 sm:px-3 py-1 rounded-none bg-white text-[#D64700] font-extrabold text-[13px] sm:text-sm tabular-nums shadow-xs">
                        {formatMoney(activePrice * quantity)}
                      </span>
                      <ArrowRight className="w-4 h-4 text-white group-hover:translate-x-1 transition-transform" />
                    </span>
                  )}
                </motion.button>

                <div className="flex items-stretch gap-2.5">
                  {/* Structured Quantity Stepper */}
                  <div className="flex items-center border border-[#E6E2D8] rounded-none bg-white h-12 px-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      disabled={isOutOfStock || quantity <= 1}
                      className="w-9 h-9 rounded-none hover:bg-[#F3F1EC] text-[#0C0D10] flex items-center justify-center transition-colors disabled:opacity-35"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-9 text-center text-[13px] font-bold tabular-nums text-[#0C0D10]">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity(Math.min(Math.max(1, stockCount), quantity + 1))}
                      disabled={isOutOfStock || quantity >= stockCount}
                      className="w-9 h-9 rounded-none hover:bg-[#F3F1EC] text-[#0C0D10] flex items-center justify-center transition-colors disabled:opacity-35"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Secondary Action: Add to Cart */}
                  <motion.button
                    type="button"
                    whileTap={isOutOfStock ? undefined : { scale: 0.98 }}
                    whileHover={isOutOfStock ? undefined : { y: -1 }}
                    onClick={handleAddToCart}
                    disabled={isOutOfStock}
                    className={`flex-1 h-12 px-4 sm:px-5 rounded-none font-bold text-[13px] sm:text-sm flex items-center justify-center gap-2 border border-black transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                      isOutOfStock
                        ? "bg-stone-100 border-stone-200 text-stone-500"
                        : justAdded
                        ? "bg-black text-white"
                        : "bg-white hover:bg-black text-black hover:text-white"
                    }`}
                  >
                    {justAdded ? (
                      <Check className="w-4 h-4 shrink-0" />
                    ) : (
                      <ShoppingBag className="w-4 h-4 shrink-0" />
                    )}
                    <span className="truncate">
                      {isOutOfStock
                        ? (lang === "bn" ? "স্টক শেষ" : "Out of Stock")
                        : justAdded
                        ? (lang === "bn" ? "ব্যাগে যুক্ত হয়েছে!" : "Added to Bag!")
                        : (lang === "bn" ? "কার্টে যোগ করুন" : "Add to Cart")}
                    </span>
                  </motion.button>
                </div>

                {/* Direct 1-Step Inline COD Order Form (Zero-Friction Conversion) */}
                {!isOutOfStock && (
                  <div className="mt-3 p-4 sm:p-5 bg-[#FFF8F4] border border-[#FB5300]/35 border-t-4 border-t-[#FB5300] space-y-3">
                    {quickConfirmedOrder ? (
                      <div className="text-center py-3 space-y-2.5">
                        <div className="w-11 h-11 rounded-full bg-emerald-600 text-white flex items-center justify-center mx-auto">
                          <CheckCircle2 className="w-6 h-6" />
                        </div>
                        <h4 className="font-bold text-base text-[#111111]">
                          {lang === "bn" ? "অর্ডার সফলভাবে সম্পন্ন হয়েছে!" : "Order Placed Successfully!"}
                        </h4>
                        <p className="text-xs text-[#3F4045]">
                          {lang === "bn" ? "অর্ডার নম্বর:" : "Order ID:"}{" "}
                          <strong className="font-mono text-[#FB5300]">{quickConfirmedOrder.orderNumber}</strong>
                        </p>
                        <Link
                          href={`/track-order?id=${encodeURIComponent(quickConfirmedOrder.orderNumber)}`}
                          className="inline-flex items-center gap-1.5 px-4 py-2 bg-black text-white text-xs font-bold uppercase tracking-wider"
                        >
                          <span>{lang === "bn" ? "অর্ডার ট্র্যাক করুন" : "Track Your Order"}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    ) : (
                      <form onSubmit={handleQuickOrderSubmit} onFocus={handleQuickFormFocus} className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <h3 className="text-xs sm:text-sm font-extrabold uppercase tracking-wide text-[#111111]">
                              {lang === "bn"
                                ? "অথবা এখানেই ১ মিনিটে সরাসরি অর্ডার করুন"
                                : "Or Order Directly Here (30 Sec • Cash on Delivery)"}
                            </h3>
                            <p className="text-[11px] text-[#6E6D68]">
                              {lang === "bn"
                                ? "কোনো অগ্রিম টাকা লাগবে না — পণ্য হাতে পেয়ে পেমেন্ট করুন"
                                : "No advance payment needed — pay the rider after checking"}
                            </p>
                          </div>
                          <span className="px-2 py-0.5 bg-[#FB5300] text-white text-[10px] font-extrabold uppercase shrink-0">
                            COD
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <input
                            type="text"
                            required
                            value={quickName}
                            onChange={(e) => setQuickName(e.target.value)}
                            placeholder={lang === "bn" ? "আপনার নাম *" : "Full Name *"}
                            className="w-full px-3 py-2.5 bg-white border border-[#E6E2D8] focus:border-[#FB5300] text-xs font-medium outline-none"
                          />
                          <input
                            type="tel"
                            required
                            value={quickPhone}
                            onChange={(e) => setQuickPhone(e.target.value)}
                            placeholder={lang === "bn" ? "মোবাইল নম্বর (01XXXXXXXXX) *" : "Mobile Number (01XXXXXXXXX) *"}
                            className="w-full px-3 py-2.5 bg-white border border-[#E6E2D8] focus:border-[#FB5300] text-xs font-medium outline-none"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-[11px]">
                          <button
                            type="button"
                            onClick={() => setQuickArea("inside-dhaka")}
                            className={`p-2 border text-left font-bold transition-all ${
                              quickArea === "inside-dhaka"
                                ? "border-[#FB5300] bg-white text-[#D64700]"
                                : "border-[#E6E2D8] bg-white/70 text-[#3F4045]"
                            }`}
                          >
                            {lang === "bn" ? "ঢাকা সিটি (৳৬০)" : "Inside Dhaka (৳60)"}
                          </button>
                          <button
                            type="button"
                            onClick={() => setQuickArea("outside-dhaka")}
                            className={`p-2 border text-left font-bold transition-all ${
                              quickArea === "outside-dhaka"
                                ? "border-[#FB5300] bg-white text-[#D64700]"
                                : "border-[#E6E2D8] bg-white/70 text-[#3F4045]"
                            }`}
                          >
                            {lang === "bn" ? "ঢাকার বাইরে (৳১২০)" : "Outside Dhaka (৳120)"}
                          </button>
                        </div>

                        <input
                          type="text"
                          required
                          value={quickAddress}
                          onChange={(e) => setQuickAddress(e.target.value)}
                          placeholder={lang === "bn" ? "সম্পূর্ণ ঠিকানা (বাসা/রোড, থানা, জেলা) *" : "Full Delivery Address (House, Area, District) *"}
                          className="w-full px-3 py-2.5 bg-white border border-[#E6E2D8] focus:border-[#FB5300] text-xs font-medium outline-none"
                        />

                        {quickError && (
                          <p className="text-[11px] font-semibold text-rose-600 flex items-center gap-1">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                            <span>{quickError}</span>
                          </p>
                        )}

                        <button
                          type="submit"
                          disabled={quickSubmitting}
                          style={{ background: "linear-gradient(90deg, #FB5300 0%, #FF671A 55%, #D64700 100%)" }}
                          className="w-full py-3 px-4 text-white font-extrabold text-xs sm:text-[13px] uppercase tracking-wider flex items-center justify-center gap-2 shadow-md hover:brightness-105 disabled:opacity-60 transition-all"
                        >
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                          <span>
                            {quickSubmitting
                              ? lang === "bn"
                                ? "অর্ডার কনফার্ম হচ্ছে..."
                                : "Confirming Order..."
                              : lang === "bn"
                              ? `অর্ডার কনফার্ম করুন • মোট ${formatMoney(quickGrandTotal)}`
                              : `Confirm COD Order • Total ${formatMoney(quickGrandTotal)}`}
                          </span>
                        </button>
                      </form>
                    )}
                  </div>
                )}

                {/* Subtle Direct WhatsApp Order */}
                {(() => {
                  const waHref = getWhatsAppUrl(
                    siteSettings?.whatsappNumber || siteSettings?.hotline || "01712000777",
                    `আসসালামু আলাইকুম, আমি "${product.name}" (SKU: ${activeDbVariant?.sku || product.sku || product.id}, মূল্য: ৳${activePrice}, পরিমাণ: ${quantity} টি) অর্ডার করতে চাই।`
                  );
                  return (
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full h-11 px-4 rounded-none bg-[#153E2F]/5 hover:bg-[#153E2F] text-[#153E2F] hover:text-white border border-[#153E2F]/25 font-semibold text-[13px] flex items-center justify-center gap-2 transition-all"
                    >
                      <WhatsAppIcon className="w-4 h-4 shrink-0 text-[#25D366]" />
                      <span>{lang === "bn" ? "WhatsApp-এ দ্রুত অর্ডার করুন" : "Order Instantly via WhatsApp"}</span>
                    </a>
                  );
                })()}
              </div>
            </div>

            {/* Minimalist Trust Guarantees */}
            <div className="grid grid-cols-3 gap-3 pt-2 text-xs">
              <div className="p-3.5 rounded-none bg-white border border-[#E6E2D8] space-y-1">
                <Truck className="w-4 h-4 text-brand-primary" />
                <p className="font-semibold text-[#0C0D10]">{lang === "bn" ? "হোম ডেলিভারি" : "Home Delivery"}</p>
                <p className="text-[#6E6D68]">{lang === "bn" ? "ঢাকা ৳৬০ / বাইরে ৳১২০" : "Dhaka ৳60 / Out ৳120"}</p>
              </div>

              <div className="p-3.5 rounded-none bg-white border border-[#E6E2D8] space-y-1">
                <RotateCcw className="w-4 h-4 text-brand-primary" />
                <p className="font-semibold text-[#0C0D10]">{lang === "bn" ? "৭ দিনের রিটার্ন" : "7-Day Return"}</p>
                <p className="text-[#6E6D68]">{lang === "bn" ? "সহজ রিপ্লেসমেন্ট" : "Easy Exchange"}</p>
              </div>

              <div className="p-3.5 rounded-none bg-white border border-[#E6E2D8] space-y-1">
                <ShieldCheck className="w-4 h-4 text-brand-accent" />
                <p className="font-semibold text-[#0C0D10]">{lang === "bn" ? "১০০% ক্যাশ অন" : "100% COD"}</p>
                <p className="text-[#6E6D68]">{lang === "bn" ? "দেখে মূল্য দিন" : "Open-Box Check"}</p>
              </div>
            </div>

            <div className="p-3.5 rounded-none bg-[#FAF9F6] border border-[#E6E2D8] space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#6E6D68] block">
                {lang === "bn" ? "নিরাপদ পেমেন্ট পার্টনারস ও ভেরিফাইড কুরিয়ার" : "Accepted Payment Partners & Verified Checkout"}
              </span>
              <AcceptedPaymentsStrip compact />
            </div>

            <div className="flex items-center justify-between text-[13px] text-[#6E6D68] pt-1">
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-brand-accent" />
                <span>{lang === "bn" ? "২৪-৪৮ ঘণ্টার মধ্যে দ্রুততম ডেলিভারি" : "Dispatched within 24–48 hours"}</span>
              </span>

              <button
                onClick={handleShare}
                className="flex items-center gap-1.5 font-semibold text-brand-primary hover:text-brand-accent transition-colors"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>{copiedLink ? (lang === "bn" ? "কপি হয়েছে!" : "Copied!") : (lang === "bn" ? "শেয়ার" : "Share")}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Frequently Bought Together Brand-Primary Bundle */}
        <div className="p-6 sm:p-9 rounded-3xl bg-brand-primary text-white space-y-5 shadow-luxury transition-colors duration-300">
          <div className="flex items-center gap-2 text-brand-accentBright">
            <Sparkles className="w-4 h-4" />
            <span className="text-[11px] font-bold uppercase tracking-[0.2em]">
              {lang === "bn" ? "বিশেষ বান্ডেল অফার • ১০% অতিরিক্ত ছাড়" : "CURATED PAIRING • EXTRA 10% OFF"}
            </span>
          </div>

          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3 sm:gap-4 flex-wrap">
              <div className="flex items-center gap-3 bg-white/10 p-3 rounded-2xl border border-white/10">
                <img src={product.image} alt={product.name} className="w-14 h-16 object-cover rounded-xl bg-white" />
                <div>
                  <h5 className="font-semibold text-[13px] truncate max-w-[160px]">{displayName}</h5>
                  <span className="text-brand-accentBright font-bold text-[13px]">{formatMoney(product.price)}</span>
                </div>
              </div>

              <span className="text-xl font-light text-stone-300">+</span>

              <div className="flex items-center gap-3 bg-white/10 p-3 rounded-2xl border border-white/10">
                <img src={bundleCompanion.image} alt={bundleCompanion.name} className="w-14 h-16 object-cover rounded-xl bg-white" />
                <div>
                  <h5 className="font-semibold text-[13px] truncate max-w-[160px]">
                    {lang === "bn" ? bundleCompanion.bengaliName : bundleCompanion.name}
                  </h5>
                  <span className="text-brand-accentBright font-bold text-[13px]">{formatMoney(bundleCompanion.price)}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-5 shrink-0">
              <div className="text-right">
                <p className="text-xs text-stone-300">{lang === "bn" ? "বান্ডেল মূল্য:" : "Bundle Total:"}</p>
                <div className="flex items-baseline gap-2">
                  <span className="font-editorial text-2xl font-bold text-white">{formatMoney(bundleCombinedPrice)}</span>
                  <span className="text-[13px] text-stone-300 line-through">{formatMoney(product.price + bundleCompanion.price)}</span>
                </div>
              </div>

              <motion.button
                whileTap={{ scale: 0.96 }}
                onClick={handleAddBundle}
                className="px-6 py-3.5 rounded-full bg-white hover:bg-[#FAF9F6] text-brand-primary font-semibold text-[13px] flex items-center gap-2 transition-all"
              >
                {bundleAdded ? (
                  <>
                    <Check className="w-4 h-4 text-[#153E2F]" />
                    <span>{lang === "bn" ? "যুক্ত হয়েছে!" : "Added!"}</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    <span>{lang === "bn" ? "দুটোই ব্যাগে নিন" : "Add Pairing"}</span>
                  </>
                )}
              </motion.button>
            </div>
          </div>
        </div>

        {/* Tabbed Specifications / Details / Reviews / Q&A */}
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-[#E6E2D8] space-y-6">
          <div className="flex items-center gap-2 border-b border-[#E6E2D8] pb-3 overflow-x-auto text-[13px] font-semibold no-scrollbar">
            {tabOptions.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative px-4 py-2 rounded-full whitespace-nowrap transition-colors ${
                    active ? "text-white" : "text-[#6E6D68] hover:text-brand-primary"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="productDetailTabPill"
                      transition={{ duration: 0.25, ease: LUXURY_EASE }}
                      className="absolute inset-0 bg-brand-primary rounded-full z-0"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === "specifications" && (
                <div className="space-y-4">
                  <h4 className="font-editorial text-lg font-bold text-[#0C0D10]">
                    {lang === "bn" ? "প্রোডাক্ট টেকনিক্যাল স্পেসিফিকেশন" : "Technical Specifications"}
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[13px]">
                    {product.specifications ? (
                      Object.entries(product.specifications).map(([key, val]) => (
                        <div key={key} className="flex justify-between p-3.5 rounded-2xl bg-[#FAF9F6] border border-[#E6E2D8]">
                          <span className="font-semibold text-[#6E6D68] capitalize">{key}:</span>
                          <span className="font-semibold text-[#0C0D10] text-right">{val}</span>
                        </div>
                      ))
                    ) : (
                      <p className="text-[#6E6D68]">Standard specifications apply.</p>
                    )}
                    <div className="flex justify-between p-3.5 rounded-2xl bg-[#FAF9F6] border border-[#E6E2D8]">
                      <span className="font-semibold text-[#6E6D68]">Origin / Batch:</span>
                      <span className="font-semibold text-[#0C0D10]">{product.origin || "Official Imported"}</span>
                    </div>
                    <div className="flex justify-between p-3.5 rounded-2xl bg-[#FAF9F6] border border-[#E6E2D8]">
                      <span className="font-semibold text-[#6E6D68]">Unit Packing:</span>
                      <span className="font-semibold text-[#0C0D10]">{product.unit || "1 Unit Box"}</span>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "description" && (
                <div className="space-y-5 text-[13px] sm:text-sm text-[#6E6D68] leading-relaxed">
                  <p className="text-[#0C0D10]">{product.description}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-[#E6E2D8]">
                    <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-[#E6E2D8]">
                      <h5 className="font-bold text-[#0C0D10] mb-1">{lang === "bn" ? "১০০% অরিজিনাল গ্যারান্টি" : "100% Original Guarantee"}</h5>
                      <p className="text-[13px] text-[#6E6D68]">{lang === "bn" ? "সরাসরি প্রস্তুতকারক ও অথোরাইজড সোর্স থেকে সংগৃহীত।" : "Directly sourced from verified makers."}</p>
                    </div>
                    <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-[#E6E2D8]">
                      <h5 className="font-bold text-[#0C0D10] mb-1">{lang === "bn" ? "দ্রুততম হোম ডেলিভারি" : "Express Home Delivery"}</h5>
                      <p className="text-[13px] text-[#6E6D68]">{lang === "bn" ? "পাঠাও এবং স্টেডফাস্ট-এর মাধ্যমে দ্রুত ডেলিভারি।" : "Tracked express shipping via Pathao & Steadfast."}</p>
                    </div>
                    <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-[#E6E2D8]">
                      <h5 className="font-bold text-[#0C0D10] mb-1">{lang === "bn" ? "সহজ পরিবর্তন সুবিধা" : "7-Day Replacement"}</h5>
                      <p className="text-[13px] text-[#6E6D68]">{lang === "bn" ? "ত্রুটিপূর্ণ পণ্যে ঝামেলাহীন রিপ্লেসমেন্ট।" : "Hassle-free replacement for any defect."}</p>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "reviews" && (
                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row items-center gap-6 p-6 rounded-2xl bg-[#FAF9F6] border border-[#E6E2D8]">
                    <div className="text-center sm:text-left">
                      <div className="font-editorial text-4xl sm:text-5xl font-bold text-[#0C0D10]">
                        {product.rating || 4.9}
                      </div>
                      <div className="flex items-center justify-center sm:justify-start text-[#B58D3D] my-1.5">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className="w-4 h-4 fill-[#B58D3D]" />
                        ))}
                      </div>
                      <p className="text-[13px] text-[#6E6D68]">
                        {reviewTotalCount > 0
                          ? (lang === "bn" ? `${reviewTotalCount} টি ক্রেতার মতামত` : `Based on ${reviewTotalCount} verified reviews`)
                          : (lang === "bn" ? "এখনো কোনো রিভিউ নেই — প্রথম রিভিউ দিন" : "No reviews yet — be the first to review")}
                      </p>
                    </div>

                    <div className="flex-1 w-full space-y-2 text-[13px]">
                      {[
                        { label: "5 Star", pct: 88 },
                        { label: "4 Star", pct: 10 },
                        { label: "3 Star", pct: 2 }
                      ].map((row) => (
                        <div key={row.label} className="flex items-center gap-3">
                          <span className="w-12 text-[#6E6D68]">{row.label}</span>
                          <div className="flex-1 h-1.5 bg-[#E6E2D8] rounded-full overflow-hidden">
                            <div className="h-full bg-[#0C0D10] rounded-full" style={{ width: `${row.pct}%` }} />
                          </div>
                          <span className="w-8 text-right text-[#6E6D68]">{row.pct}%</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3">
                    {reviewsList.length === 0 ? (
                      <div className="p-6 rounded-2xl border border-dashed border-[#E6E2D8] bg-[#FAF9F6] text-center text-[13px] text-[#6E6D68]">
                        {lang === "bn"
                          ? "এই পণ্যের জন্য এখনো কোনো অনুমোদিত রিভিউ নেই। পণ্যটি ব্যবহার করে নিচে আপনার মতামত লিখুন।"
                          : "No published customer reviews for this product yet. Share your experience below!"}
                      </div>
                    ) : (
                      reviewsList.map((rv) => (
                        <div key={rv.id} className="p-5 rounded-2xl border border-[#E6E2D8] space-y-2 text-[13px]">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-[#0C0D10]">{rv.authorName} {rv.authorLocation ? `(${rv.authorLocation})` : ""}</span>
                              {rv.isVerifiedPurchase && (
                                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                                  Verified Buyer
                                </span>
                              )}
                            </div>
                            <span className="text-[11px] text-[#6E6D68]">
                              {rv.createdAt ? new Date(rv.createdAt).toLocaleDateString() : "Recent"}
                            </span>
                          </div>
                          <div className="flex items-center text-brand-accent">
                            {[...Array(rv.rating || 5)].map((_, i) => (
                              <Star key={i} className="w-3 h-3 fill-current" />
                            ))}
                          </div>
                          <p className="text-[#6E6D68] pt-1 leading-relaxed">&ldquo;{rv.comment}&rdquo;</p>
                          {rv.adminReply && (
                            <div className="p-3 rounded-xl bg-[#FAF9F6] border border-[#E6E2D8] text-xs">
                              <strong className="text-brand-primary">Official Store Reply:</strong> {rv.adminReply}
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>

                  {/* Submit Product Review Form */}
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (!reviewForm.authorName.trim() || !reviewForm.comment.trim()) return;
                      await fetch("/api/reviews", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ productId: product.id, ...reviewForm }),
                      }).catch(() => {});
                      setReviewSubmitted(true);
                      setReviewForm({ authorName: "", rating: 5, comment: "" });
                    }}
                    className="p-5 rounded-2xl bg-[#FAF9F6] border border-[#E6E2D8] space-y-3 text-[13px]"
                  >
                    <h4 className="font-editorial text-sm font-bold text-[#0C0D10]">
                      {lang === "bn" ? "আপনার রিভিউ লিখুন" : "Write a Product Review"}
                    </h4>
                    {reviewSubmitted ? (
                      <p className="text-emerald-700 font-semibold">
                        {lang === "bn" ? "ধন্যবাদ! রিভিউ যাচাইয়ের পর প্রদর্শিত হবে।" : "Thank you! Your review has been submitted for moderation."}
                      </p>
                    ) : (
                      <>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <input
                            type="text"
                            required
                            placeholder={lang === "bn" ? "আপনার নাম *" : "Your Name *"}
                            value={reviewForm.authorName}
                            onChange={(e) => setReviewForm({ ...reviewForm, authorName: e.target.value })}
                            className="px-3.5 py-2.5 rounded-xl bg-white border border-[#E6E2D8]"
                          />
                          <select
                            value={reviewForm.rating}
                            onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
                            className="px-3.5 py-2.5 rounded-xl bg-white border border-[#E6E2D8] font-semibold"
                          >
                            {[5, 4, 3, 2, 1].map((n) => (
                              <option key={n} value={n}>{n} Stars</option>
                            ))}
                          </select>
                        </div>
                        <textarea
                          rows={2}
                          required
                          placeholder={lang === "bn" ? "পণ্য সম্পর্কে আপনার অভিজ্ঞতা..." : "Share your experience..."}
                          value={reviewForm.comment}
                          onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E6E2D8]"
                        />
                        <button type="submit" className="px-5 py-2.5 rounded-full bg-brand-primary text-white font-semibold">
                          {lang === "bn" ? "রিভিউ জমা দিন" : "Submit Review"}
                        </button>
                      </>
                    )}
                  </form>
                </div>
              )}

              {activeTab === "qa" && (
                <div className="space-y-3 text-[13px]">
                  <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-[#E6E2D8] space-y-1.5">
                    <p className="font-bold text-[#0C0D10] flex items-center gap-2">
                      <HelpCircle className="w-4 h-4 text-[#B58D3D]" />
                      <span>প্রশ্ন: ঢাকা সিটির বাইরে পৌঁছাতে কত দিন সময় লাগে?</span>
                    </p>
                    <p className="text-[#6E6D68] pl-6">
                      উত্তর: সাধারণত ৪৮ থেকে ৭২ ঘণ্টার মধ্যে স্টেডফাস্ট বা পাঠাও কুরিয়ারের মাধ্যমে আপনার দরজায় পৌঁছে যাবে।
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-[#E6E2D8] space-y-1.5">
                    <p className="font-bold text-[#0C0D10] flex items-center gap-2">
                      <HelpCircle className="w-4 h-4 text-[#B58D3D]" />
                      <span>প্রশ্ন: ডেলিভারি ম্যানের সামনে খুলে চেক করতে পারব?</span>
                    </p>
                    <p className="text-[#6E6D68] pl-6">
                      উত্তর: জ্বি হ্যাঁ, আমাদের সকল ডেলিভারিতে ওপেন-বক্স চেক সুবিধা রয়েছে।
                    </p>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="space-y-6 pt-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#B58D3D] block">
                  {lang === "bn" ? "আরও পছন্দ" : "YOU MAY ALSO LIKE"}
                </span>
                <h3 className="font-editorial text-xl sm:text-2xl font-bold text-[#0C0D10]">
                  {lang === "bn" ? "একই ক্যাটাগরির আরও পণ্য" : "Complementary Pieces"}
                </h3>
              </div>

              <Link
                href={`/products?cat=${encodeURIComponent(product.category)}`}
                className="text-[13px] font-semibold text-[#0C0D10] hover:text-[#B58D3D] flex items-center gap-1"
              >
                <span>{lang === "bn" ? "সবগুলো দেখুন" : "View All"}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 sm:gap-6">
              {relatedProducts.map((rel) => (
                <ProductCard key={rel.id} product={rel} />
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Lightbox Image Modal */}
      <AnimatePresence>
        {isLightboxOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0C0D10]/90 backdrop-blur-md">
            <button
              onClick={() => setIsLightboxOpen(false)}
              className="absolute top-5 right-5 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white"
              aria-label="Close lightbox"
            >
              <X className="w-5 h-5" />
            </button>
            <motion.img
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              src={selectedImage}
              alt={product.name}
              className="max-h-[85vh] max-w-full rounded-2xl object-contain"
            />
          </div>
        )}
      </AnimatePresence>

      {/* Size Guide Modal */}
      <AnimatePresence>
        {isSizeGuideOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0C0D10]/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl max-w-md w-full p-6 border border-[#E6E2D8] shadow-luxury-lg space-y-4"
            >
              <div className="flex items-center justify-between pb-3 border-b border-[#E6E2D8]">
                <h4 className="font-editorial text-lg font-bold text-[#0C0D10]">
                  {lang === "bn" ? "স্ট্যান্ডার্ড সাইজ গাইড (ইঞ্চি)" : "Size Guide (Inches)"}
                </h4>
                <button
                  onClick={() => setIsSizeGuideOpen(false)}
                  className="p-1.5 rounded-full hover:bg-[#F3F1EC]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <table className="w-full text-[13px] text-left">
                <thead>
                  <tr className="border-b border-[#E6E2D8] text-[#6E6D68]">
                    <th className="py-2">Size</th>
                    <th className="py-2">Chest</th>
                    <th className="py-2">Length</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6E2D8]">
                  <tr><td className="py-2.5 font-semibold">M (40)</td><td>40&quot;</td><td>40&quot;</td></tr>
                  <tr><td className="py-2.5 font-semibold">L (42)</td><td>42&quot;</td><td>42&quot;</td></tr>
                  <tr><td className="py-2.5 font-semibold">XL (44)</td><td>44&quot;</td><td>44&quot;</td></tr>
                  <tr><td className="py-2.5 font-semibold">XXL (46)</td><td>46&quot;</td><td>45&quot;</td></tr>
                </tbody>
              </table>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <Footer />
      <CartDrawer />
      <WishlistDrawer />
      <ProductQuickViewModal
        product={quickViewProduct}
        isOpen={!!quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
        onAddToCart={(p) => addToCart(p, p.quantity || 1)}
      />
      <CompareModal />
      <AIChatAssistant />

      {/* Mobile Sticky Express Buy Now Bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-lg border-t-2 border-[#FB5300]/30 px-3 py-2.5 shadow-[0_-10px_30px_rgba(0,0,0,0.08)]">
        <div className="max-w-xl mx-auto flex items-center justify-between gap-2">
          <div className="min-w-0 pr-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#6E6D68] block leading-none">
              {lang === "bn" ? "মূল্য (COD)" : "Price (COD)"}
            </span>
            <span className="text-base sm:text-lg font-extrabold text-[#fb5300] tabular-nums leading-tight">
              {formatMoney(activePrice * quantity)}
            </span>
          </div>
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={isOutOfStock}
            className={`w-11 h-12 rounded-none border flex items-center justify-center shrink-0 disabled:opacity-40 transition-colors ${
              justAdded
                ? "border-black bg-black text-white"
                : "border-black bg-white text-black hover:bg-black hover:text-white"
            }`}
            aria-label="Add to Cart"
            title={lang === "bn" ? "কার্টে যোগ করুন" : "Add to Cart"}
          >
            {justAdded ? <Check className="w-4 h-4" /> : <ShoppingBag className="w-4 h-4 text-[#fb5300]" />}
          </button>
          <button
            type="button"
            onClick={handleBuyNow}
            disabled={isOutOfStock}
            style={{ background: "linear-gradient(90deg, #FB5300 0%, #FF5C00 50%, #D64700 100%)" }}
            className="flex-1 h-12 px-4 rounded-none text-white font-extrabold text-[13px] sm:text-sm uppercase tracking-wide flex items-center justify-center gap-2 shadow-[0_10px_24px_-4px_rgba(251,83,0,0.68)] disabled:opacity-50"
          >
            <Zap className="w-4 h-4 shrink-0 fill-white" />
            <span className="truncate">
              {isOutOfStock
                ? lang === "bn"
                  ? "স্টক শেষ"
                  : "Sold Out"
                : lang === "bn"
                ? "অর্ডার করতে ক্লিক করুন"
                : "ORDER NOW • CHECKOUT"}
            </span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>
        </div>
      </div>
    </div>
  );
}
