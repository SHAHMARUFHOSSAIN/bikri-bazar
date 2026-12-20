"use client";

import { createContext, useContext, useState, useEffect } from "react";

const LanguageContext = createContext();

export const translations = {
  bn: {
    // Top bar
    codBanner: "ক্যাশ অন ডেলিভারি সারা বাংলাদেশে",
    couponNotice: "প্রথম অর্ডারে ১০% ছাড় কুপন:",
    hotline: "হটলাইন:",
    trackOrder: "অর্ডার ট্র্যাক",
    adminPortal: "অ্যাডমিন পোর্টাল",
    
    // Nav
    allCategories: "সকল ক্যাটাগরি",
    hotDeals: "হট ডিলস",
    searchPlaceholder: "যেকোনো পণ্য খুঁজুন (যেমন: স্মার্টওয়াচ, পাঞ্জাবি, মধু, কেটলি...)",
    searchBtn: "খুঁজুন",
    cart: "ব্যাগ",
    cartEmpty: "আপনার শপিং ব্যাগ খালি",
    home: "হোম",
    aboutUs: "আমাদের সম্পর্কে",
    contactUs: "যোগাযোগ",
    faq: "প্রশ্নোত্তর",
    returns: "রিটার্ন পলিসি",
    
    // Categories
    catElectronics: "ইলেকট্রনিক্স ও গ্যাজেট",
    catMensFashion: "পুরুষদের ফ্যাশন",
    catWomensFashion: "মহিলাদের ফ্যাশন",
    catGrocery: "মুদি ও অর্গানিক খাদ্য",
    catKitchen: "গৃহস্থালি ও রান্নাঘর",
    catBeauty: "স্বাস্থ্য ও রূপচর্চা",
    catKids: "শিশুদের খেলনা ও পণ্য",
    allProducts: "সব পণ্য",
    
    // Hero & Features
    shopNow: "শপিং শুরু করুন",
    exploreAll: "সব পণ্য এক্সপ্লোর করুন",
    popularCategories: "জনপ্রিয় ক্যাটাগরি সমূহ",
    viewAll: "সবগুলো দেখুন",
    codTitle: "ক্যাশ অন ডেলিভারি",
    codDesc: "পণ্য হাতে পেয়ে পেমেন্ট",
    returnTitle: "৭ দিনের রিটার্ন",
    returnDesc: "সহজ রিপ্লেসমেন্ট গ্যারান্টি",
    authenticTitle: "১০০% অরিজিনাল",
    authenticDesc: "যাচাইকৃত সেরা কোয়ালিটি",
    supportTitle: "২৪/৭ কাস্টমার কেয়ার",
    supportDesc: "০৯৬১২-০০০৭৭৭ হটলাইন",

    // Flash sale
    flashSaleTitle: "আজকের সেরা ফ্ল্যাশ সেল",
    flashSaleSub: "সীমিত সময়ের বিশেষ অফার ও ডিসকাউন্ট!",
    flashSaleNote: "সেরা গ্যাজেট, ফ্যাশন ও অর্গানিক পণ্যে সর্বোচ্চ ৪০% পর্যন্ত সাশ্রয়",
    hours: "ঘণ্টা",
    minutes: "মিনিট",
    seconds: "সেকেন্ড",
    sellingFast: "দ্রুত শেষ হচ্ছে",
    stockText: "স্টক:",

    // Product Card & Catalog
    featuredTitle: "বাজারের ট্রেন্ডিং কালেকশন",
    allCatalogTitle: "সব ক্যাটাগরির সেরা পণ্য",
    catalogSub: "ইলেকট্রনিক্স, ফ্যাশন, অর্গানিক গ্রোসারি, কিচেন ও বেবি সামগ্রী সাশ্রয়ী মূল্যে",
    quickView: "বিস্তারিত দেখুন",
    addToCart: "কার্ট",
    added: "যুক্ত হয়েছে",
    inStock: "ইন-স্টক",
    off: "ছাড়",
    reviewsCount: "রিভিউ",
    sortFeatured: "জনপ্রিয় পণ্য (Featured)",
    sortPriceLow: "মূল্য: কম থেকে বেশি",
    sortPriceHigh: "মূল্য: বেশি থেকে কম",
    sortRating: "সেরা রেটিং (Top Rated)",
    filterAllPrices: "সব মূল্য (All Prices)",
    filterUnder500: "৳৫০০ এর নিচে",
    filter500to1500: "৳৫০০ - ৳১৫০০",
    filter1500to3000: "৳১৫০০ - ৳৩০০০",
    filterAbove3000: "৳৩০০০ এর উপরে",
    resetFilters: "ফিল্টার রিসেট করুন",
    noProductsFound: "কোনো পণ্য খুঁজে পাওয়া যায়নি",
    noProductsSub: "অন্য কোনো নাম দিয়ে সার্চ করুন বা ক্যাটাগরি পরিবর্তন করুন",
    viewFullCatalog: "বিক্রি বাজারের পূর্ণ ক্যাটালগ দেখুন",

    // Quick View Modal
    specificationsTitle: "বৈশিষ্ট্য ও স্পেসিফিকেশন:",
    pack: "প্যাক:",
    addToCartTotal: "কার্টে যুক্ত করুন",
    addedToBag: "ব্যাগে যুক্ত হয়েছে!",

    // Cart Drawer & Checkout
    yourBag: "শপিং ব্যাগ (Bikri Bazar)",
    itemsSelected: "টি পণ্য সিলেক্ট করা আছে",
    subtotal: "পণ্যের উপমোট (Subtotal)",
    promoDiscount: "কুপন ডিসকাউন্ট",
    deliveryFee: "ডেলিভারি চার্জ",
    grandTotal: "সর্বমোট মূল্য",
    freeDelivery: "ফ্রি",
    proceedToCheckout: "অর্ডারের জন্য এগিয়ে যান",
    backToCart: "ব্যাগে ফেরত",
    confirmOrder: "অর্ডার কনফার্ম করুন",
    checkoutInfoTitle: "ক্যাশ অন ডেলিভারি তথ্য",
    payOnDeliveryNote: "পণ্য দেখে পেমেন্ট",
    fullNameLabel: "আপনার পূর্ণ নাম *",
    fullNamePlaceholder: "যেমন: মোঃ রফিকুল ইসলাম",
    phoneLabel: "মোবাইল নম্বর *",
    deliveryAreaLabel: "ডেলিভারি এরিয়া *",
    insideDhaka: "ঢাকা সিটির ভেতর",
    insideDhakaCharge: "চার্জ: ৳৬০ (২৪-৪৮ ঘণ্টা)",
    outsideDhaka: "ঢাকার বাইরে (সারা দেশ)",
    outsideDhakaCharge: "চার্জ: ৳১২০ (২-৩ দিন)",
    fullAddressLabel: "সম্পূর্ণ ডেলিভারি ঠিকানা *",
    fullAddressPlaceholder: "বাড়ি নং, রোড নং, এলাকা/উপজেলা, জেলা",
    paymentMethodLabel: "পেমেন্ট পদ্ধতি",
    codRadio: "ক্যাশ অন ডেলিভারি",
    bkashRadio: "বিকাশ / নগদ",
    notesLabel: "বিশেষ নোট (ঐচ্ছিক)",
    notesPlaceholder: "যেমন: বিকেলে কল দিয়ে ডেলিভারি করবেন",
    couponPlaceholder: "কুপন কোড (যেমন: BIKRI10)",
    apply: "প্রয়োগ",
    remove: "মুছুন",
    orderSuccessTitle: "অর্ডার সফল হয়েছে!",
    orderSuccessSub: "বিক্রি বাজার থেকে কেনাকাটা করার জন্য ধন্যবাদ",
    yourOrderId: "আপনার অর্ডার আইডি",
    callConfirmationNote: "পণ্যটি ডেলিভারি করার পূর্বে আমাদের টিম আপনাকে কল করবে।",
    trackThisOrder: "অর্ডার ট্র্যাক করুন",
    continueShopping: "আরও কেনাকাটা করুন",

    // Track order
    trackOrderHeading: "আপনার অর্ডার ট্র্যাক করুন",
    trackOrderSub: "আপনার অর্ডার আইডি (যেমন: BB-2041) অথবা অর্ডারকৃত মোবাইল নম্বর লিখুন",
    trackInputPlaceholder: "অর্ডার আইডি (যেমন: BB-2041) বা মোবাইল নম্বর...",
    trackBtn: "ট্র্যাক করুন",
    orderRef: "অর্ডার রেফারেন্স",
    date: "তারিখ:",
    totalPayable: "সর্বমোট পরিশোধযোগ্য",
    payment: "পেমেন্ট:",
    deliveryProgress: "ডেলিভারি অগ্রগতি",
    stepPending: "অর্ডার গ্রহণ",
    stepConfirmed: "নিশ্চিত ও প্যাকেজিং",
    stepShipped: "কুরিয়ারে ডেলিভারি চলছে",
    stepDelivered: "সফলভাবে ডেলিভার্ড",
    recipientInfo: "ডেলিভারি গ্রহীতার তথ্য",
    name: "নাম:",
    phone: "ফোন:",
    address: "ঠিকানা:",
    notes: "নোট:",
    orderItemsDesc: "অর্ডারকৃত পণ্যের বিবরণ",
    orderNotFound: "কোনো অর্ডার খুঁজে পাওয়া যায়নি",
    orderNotFoundSub: "আপনার ইনপুট করা অর্ডার আইডি বা ফোন নম্বরটি সঠিক কিনা যাচাই করুন। অথবা আমাদের কাস্টমার কেয়ারে (09612-000777) যোগাযোগ করুন।",

    // Footer
    deliveryNationwide: "সারা দেশে ডেলিভারি",
    nationwideSub: "ক্যাশ অন ডেলিভারি সুবিধা",
    sevenDayReturn: "৭ দিনের সহজ রিটার্ন",
    returnSub: "সহজেই রিপ্লেসমেন্ট পলিসি",
    authentic100: "১০০% আসল পণ্য",
    authenticSub: "মান যাচাইকৃত কোয়ালিটি",
    support247: "২৪/৭ কাস্টমার সাপোর্ট",
    supportHotline: "হটলাইন: 09612-000777",
    footerDesc: "বিক্রি বাজার (Bikri Bazar) - বাংলাদেশের দ্রুত বর্ধনশীল বিশ্বস্ত মাল্টি-ক্যাটাগরি অনলাইন শপিং মার্কেটপ্লেস। স্মার্ট গ্যাজেট, আকর্ষণীয় ফ্যাশন, খাঁটি অর্গানিক গ্রোসারি এবং কিচেন অ্যাপ্লায়েন্স সেরা দামে আপনার হাতের মুঠোয়।",
    quickLinks: "প্রয়োজনীয় লিংক",
    categoryList: "ক্যাটাগরি সমূহ",
    safePayment: "নিরাপদ পেমেন্ট পার্টনার",
    copyright: "© 2026 বিক্রি বাজার (Bikri Bazar). সর্বস্বত্ব সংরক্ষিত।",
    taglineBottom: "সবার জন্য সেরা কেনাকাটা"
  },
  en: {
    // Top bar
    codBanner: "Cash on Delivery Nationwide in Bangladesh",
    couponNotice: "10% OFF on First Order with Coupon:",
    hotline: "Hotline:",
    trackOrder: "Track Order",
    adminPortal: "Admin Portal",
    
    // Nav
    allCategories: "All Categories",
    hotDeals: "Hot Deals",
    searchPlaceholder: "Search any product (e.g. Smartwatch, Panjabi, Honey, Kettle...)",
    searchBtn: "Search",
    cart: "Bag",
    cartEmpty: "Your shopping bag is empty",
    home: "Home",
    aboutUs: "About Us",
    contactUs: "Contact",
    faq: "FAQ",
    returns: "Return Policy",
    
    // Categories
    catElectronics: "Electronics & Gadgets",
    catMensFashion: "Men's Fashion",
    catWomensFashion: "Women's Fashion",
    catGrocery: "Grocery & Organic",
    catKitchen: "Home & Kitchen",
    catBeauty: "Health & Beauty",
    catKids: "Baby & Kids",
    allProducts: "All Products",
    
    // Hero & Features
    shopNow: "Shop Now",
    exploreAll: "Explore All Products",
    popularCategories: "Popular Categories",
    viewAll: "View All",
    codTitle: "Cash on Delivery",
    codDesc: "Pay after inspecting item",
    returnTitle: "7 Days Return",
    returnDesc: "Hassle-free replacement",
    authenticTitle: "100% Authentic",
    authenticDesc: "Quality-checked original goods",
    supportTitle: "24/7 Support",
    supportDesc: "09612-000777 hotline",

    // Flash sale
    flashSaleTitle: "Today's Top Flash Sale",
    flashSaleSub: "Limited Time Special Offers & Discounts!",
    flashSaleNote: "Save up to 40% on top gadgets, fashion, and organic essentials",
    hours: "Hours",
    minutes: "Mins",
    seconds: "Secs",
    sellingFast: "Selling Fast",
    stockText: "Stock:",

    // Product Card & Catalog
    featuredTitle: "Trending Market Collection",
    allCatalogTitle: "Top Products from All Categories",
    catalogSub: "Electronics, Fashion, Organic Groceries, Kitchen & Baby items at best prices",
    quickView: "Quick View",
    addToCart: "Cart",
    added: "Added",
    inStock: "In Stock",
    off: "OFF",
    reviewsCount: "reviews",
    sortFeatured: "Featured Products",
    sortPriceLow: "Price: Low to High",
    sortPriceHigh: "Price: High to Low",
    sortRating: "Top Rated",
    filterAllPrices: "All Prices",
    filterUnder500: "Under ৳500",
    filter500to1500: "৳500 - ৳1500",
    filter1500to3000: "৳1500 - ৳3000",
    filterAbove3000: "Above ৳3000",
    resetFilters: "Reset Filters",
    noProductsFound: "No products found",
    noProductsSub: "Try searching with a different keyword or change category filter",
    viewFullCatalog: "View Bikri Bazar Full Catalog",

    // Quick View Modal
    specificationsTitle: "Features & Specifications:",
    pack: "Pack:",
    addToCartTotal: "Add to Cart",
    addedToBag: "Added to Bag!",

    // Cart Drawer & Checkout
    yourBag: "Shopping Bag (Bikri Bazar)",
    itemsSelected: "item(s) selected",
    subtotal: "Subtotal",
    promoDiscount: "Coupon Discount",
    deliveryFee: "Delivery Fee",
    grandTotal: "Grand Total",
    freeDelivery: "FREE",
    proceedToCheckout: "Proceed to Checkout",
    backToCart: "Back to Bag",
    confirmOrder: "Confirm Order",
    checkoutInfoTitle: "Cash on Delivery Details",
    payOnDeliveryNote: "Pay after parcel inspection",
    fullNameLabel: "Full Name *",
    fullNamePlaceholder: "e.g. Rafiqul Islam",
    phoneLabel: "Phone Number *",
    deliveryAreaLabel: "Delivery Location *",
    insideDhaka: "Inside Dhaka City",
    insideDhakaCharge: "Fee: ৳60 (24-48 Hours)",
    outsideDhaka: "Outside Dhaka (Nationwide)",
    outsideDhakaCharge: "Fee: ৳120 (2-3 Days)",
    fullAddressLabel: "Complete Delivery Address *",
    fullAddressPlaceholder: "House no, Road no, Area/Thana, District",
    paymentMethodLabel: "Payment Method",
    codRadio: "Cash on Delivery",
    bkashRadio: "bKash / Nagad",
    notesLabel: "Special Instructions (Optional)",
    notesPlaceholder: "e.g. Call before delivery in the afternoon",
    couponPlaceholder: "Coupon Code (e.g. BIKRI10)",
    apply: "Apply",
    remove: "Remove",
    orderSuccessTitle: "Order Placed Successfully!",
    orderSuccessSub: "Thank you for shopping at Bikri Bazar",
    yourOrderId: "Your Order ID",
    callConfirmationNote: "Our support team will call you shortly before dispatching.",
    trackThisOrder: "Track Your Order",
    continueShopping: "Continue Shopping",

    // Track order
    trackOrderHeading: "Track Your Order Live",
    trackOrderSub: "Enter your Order ID (e.g. BB-2041) or phone number used during checkout",
    trackInputPlaceholder: "Order ID (e.g. BB-2041) or Mobile Number...",
    trackBtn: "Track Order",
    orderRef: "Order Reference",
    date: "Date:",
    totalPayable: "Total Payable",
    payment: "Payment:",
    deliveryProgress: "Delivery Progression",
    stepPending: "Order Placed",
    stepConfirmed: "Confirmed & Packed",
    stepShipped: "Out for Delivery",
    stepDelivered: "Successfully Delivered",
    recipientInfo: "Recipient Information",
    name: "Name:",
    phone: "Phone:",
    address: "Address:",
    notes: "Notes:",
    orderItemsDesc: "Ordered Item Details",
    orderNotFound: "No order found",
    orderNotFoundSub: "Please verify your Order ID or phone number. Or call our hotline at 09612-000777 for assistance.",

    // Footer
    deliveryNationwide: "Nationwide Delivery",
    nationwideSub: "Cash on Delivery available",
    sevenDayReturn: "7-Day Easy Return",
    returnSub: "Hassle-free replacement policy",
    authentic100: "100% Genuine Products",
    authenticSub: "Verified quality guarantee",
    support247: "24/7 Customer Care",
    supportHotline: "Hotline: 09612-000777",
    footerDesc: "Bikri Bazar - Bangladesh's fast-growing multi-category online shopping marketplace. Smart gadgets, trendy fashion, pure organic groceries, and kitchen appliances at honest prices.",
    quickLinks: "Quick Links",
    categoryList: "Categories",
    safePayment: "Secure Payment Partners",
    copyright: "© 2026 Bikri Bazar Bangladesh. All rights reserved.",
    taglineBottom: "Best Shopping for Everyone"
  }
};

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState("bn"); // default 'bn'
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    try {
      const savedLang = localStorage.getItem("bikri_bazar_lang");
      if (savedLang === "en" || savedLang === "bn") {
        setLangState(savedLang);
      }
    } catch (e) {
      console.error(e);
    }
    setMounted(true);
  }, []);

  const setLang = (newLang) => {
    setLangState(newLang);
    try {
      localStorage.setItem("bikri_bazar_lang", newLang);
    } catch (e) {
      console.error(e);
    }
  };

  const toggleLang = () => {
    setLang(lang === "bn" ? "en" : "bn");
  };

  const t = (key) => {
    const dict = translations[lang] || translations.bn;
    return dict[key] || translations.bn[key] || key;
  };

  const tText = (bnText, enText) => {
    return lang === "en" ? (enText || bnText) : bnText;
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, switchLang: setLang, toggleLang, t, tText, mounted }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    return {
      lang: "bn",
      setLang: () => {},
      switchLang: () => {},
      toggleLang: () => {},
      t: (key) => translations.bn[key] || key,
      tText: (bn, en) => bn,
      mounted: false
    };
  }
  return context;
}
