"use client";

import { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import HeroSection from "../components/HeroSection";
import MarqueeBanner from "../components/MarqueeBanner";
import FeaturedCurations from "../components/FeaturedCurations";
import TopBrandsSection from "../components/TopBrandsSection";
import ProductCatalog from "../components/ProductCatalog";
import BrandStorySection from "../components/BrandStorySection";
import WhyChooseUs from "../components/WhyChooseUs";
import ReviewsSection from "../components/ReviewsSection";
import RecentlyViewedSection from "../components/RecentlyViewedSection";
import NewsletterSection from "../components/NewsletterSection";
import FAQSection from "../components/FAQSection";
import Footer from "../components/Footer";
import CartDrawer from "../components/CartDrawer";
import WishlistDrawer from "../components/WishlistDrawer";
import ProductQuickViewModal from "../components/ProductQuickViewModal";
import CompareModal from "../components/CompareModal";
import AIChatAssistant from "../components/AIChatAssistant";
import MobileBottomNav from "../components/MobileBottomNav";
import { initialProducts, categories, testimonials, initialOrders } from "../lib/data";
import { useCMS } from "../context/CMSContext";
import { useStore } from "../context/StoreContext";

export default function Home() {
  const { categoriesList } = useCMS();
  const {
    cart,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    isCartOpen,
    setIsCartOpen,
    quickViewProduct,
    setQuickViewProduct
  } = useStore();

  const [products, setProducts] = useState(initialProducts);

  // Sync products from MySQL /api/products with localStorage/seed fallback
  useEffect(() => {
    let active = true;
    try {
      const stored = localStorage.getItem("bikri_bazar_products");
      if (stored) setProducts(JSON.parse(stored));
    } catch {}

    fetch("/api/products?limit=100", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && Array.isArray(data?.products)) {
          setProducts(data.products);
          try {
            localStorage.setItem("bikri_bazar_products", JSON.stringify(data.products));
          } catch {}
        }
      })
      .catch(() => {});

    return () => { active = false; };
  }, []);

  return (
    <main className="min-h-screen w-full max-w-full overflow-x-clip flex flex-col bg-[#FAF9F6] text-[#0C0D10] pb-20 sm:pb-0">
      {/* Sticky Glassmorphic Navbar with Mega Menu & Search Overlay */}
      <Navbar />

      {/* Editorial Hero Showcase */}
      <HeroSection products={products} />

      {/* Minimalist Obsidian Ticker */}
      <MarqueeBanner />

      {/* Limited Flash Collection with Tabular Countdown */}
      <FeaturedCurations
        products={products}
        onAddToCart={(p) => addToCart(p, 1)}
        onQuickView={(p) => setQuickViewProduct(p)}
      />

      {/* Official Partner Brands */}
      <TopBrandsSection />

      {/* Multi-Category Product Catalog with Live Search & Animated Filters */}
      <ProductCatalog
        products={products}
        categories={categoriesList || categories}
        onAddToCart={(p) => addToCart(p, 1)}
        onQuickView={(p) => setQuickViewProduct(p)}
      />

      {/* Editorial Brand Storytelling & Craftsmanship */}
      <BrandStorySection />

      {/* Trust & Guarantees Pillars */}
      <WhyChooseUs />

      {/* Recently Viewed Products Strip */}
      <RecentlyViewedSection />

      {/* Customer Reviews & Testimonials */}
      <ReviewsSection reviews={testimonials} />

      {/* Private Client Newsletter Subscription */}
      <NewsletterSection />

      {/* Frequently Asked Questions */}
      <FAQSection />

      {/* Luxury Obsidian Footer */}
      <Footer />

      {/* Interactive Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        onUpdateQuantity={updateCartQty}
        onRemove={removeFromCart}
        onClearCart={clearCart}
      />

      {/* Slide-Over Wishlist Drawer */}
      <WishlistDrawer />

      {/* Product Quick View Modal */}
      <ProductQuickViewModal
        product={quickViewProduct}
        isOpen={!!quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
        onAddToCart={(p) => addToCart(p, p.quantity || 1)}
      />

      {/* Side-by-Side Product Comparison Modal */}
      <CompareModal />

      {/* AI Concierge & WhatsApp Floating Widget */}
      <AIChatAssistant />

      {/* Mobile Sticky Bottom Navigation */}
      <MobileBottomNav />
    </main>
  );
}
