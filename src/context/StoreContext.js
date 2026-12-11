"use client";

import { createContext, useContext, useState, useEffect } from "react";
import { initialProducts } from "../lib/data";
import { useCMS } from "./CMSContext";
import { trackMetaEvent } from "../lib/metaPixel";

const StoreContext = createContext();

export function StoreProvider({ children }) {
  const { siteSettings } = useCMS();
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [compareList, setCompareList] = useState([]);
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const [currency, setCurrency] = useState("BDT"); // 'BDT' | 'USD'
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const [searchHistory, setSearchHistory] = useState([]);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [isLoaded, setIsLoaded] = useState(false);

  const GUEST_USER = {
    isLoggedIn: false,
    name: "",
    nameEn: "",
    phone: "",
    email: "",
    avatar: "",
    division: "Dhaka (ঢাকা)",
    district: "Dhaka (ঢাকা - City)",
    address: "",
    loyaltyPoints: 0,
    storeCredit: 0,
    userType: null,
    roleName: null,
  };

  // Customer Account & Loyalty Points
  const [user, setUser] = useState(GUEST_USER);

  const [authUser, setAuthUser] = useState(null);
  const [customerAddresses, setCustomerAddresses] = useState([]);
  const [customerOrders, setCustomerOrders] = useState([]);
  const [customerTickets, setCustomerTickets] = useState([]);

  const refreshAuthUser = async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (!res.ok) {
        setAuthUser(null);
        setUser(GUEST_USER);
        return null;
      }
      const data = await res.json();
      if (data.user) {
        setAuthUser(data.user);
        setCustomerAddresses(data.addresses || []);
        setCustomerOrders(data.orders || []);
        setCustomerTickets(data.tickets || []);
        const defaultAddr = (data.addresses || []).find((a) => a.isDefault) || (data.addresses || [])[0];
        setUser({
          ...GUEST_USER,
          isLoggedIn: true,
          id: data.user.id,
          name: data.user.nameBn || data.user.name || "",
          nameEn: data.user.name || "",
          phone: data.user.phone || "",
          email: data.user.email || "",
          avatar: data.user.avatar || "",
          division: defaultAddr?.division || "Dhaka (ঢাকা)",
          district: defaultAddr?.district || "Dhaka (ঢাকা - City)",
          address: defaultAddr?.streetAddress || "",
          loyaltyPoints: data.user.loyaltyPoints ?? 0,
          storeCredit: data.user.storeCredit ?? 0,
          twoFactorEnabled: Boolean(data.user.twoFactorEnabled),
          userType: data.user.userType,
          roleName: data.user.roleName,
        });
        return data.user;
      } else {
        setAuthUser(null);
        setCustomerAddresses([]);
        setCustomerOrders([]);
        setCustomerTickets([]);
        setUser(GUEST_USER);
      }
    } catch {}
    return null;
  };

  // Load persisted state from localStorage + backend auth
  useEffect(() => {
    try {
      const storedCart = localStorage.getItem("bikri_bazar_cart");
      if (storedCart) setCart(JSON.parse(storedCart));

      const storedWishlist = localStorage.getItem("bikri_bazar_wishlist");
      if (storedWishlist) setWishlist(JSON.parse(storedWishlist));

      const storedRecentlyViewed = localStorage.getItem("bikri_bazar_recently_viewed");
      if (storedRecentlyViewed) setRecentlyViewed(JSON.parse(storedRecentlyViewed));

      const storedSearchHistory = localStorage.getItem("bikri_bazar_search_history");
      if (storedSearchHistory) setSearchHistory(JSON.parse(storedSearchHistory));

      const storedCurrency = localStorage.getItem("bikri_bazar_currency");
      if (storedCurrency) setCurrency(storedCurrency);

      localStorage.removeItem("bikri_bazar_user");
    } catch (e) {
      console.error(e);
    }
    refreshAuthUser().finally(() => setIsLoaded(true));
  }, []);

  // Save Cart + softly track abandoned cart
  const saveCart = (newCart) => {
    setCart(newCart);
    try {
      localStorage.setItem("bikri_bazar_cart", JSON.stringify(newCart));
      if (newCart.length > 0) {
        let sid = localStorage.getItem("bikri_bazar_sid");
        if (!sid) {
          sid = `sess-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
          localStorage.setItem("bikri_bazar_sid", sid);
        }
        const subtotal = newCart.reduce((a, i) => a + Number(i.price) * Number(i.quantity), 0);
        fetch("/api/marketing", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "track_cart", sessionId: sid, items: newCart.map((c) => ({ id: c.id, name: c.name, qty: c.quantity, price: c.price })), subtotal }),
        }).catch(() => {});
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Add to Cart with optional variants & custom quantity
  const addToCart = (product, qty = 1, selectedVariant = null) => {
    const cartItemId = selectedVariant 
      ? `${product.id}-${selectedVariant.color || ""}-${selectedVariant.size || ""}`
      : product.id;

    const existingIndex = cart.findIndex((item) => item.cartItemId === cartItemId || item.id === cartItemId);
    let updated;

    if (existingIndex > -1) {
      updated = cart.map((item, idx) => 
        idx === existingIndex 
          ? { ...item, quantity: item.quantity + qty } 
          : item
      );
    } else {
      updated = [
        ...cart,
        {
          ...product,
          cartItemId,
          quantity: qty,
          selectedVariant: selectedVariant || null
        }
      ];
    }

    trackMetaEvent("AddToCart", {
      content_ids: [product.id],
      content_name: product.name,
      content_category: product.category,
      content_type: "product",
      value: Number(product.price || 0) * Number(qty || 1),
      currency: "BDT",
      num_items: Number(qty || 1),
    });

    saveCart(updated);
    setIsCartOpen(true);
  };

  // Update Cart Quantity
  const updateCartQty = (cartItemId, newQty) => {
    if (newQty <= 0) {
      removeFromCart(cartItemId);
      return;
    }
    const updated = cart.map((item) => 
      (item.cartItemId === cartItemId || item.id === cartItemId)
        ? { ...item, quantity: newQty }
        : item
    );
    saveCart(updated);
  };

  // Remove from Cart
  const removeFromCart = (cartItemId) => {
    const updated = cart.filter((item) => item.cartItemId !== cartItemId && item.id !== cartItemId);
    saveCart(updated);
  };

  // Clear Cart
  const clearCart = () => {
    saveCart([]);
  };

  // Wishlist Toggle
  const toggleWishlist = (product) => {
    const exists = wishlist.some((item) => item.id === product.id);
    let updated;
    if (exists) {
      updated = wishlist.filter((item) => item.id !== product.id);
    } else {
      updated = [...wishlist, product];
    }
    setWishlist(updated);
    try {
      localStorage.setItem("bikri_bazar_wishlist", JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
  };

  const isInWishlist = (productId) => {
    return wishlist.some((item) => item.id === productId);
  };

  // Compare List (up to 4 products)
  const toggleCompare = (product) => {
    const exists = compareList.some((item) => item.id === product.id);
    if (exists) {
      setCompareList(compareList.filter((item) => item.id !== product.id));
    } else {
      if (compareList.length >= 4) {
        alert("আপনি সর্বোচ্চ ৪টি পণ্য একসাথে তুলনা করতে পারবেন (Maximum 4 products to compare).");
        return;
      }
      setCompareList([...compareList, product]);
      setIsCompareOpen(true);
    }
  };

  const isInCompare = (productId) => {
    return compareList.some((item) => item.id === productId);
  };

  const clearCompare = () => {
    setCompareList([]);
    setIsCompareOpen(false);
  };

  // Track Recently Viewed
  const addRecentlyViewed = (product) => {
    if (!product || !product.id) return;
    const filtered = recentlyViewed.filter((item) => item.id !== product.id);
    const updated = [product, ...filtered].slice(0, 10);
    setRecentlyViewed(updated);
    try {
      localStorage.setItem("bikri_bazar_recently_viewed", JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
  };

  // Currency Formatter (BDT ৳ / USD $)
  const formatMoney = (amountInBDT) => {
    if (currency === "USD") {
      const usdAmount = (amountInBDT / 120).toFixed(2);
      return `$${usdAmount}`;
    }
    return `৳${Number(amountInBDT || 0).toLocaleString("en-IN")}`;
  };

  // Switch Currency
  const switchCurrency = (cur) => {
    setCurrency(cur);
    try {
      localStorage.setItem("bikri_bazar_currency", cur);
    } catch (e) {
      console.error(e);
    }
  };

  // Search History Management
  const addSearchHistory = (term) => {
    const clean = term?.trim();
    if (!clean) return;
    const updated = [clean, ...searchHistory.filter((t) => t.toLowerCase() !== clean.toLowerCase())].slice(0, 6);
    setSearchHistory(updated);
    try {
      localStorage.setItem("bikri_bazar_search_history", JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
  };

  const clearSearchHistory = () => {
    setSearchHistory([]);
    try {
      localStorage.removeItem("bikri_bazar_search_history");
    } catch (e) {
      console.error(e);
    }
  };

  // Cart Calculations
  const cartSubtotal = cart.reduce((acc, item) => acc + (Number(item.price) * Number(item.quantity)), 0);
  const cartTotalItems = cart.reduce((acc, item) => acc + Number(item.quantity), 0);
  const freeShippingThreshold = Math.max(0, Number(siteSettings?.freeDeliveryThreshold ?? 1500));
  const progressToFreeShipping = freeShippingThreshold > 0
    ? Math.min(100, Math.round((cartSubtotal / freeShippingThreshold) * 100))
    : 100;
  const amountNeededForFreeShipping = Math.max(0, freeShippingThreshold - cartSubtotal);

  return (
    <StoreContext.Provider
      value={{
        cart,
        cartCount: cartTotalItems,
        cartSubtotal,
        freeShippingThreshold,
        progressToFreeShipping,
        amountNeededForFreeShipping,
        isCartOpen,
        setIsCartOpen,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,

        wishlist,
        wishlistCount: wishlist.length,
        isWishlistOpen,
        setIsWishlistOpen,
        toggleWishlist,
        isInWishlist,

        isSearchOpen,
        setIsSearchOpen,
        searchHistory,
        addSearchHistory,
        clearSearchHistory,

        compareList,
        isCompareOpen,
        setIsCompareOpen,
        toggleCompare,
        isInCompare,
        clearCompare,

        recentlyViewed,
        addRecentlyViewed,

        quickViewProduct,
        setQuickViewProduct,

        currency,
        switchCurrency,
        formatMoney,

        user,
        setUser,
        authUser,
        customerAddresses,
        customerOrders,
        customerTickets,
        refreshAuthUser,
        logoutCustomer: async () => {
          await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
          setAuthUser(null);
          setCustomerAddresses([]);
          setCustomerOrders([]);
          setCustomerTickets([]);
          setUser(GUEST_USER);
          try { localStorage.removeItem("bikri_bazar_user"); } catch {}
        },
        isLoaded
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error("useStore must be used within a StoreProvider");
  }
  return context;
}
