/* eslint-disable no-console */
const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

const PERMISSIONS = [
  { key: "dashboard.view", module: "Dashboard", action: "view", description: "View analytics dashboard & KPIs" },
  { key: "products.manage", module: "Catalog", action: "manage", description: "Create, edit, delete & bulk manage products" },
  { key: "categories.manage", module: "Catalog", action: "manage", description: "Manage parent/child categories & sorting" },
  { key: "brands.manage", module: "Catalog", action: "manage", description: "Manage product brands & logos" },
  { key: "orders.manage", module: "Orders", action: "manage", description: "Manage orders, invoices, status & returns" },
  { key: "customers.manage", module: "Customers", action: "manage", description: "Manage customer profiles, groups & blocking" },
  { key: "inventory.manage", module: "Inventory", action: "manage", description: "Manage stock movements, adjustments & damaged items" },
  { key: "warehouses.manage", module: "Inventory", action: "manage", description: "Manage warehouses, suppliers & purchase orders" },
  { key: "payments.manage", module: "Finance", action: "manage", description: "Verify transactions, configure gateways & process refunds" },
  { key: "shipping.manage", module: "Logistics", action: "manage", description: "Configure shipping rates & courier booking" },
  { key: "coupons.manage", module: "Promotions", action: "manage", description: "Create coupons, flash sales & campaigns" },
  { key: "reviews.manage", module: "Reviews", action: "manage", description: "Moderate, approve, reject & reply to reviews" },
  { key: "cms.manage", module: "CMS", action: "manage", description: "Manage banners, pages, FAQ, blog, menus & sections" },
  { key: "marketing.manage", module: "Marketing", action: "manage", description: "Manage subscribers, abandoned carts, SMS/Email campaigns" },
  { key: "reports.view", module: "Reports", action: "view", description: "View P&L, sales, tax, inventory & export reports" },
  { key: "roles.manage", module: "Security", action: "manage", description: "Manage staff users, roles & permissions" },
  { key: "support.manage", module: "Support", action: "manage", description: "Respond to customer tickets & contact messages" },
  { key: "settings.manage", module: "Settings", action: "manage", description: "Manage general store, SMTP, SMS, SEO & backup settings" },
  { key: "audit.view", module: "Security", action: "view", description: "View admin activity & error logs" },
];

const ROLES_CONFIG = [
  {
    name: "Super Admin",
    nameBn: "সুপার অ্যাডমিন",
    badge: "Full Access",
    badgeColor: "bg-red-500 text-white",
    description: "Complete ownership & financial control across all modules",
    perms: PERMISSIONS.map((p) => p.key),
  },
  {
    name: "Admin",
    nameBn: "বিজনেস অ্যাডমিন",
    badge: "Business",
    badgeColor: "bg-blue-600 text-white",
    description: "Manage products, inventory, orders, customers, CMS & marketing",
    perms: [
      "dashboard.view", "products.manage", "categories.manage", "brands.manage",
      "orders.manage", "customers.manage", "inventory.manage", "warehouses.manage",
      "payments.manage", "shipping.manage", "coupons.manage", "reviews.manage",
      "cms.manage", "marketing.manage", "reports.view", "support.manage",
    ],
  },
  {
    name: "Manager",
    nameBn: "স্টোর ম্যানেজার",
    badge: "Operations",
    badgeColor: "bg-indigo-600 text-white",
    description: "Oversee day-to-day store orders, inventory & support",
    perms: [
      "dashboard.view", "products.manage", "orders.manage", "customers.manage",
      "inventory.manage", "shipping.manage", "reviews.manage", "support.manage", "reports.view",
    ],
  },
  {
    name: "Product Manager",
    nameBn: "প্রোডাক্ট ম্যানেজার",
    badge: "Catalog",
    badgeColor: "bg-teal-600 text-white",
    description: "Manage products, categories, brands, SEO & pricing",
    perms: ["dashboard.view", "products.manage", "categories.manage", "brands.manage", "reviews.manage"],
  },
  {
    name: "Order Manager",
    nameBn: "অর্ডার ও কুরিয়ার ম্যানেজার",
    badge: "Logistics",
    badgeColor: "bg-emerald-600 text-white",
    description: "Process orders, assign couriers, print invoices & handle returns",
    perms: ["dashboard.view", "orders.manage", "shipping.manage", "customers.manage"],
  },
  {
    name: "Inventory Manager",
    nameBn: "গুদাম ও স্টক ইনভেন্টরি",
    badge: "Warehouse",
    badgeColor: "bg-amber-600 text-white",
    description: "Manage warehouses, suppliers, purchase orders & stock adjustments",
    perms: ["dashboard.view", "inventory.manage", "warehouses.manage", "products.manage"],
  },
  {
    name: "Marketing Manager",
    nameBn: "মার্কেটিং ও প্রমোশন",
    badge: "Growth",
    badgeColor: "bg-pink-600 text-white",
    description: "Manage coupons, flash sales, CMS banners, blog & campaigns",
    perms: ["dashboard.view", "coupons.manage", "cms.manage", "marketing.manage", "reviews.manage"],
  },
  {
    name: "Accountant",
    nameBn: "হিসাবরক্ষক ও ফিন্যান্স",
    badge: "Finance",
    badgeColor: "bg-cyan-700 text-white",
    description: "Verify payments, process refunds, log expenses & view P&L reports",
    perms: ["dashboard.view", "payments.manage", "reports.view", "orders.manage"],
  },
  {
    name: "Support Agent",
    nameBn: "গ্রাহক সেবা প্রতিনিধি",
    badge: "Customer CRM",
    badgeColor: "bg-purple-600 text-white",
    description: "Handle customer support tickets, order tracking & complaints",
    perms: ["dashboard.view", "support.manage", "orders.manage", "customers.manage", "reviews.manage"],
  },
];

const CATEGORIES_SEED = [
  { name: "Electronics & Gadgets", nameBn: "ইলেকট্রনিক্স ও গ্যাজেট", slug: "electronics-gadgets", image: "https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=700&q=80", icon: "Smartphone", color: "from-blue-600 to-cyan-500", countLabel: "৫০+ আইটেম", sortOrder: 1 },
  { name: "Men's Fashion", nameBn: "পুরুষদের ফ্যাশন", slug: "mens-fashion", image: "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=700&q=80", icon: "Shirt", color: "from-amber-600 to-orange-500", countLabel: "১০০+ কালেকশন", sortOrder: 2 },
  { name: "Women's Fashion", nameBn: "মহিলাদের ফ্যাশন", slug: "womens-fashion", image: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=700&q=80", icon: "Sparkles", color: "from-pink-600 to-rose-400", countLabel: "১৫০+ ট্রেন্ডি ড্রেস", sortOrder: 3 },
  { name: "Grocery & Organic", nameBn: "মুদি ও অর্গানিক খাদ্য", slug: "grocery-organic", image: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=700&q=80", icon: "Apple", color: "from-emerald-600 to-green-500", countLabel: "১০০% খাঁটি পণ্য", sortOrder: 4 },
  { name: "Home & Kitchen", nameBn: "গৃহস্থালি ও রান্নাঘর", slug: "home-kitchen", image: "https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=700&q=80", icon: "Coffee", color: "from-indigo-600 to-blue-400", countLabel: "প্রয়োজনীয় অ্যাপ্লায়েন্স", sortOrder: 5 },
  { name: "Health & Beauty", nameBn: "স্বাস্থ্য ও রূপচর্চা", slug: "health-beauty", image: "https://images.unsplash.com/photo-1608248597359-2d1f95304192?auto=format&fit=crop&w=700&q=80", icon: "Heart", color: "from-purple-600 to-pink-500", countLabel: "স্কিন ও হেয়ার কেয়ার", sortOrder: 6 },
  { name: "Baby & Kids", nameBn: "শিশুদের খেলনা ও কেয়ার", slug: "baby-kids", image: "https://images.unsplash.com/photo-1522771930-78848d9293e8?auto=format&fit=crop&w=700&q=80", icon: "Smile", color: "from-yellow-500 to-orange-400", countLabel: "বেবি সেফ সামগ্রী", sortOrder: 7 },
];

const BRANDS_SEED = [
  { name: "Samsung", slug: "samsung", categoryTag: "Electronics", logo: "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?auto=format&fit=crop&w=200&q=80", sortOrder: 1 },
  { name: "Xiaomi", slug: "xiaomi", categoryTag: "Gadgets", logo: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=200&q=80", sortOrder: 2 },
  { name: "Walton", slug: "walton", categoryTag: "Home & Appliances", logo: "https://images.unsplash.com/photo-1550009158-9ebf69173e03?auto=format&fit=crop&w=200&q=80", sortOrder: 3 },
  { name: "Apex", slug: "apex", categoryTag: "Footwear", logo: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=200&q=80", sortOrder: 4 },
  { name: "Bata", slug: "bata", categoryTag: "Shoes & Bags", logo: "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=200&q=80", sortOrder: 5 },
  { name: "Unilever", slug: "unilever", categoryTag: "Personal Care", logo: "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=200&q=80", sortOrder: 6 },
  { name: "Square", slug: "square", categoryTag: "Health & Organic", logo: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=200&q=80", sortOrder: 7 },
  { name: "Aarong", slug: "aarong", categoryTag: "Heritage Fashion", logo: "https://images.unsplash.com/photo-1525507119028-ed4c629a60a3?auto=format&fit=crop&w=200&q=80", sortOrder: 8 },
];

const PRODUCTS_SEED = [
  {
    id: "bb-elec-1", sku: "BB-ELC-001", slug: "ultra-t900-pro-max-smartwatch",
    name: 'Ultra T900 Pro Max Smartwatch 2.02" HD Display',
    bengaliName: "ব্লুটুথ কলিং আল্ট্রা স্মার্টওয়াচ (সিলিকন স্ট্র্যাপ)",
    categoryName: "Electronics & Gadgets", brandName: "Xiaomi",
    price: 1450, originalPrice: 2200, costPrice: 950, stock: 45, unit: "1 Unit Box", weightGrams: 280,
    rating: 4.9, reviewsCount: 312, badge: "Flash Deal", isFeatured: true, isTrending: true, isBestSeller: true, isNew: false, origin: "Official Imported",
    image: "https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=800&q=80",
    secondaryImage: "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=800&q=80",
    description: "২.০২ ইঞ্চি ফুল এইচডি বেজেললেস ডিসপ্লে, ব্লুটুথ কলিং, হার্ট রেট ও স্লিপ মনিটরিং, স্পোর্টস মোড এবং ওয়াটারপ্রুফ বডি।",
    specifications: { display: "2.02 inch IPS HD Screen", battery: "Up to 5 Days Normal Use", connectivity: "Bluetooth 5.2 (Android & iOS)", warranty: "৬ মাসের সার্ভিস ওয়ারেন্টি" },
  },
  {
    id: "bb-elec-2", sku: "BB-ELC-002", slug: "true-wireless-anc-bluetooth-earbuds",
    name: "True Wireless ANC Bluetooth 5.3 Earbuds with Deep Bass",
    bengaliName: "নয়েজ ক্যানসেলিং টিডব্লিউএস ব্লুটুথ ইয়ারবাডস",
    categoryName: "Electronics & Gadgets", brandName: "Samsung",
    price: 1290, originalPrice: 1850, costPrice: 820, stock: 58, unit: "1 Pair", weightGrams: 180,
    rating: 4.8, reviewsCount: 189, badge: "Bestseller", isFeatured: true, isTrending: true, isBestSeller: true, isNew: false, origin: "Brand Original",
    image: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=800&q=80",
    secondaryImage: "https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?auto=format&fit=crop&w=800&q=80",
    description: "অ্যাক্টিভ নয়েজ ক্যানসেলেশন (ANC), ক্রিস্টাল ক্লিয়ার কলিং মাইক এবং টাইপ-সি ফাস্ট চার্জিং কেস।",
    specifications: { batteryLife: "৩২ ঘণ্টা প্লেটাইম (কেস সহ)", waterResistance: "IPX5 ঘাম ও পানি প্রতিরোধী", latency: "লো-লেটেন্সি গেমিং মোড", warranty: "৭ দিনের রিপ্লেসমেন্ট গ্যারান্টি" },
  },
  {
    id: "bb-elec-3", sku: "BB-ELC-003", slug: "20000mah-22w-fast-charging-power-bank",
    name: "20,000mAh 22.5W Fast Charging Multi-Port Power Bank",
    bengaliName: "২০,০০০ এমএএইচ ফাস্ট চার্জিং পাওয়ার ব্যাংক",
    categoryName: "Electronics & Gadgets", brandName: "Xiaomi",
    price: 1650, originalPrice: 2400, costPrice: 1120, stock: 32, unit: "1 Unit", weightGrams: 460,
    rating: 4.9, reviewsCount: 145, badge: "Trending", isFeatured: false, isTrending: true, isBestSeller: false, isNew: true, origin: "Certified Safe Battery",
    image: "https://images.unsplash.com/photo-1609592426815-56b9c97b2d5a?auto=format&fit=crop&w=800&q=80",
    secondaryImage: "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=800&q=80",
    description: "২২.৫ ওয়াট সুপার ফাস্ট চার্জিং, ডিজিটাল এলইডি ডিসপ্লে এবং একসাথে ৩টি ডিভাইস চার্জ করার পোর্ট।",
    specifications: { capacity: "20,000mAh Lithium Polymer", output: "22.5W Max Quick Charge 3.0", protection: "ওভারহিট ও শর্ট সার্কিট প্রটেকশন", warranty: "১ বছরের ওয়ারেন্টি" },
  },
  {
    id: "bb-men-1", sku: "BB-MEN-001", slug: "premium-soft-cotton-embroidered-panjabi",
    name: "Premium Soft Cotton Semi-Long Embroidered Panjabi",
    bengaliName: "এক্সক্লুসিভ সুতি সেমি-লং কারচুপি পাঞ্জাবি",
    categoryName: "Men's Fashion", brandName: "Aarong",
    price: 1750, originalPrice: 2450, costPrice: 1150, stock: 40, unit: "1 Piece (Sizes: M, L, XL, XXL)", weightGrams: 350,
    rating: 5.0, reviewsCount: 220, badge: "Festive Pick", isFeatured: true, isTrending: true, isBestSeller: true, isNew: true, origin: "Dhaka Handloom Craft",
    image: "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=800&q=80",
    secondaryImage: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=800&q=80",
    description: "১০০% প্রিমিয়াম সুতি কাপড়ে তৈরি অত্যন্ত আরামদায়ক সেমি-লং পাঞ্জাবি, নিখুঁত কারচুপি এমব্রয়ডারি সহ।",
    specifications: { fabric: "১০০% কম্বড ব্রিদেবল কটন", fitting: "স্লিম-রেগুলার স্মার্ট ফিট", care: "হ্যান্ড ওয়াশ বা নরমাল ওয়াশ", sizes: "M (40), L (42), XL (44), XXL (46)" },
  },
  {
    id: "bb-men-2", sku: "BB-MEN-002", slug: "classic-pique-cotton-polo-shirt",
    name: "Classic Pique Cotton Polo Shirt for Men",
    bengaliName: "১০০% কটন ক্লাসিক ক্যাজুয়াল পোলো টি-শার্ট",
    categoryName: "Men's Fashion", brandName: "Aarong",
    price: 550, originalPrice: 850, costPrice: 330, stock: 75, unit: "1 Piece", weightGrams: 240,
    rating: 4.7, reviewsCount: 164, badge: "Hot Deal", isFeatured: false, isTrending: false, isBestSeller: true, isNew: false, origin: "Export Quality BD",
    image: "https://images.unsplash.com/photo-1581655353564-df123a1eb820?auto=format&fit=crop&w=800&q=80",
    secondaryImage: "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=800&q=80",
    description: "উচ্চমানের ২২০+ জিএসএম পিকে কটন ফেব্রিক ও কালার গ্যারান্টি।",
    specifications: { fabric: "220 GSM 100% Pique Cotton", colors: "রয়াল ব্লু, ব্ল্যাক, নেভি, মেরুন", sizes: "M, L, XL" },
  },
  {
    id: "bb-men-3", sku: "BB-MEN-003", slug: "handcrafted-genuine-leather-bifold-wallet",
    name: "Handcrafted 100% Genuine Leather Bifold Wallet",
    bengaliName: "খাঁটি চামড়ার জেনুইন লেদার ওয়ালেট (মানিব্যাগ)",
    categoryName: "Men's Fashion", brandName: "Apex",
    price: 790, originalPrice: 1200, costPrice: 480, stock: 50, unit: "1 Piece with Gift Box", weightGrams: 190,
    rating: 4.9, reviewsCount: 95, badge: "Pure Leather", isFeatured: false, isTrending: true, isBestSeller: false, isNew: false, origin: "Hazaribagh Top-Grain Leather",
    image: "https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=800&q=80",
    secondaryImage: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=800&q=80",
    description: "আসল কাউহাইড টপ-গ্রেইন লেদার দিয়ে নিপুণ হাতে তৈরি ৬ কার্ড স্লটের ওয়ালেট।",
    specifications: { material: "১০০% জেনুইন অয়েল পুল-আপ লেদার", slots: "৬টি কার্ড ও কয়েন পকেট", packaging: "আকর্ষণীয় গিফট বক্স" },
  },
  {
    id: "bb-wom-1", sku: "BB-WOM-001", slug: "traditional-handloom-cotton-tant-saree",
    name: "Traditional Handloom Pure Cotton Tant Saree",
    bengaliName: "টাঙ্গাইলের ঐতিহ্যবাহী পিওর কটন তাঁত শাড়ি",
    categoryName: "Women's Fashion", brandName: "Aarong",
    price: 1350, originalPrice: 1950, costPrice: 890, stock: 35, unit: "1 Saree with Blouse Piece", weightGrams: 480,
    rating: 4.9, reviewsCount: 178, badge: "Traditional", isFeatured: true, isTrending: true, isBestSeller: true, isNew: false, origin: "Tangail Weaver Craft",
    image: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80",
    secondaryImage: "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80",
    description: "নরম সুতায় বোনা টাঙ্গাইলের তাঁতের শাড়ি ম্যাচিং ব্লাউজ পিস সহ।",
    specifications: { fabric: "১০০% প্রিমিয়াম সুতি তাঁত", length: "১৪ হাত (ব্লাউজ পিস সহ)", wash: "নরমাল হ্যান্ড ওয়াশ" },
  },
  {
    id: "bb-wom-2", sku: "BB-WOM-002", slug: "designer-georgette-embroidered-3piece",
    name: "Designer Georgette Embroidered 3-Piece Salwar Suit",
    bengaliName: "ডিজাইনার জর্জেট কাজ করা আকর্ষণীয় থ্রি-পিস",
    categoryName: "Women's Fashion", brandName: "Aarong",
    price: 2250, originalPrice: 3100, costPrice: 1520, stock: 25, unit: "1 Set (Kameez, Salwar, Dupatta)", weightGrams: 620,
    rating: 4.8, reviewsCount: 142, badge: "Party Wear", isFeatured: true, isTrending: true, isBestSeller: true, isNew: true, origin: "Exclusive Boutique Design",
    image: "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=800&q=80",
    secondaryImage: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=80",
    description: "ভারী সুতা ও জরির কারুকাজ করা ফক্স জর্জেট কামিজ, বাটার সিল্ক ইনার ও শিফন ওড়না।",
    specifications: { fabric: "প্রিমিয়াম সফট জর্জেট", dupatta: "৫ হাত আকর্ষণীয় ওড়না" },
  },
  {
    id: "bb-wom-3", sku: "BB-WOM-003", slug: "ladies-crossbody-shoulder-bag",
    name: "Premium Structured Ladies Crossbody Shoulder Bag",
    bengaliName: "ফ্যাশনেবল লেডিস ক্রস বডি শোল্ডার হ্যান্ডব্যাগ",
    categoryName: "Women's Fashion", brandName: "Bata",
    price: 1150, originalPrice: 1650, costPrice: 720, stock: 40, unit: "1 Bag", weightGrams: 520,
    rating: 4.7, reviewsCount: 88, badge: "Trending", isFeatured: false, isTrending: false, isBestSeller: false, isNew: true, origin: "Imported Fashion",
    image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=80",
    secondaryImage: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80",
    description: "মজবুত পিইউ লেদার মেটেরিয়াল, গোল্ডেন মেটাল জিপার ও মাল্টিপল চেম্বার।",
    specifications: { material: "High Grade Waterproof PU Leather", chambers: "৩টি প্রধান চেম্বার" },
  },
  {
    id: "bb-groc-1", sku: "BB-GRC-001", slug: "sundarban-wild-khalisha-honey",
    name: "Pure Sundarban Wild Khalisha Flower Raw Honey",
    bengaliName: "সুন্দরবনের শতভাগ প্রাকৃতিক খলিশা ফুলের মধু",
    categoryName: "Grocery & Organic", brandName: "Square",
    price: 950, originalPrice: 1200, costPrice: 640, stock: 65, unit: "500 gm Jar", weightGrams: 720,
    rating: 5.0, reviewsCount: 260, badge: "100% Pure", isFeatured: true, isTrending: true, isBestSeller: true, isNew: false, origin: "Sundarban Deep Forest (Certified)",
    image: "https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=800&q=80",
    secondaryImage: "https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?auto=format&fit=crop&w=800&q=80",
    description: "সুন্দরবনের গহীন অরণ্য থেকে মৌয়ালদের সংগৃহীত ল্যাব-টেস্টেড প্রাকৃতিক খলিশা ফুলের মধু।",
    specifications: { purity: "১০০% কাঁচা প্রাকৃতিক", packaging: "ফুড গ্রেড গ্লাস জার" },
  },
  {
    id: "bb-groc-2", sku: "BB-GRC-002", slug: "wood-pressed-pure-mustard-oil",
    name: "Traditional Wood-Pressed Pure Mustard Oil (Cold-Pressed)",
    bengaliName: "কাঠের ঘানি ভাঙা খাঁটি সরিষার তেল (ঝাঁঝালো)",
    categoryName: "Grocery & Organic", brandName: "Square",
    price: 380, originalPrice: 450, costPrice: 260, stock: 90, unit: "1 Litre Bottle", weightGrams: 1050,
    rating: 4.9, reviewsCount: 195, badge: "Cold-Pressed", isFeatured: false, isTrending: true, isBestSeller: true, isNew: false, origin: "Pabna Local Farm",
    image: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=800&q=80",
    secondaryImage: "https://images.unsplash.com/photo-1620706857370-e1a9770e8bb1?auto=format&fit=crop&w=800&q=80",
    description: "দেশি লাল ও হলুদ সরিষা থেকে কাঠের ঘানিতে প্রস্তুতকৃত কোল্ড-প্রেসড সরিষার তেল।",
    specifications: { extraction: "সনাতন কাঠের ঘানি", cholesterol: "জিরো কোলেস্টেরল" },
  },
  {
    id: "bb-groc-3", sku: "BB-GRC-003", slug: "jashore-artisanal-nolen-patali-gur",
    name: "Pure Jashore Artisanal Nolen Patali Gur (Winter Special)",
    bengaliName: "যশোরের ঐতিহ্যবাহী খাঁটি নলেন পাটালি গুড়",
    categoryName: "Grocery & Organic", brandName: null,
    price: 480, originalPrice: 550, costPrice: 320, stock: 50, unit: "1 kg", weightGrams: 1050,
    rating: 5.0, reviewsCount: 154, badge: "Winter Premium", isFeatured: false, isTrending: true, isBestSeller: true, isNew: false, origin: "Monirampur, Jashore",
    image: "https://images.unsplash.com/photo-1601493700631-2b16ec4b4716?auto=format&fit=crop&w=800&q=80",
    secondaryImage: "https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=800&q=80",
    description: "যশোরের ভোরের কাঁচা খেজুর রস থেকে মাটির চুলায় তৈরি শতভাগ খাঁটি নলেন পাটালি গুড়।",
    specifications: { purity: "১০০% চিনি ও হাইড্রোজ মুক্ত", aroma: "প্রাকৃতিক নলেন সুবাস" },
  },
  {
    id: "bb-kit-1", sku: "BB-KIT-001", slug: "750w-3in1-stainless-steel-blender",
    name: "750W Heavy-Duty 3-in-1 Stainless Steel Blender & Grinder",
    bengaliName: "৭৫০ ওয়াট হেভি ডিউটি মিক্সার ব্লেন্ডার ও মসলা গ্রাইন্ডার",
    categoryName: "Home & Kitchen", brandName: "Walton",
    price: 2850, originalPrice: 3600, costPrice: 2050, stock: 28, unit: "1 Set (3 SS Jars)", weightGrams: 2800,
    rating: 4.8, reviewsCount: 118, badge: "1 Yr Warranty", isFeatured: true, isTrending: true, isBestSeller: true, isNew: false, origin: "Copper Motor Heavy Duty",
    image: "https://images.unsplash.com/photo-1570222094114-d054a817e56b?auto=format&fit=crop&w=800&q=80",
    secondaryImage: "https://images.unsplash.com/photo-1585515320310-259814833e62?auto=format&fit=crop&w=800&q=80",
    description: "১০০% কপার শক্তিশালী ৭৫০ ওয়াট মোটর এবং ৩টি মজবুত স্টেইনলেস স্টিল জার।",
    specifications: { motor: "750W 100% Copper Armature", warranty: "১ বছরের ফ্রি মোটর সার্ভিসিং" },
  },
  {
    id: "bb-kit-2", sku: "BB-KIT-002", slug: "7pc-marble-granite-cookware-set",
    name: "7-Piece Marble Granite Non-Stick Induction Cookware Set",
    bengaliName: "৭ পিস মার্বেল কোটিং নন-স্টিক রান্নার হাড়ি সেট",
    categoryName: "Home & Kitchen", brandName: "Walton",
    price: 3450, originalPrice: 4600, costPrice: 2450, stock: 22, unit: "7 Pieces Set with Glass Lids", weightGrams: 3500,
    rating: 4.9, reviewsCount: 135, badge: "Bestseller", isFeatured: true, isTrending: true, isBestSeller: true, isNew: true, origin: "Eco Granite Safe",
    image: "https://images.unsplash.com/photo-1584990347449-3738010839e9?auto=format&fit=crop&w=800&q=80",
    secondaryImage: "https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=800&q=80",
    description: "কম তেলে স্বাস্থ্যকর রান্নার জন্য ৫ লেয়ারের গ্রানাইট নন-স্টিক কোটিং হাড়ি সেট।",
    specifications: { coating: "PFOA Free Eco Granite", compatibility: "গ্যাস ও ইন্ডাকশন উভয়ই" },
  },
  {
    id: "bb-kit-3", sku: "BB-KIT-003", slug: "1-8l-fast-boil-electric-kettle",
    name: "1.8L Fast-Boil Stainless Steel Electric Kettle",
    bengaliName: "১.৮ লিটার অটোমেটিক কাট-অফ ইলেকট্রিক কেটলি",
    categoryName: "Home & Kitchen", brandName: "Walton",
    price: 850, originalPrice: 1150, costPrice: 560, stock: 60, unit: "1 Unit", weightGrams: 850,
    rating: 4.7, reviewsCount: 167, badge: "Essential", isFeatured: false, isTrending: false, isBestSeller: true, isNew: false, origin: "Food Grade SS304",
    image: "https://images.unsplash.com/photo-1594213114663-ddf4f24cf707?auto=format&fit=crop&w=800&q=80",
    secondaryImage: "https://images.unsplash.com/photo-1517256064527-09c73fc73e38?auto=format&fit=crop&w=800&q=80",
    description: "মাত্র ৩ মিনিটে পানি ফুটানোর ১৫০০ ওয়াট ইলেকট্রিক কেটলি ও অটো কাট-অফ সুরক্ষা।",
    specifications: { capacity: "1.8 Litres Food Grade SS", power: "1500W Fast Boiling" },
  },
  {
    id: "bb-beau-1", sku: "BB-BEA-001", slug: "pure-cold-pressed-virgin-coconut-oil",
    name: "Pure Cold-Pressed Virgin Coconut Hair & Skin Oil",
    bengaliName: "১০০% খাঁটি কোল্ড-প্রেসড এক্সট্রা ভার্জিন নারিকেল তেল",
    categoryName: "Health & Beauty", brandName: "Unilever",
    price: 450, originalPrice: 600, costPrice: 280, stock: 45, unit: "250 ml Glass Bottle", weightGrams: 420,
    rating: 4.9, reviewsCount: 112, badge: "100% Organic", isFeatured: false, isTrending: true, isBestSeller: false, isNew: false, origin: "Southern Coast Coconut",
    image: "https://images.unsplash.com/photo-1608248597359-2d1f95304192?auto=format&fit=crop&w=800&q=80",
    secondaryImage: "https://images.unsplash.com/photo-1526947425960-945c6e72858f?auto=format&fit=crop&w=800&q=80",
    description: "তাজা নারকেলের দুধ থেকে তাপ ছাড়া তৈরি এক্সট্রা ভার্জিন কোকোনাট অয়েল।",
    specifications: { type: "Extra Virgin Cold Pressed", additives: "জিরো প্যারাবেন" },
  },
  {
    id: "bb-beau-2", sku: "BB-BEA-002", slug: "herbal-99-pure-aloe-vera-gel",
    name: "Herbal 99% Pure Organic Aloe Vera Soothing Gel",
    bengaliName: "প্রাকৃতিক ৯৯% অর্গানিক অ্যালোভেরা সুদিং ময়েশ্চারাইজার",
    categoryName: "Health & Beauty", brandName: "Unilever",
    price: 390, originalPrice: 550, costPrice: 240, stock: 55, unit: "300 ml Tub", weightGrams: 350,
    rating: 4.8, reviewsCount: 89, badge: "Best Seller", isFeatured: false, isTrending: false, isBestSeller: true, isNew: false, origin: "Organic Herbal Care",
    image: "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=800&q=80",
    secondaryImage: "https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?auto=format&fit=crop&w=800&q=80",
    description: "ত্বক হাইড্রেটেড ও কোমল রাখতে প্রাকৃতিক ৯৯% খাঁটি অ্যালোভেরা জেল।",
    specifications: { formula: "99% Pure Aloe Extract", paraben: "অ্যালকোহল ও প্যারাবেন মুক্ত" },
  },
  {
    id: "bb-kid-1", sku: "BB-KID-001", slug: "organic-soft-cotton-baby-rompers-3pack",
    name: "100% Organic Soft Cotton Baby Rompers (3-Pack)",
    bengaliName: "নবজাতকের নরম সুতি আরামদায়ক রম্পার (৩ পিসের কম্বো)",
    categoryName: "Baby & Kids", brandName: "Aarong",
    price: 690, originalPrice: 990, costPrice: 430, stock: 45, unit: "3 Pcs Set (0-12 Months)", weightGrams: 260,
    rating: 4.9, reviewsCount: 140, badge: "Ultra Soft", isFeatured: false, isTrending: true, isBestSeller: true, isNew: true, origin: "Baby-Safe Cotton Fabric",
    image: "https://images.unsplash.com/photo-1522771930-78848d9293e8?auto=format&fit=crop&w=800&q=80",
    secondaryImage: "https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=800&q=80",
    description: "বাচ্চাদের নরম ত্বকের সুরক্ষায় শতভাগ খাঁটি ব্রিদেবল কটন রম্পার কম্বো।",
    specifications: { fabric: "100% Combed Cotton", ageGroup: "০-১২ মাস" },
  },
  {
    id: "bb-kid-2", sku: "BB-KID-002", slug: "high-speed-4wd-rc-stunt-car",
    name: "High-Speed 4WD Rechargeable Remote Control Stunt Car",
    bengaliName: "রিচার্জেবল হাই-স্পিড ৪ডব্লিউডি রিমোট কন্ট্রোল স্টান্ট কার",
    categoryName: "Baby & Kids", brandName: null,
    price: 1250, originalPrice: 1800, costPrice: 810, stock: 30, unit: "1 Unit with USB & Controller", weightGrams: 680,
    rating: 4.8, reviewsCount: 96, badge: "Kids Favorite", isFeatured: false, isTrending: true, isBestSeller: false, isNew: true, origin: "Impact Resistant ABS",
    image: "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=800&q=80",
    secondaryImage: "https://images.unsplash.com/photo-1581235720704-06d3acfcb36f?auto=format&fit=crop&w=800&q=80",
    description: "৩৬০ ডিগ্রি ঘূর্ণন ও শক-প্রুফ চাকা সহ ইউএসবি রিচার্জেবল রিমোট কন্ট্রোল কার।",
    specifications: { controlRange: "৫০ মিটার পর্যন্ত", battery: "৩.৭ ভোল্ট লিথিয়াম আয়ন" },
  },
];

async function main() {
  console.log("🚀 Seeding Bikri Bazar MySQL Enterprise Database...");

  // 1. Permissions
  const permMap = {};
  for (const p of PERMISSIONS) {
    const record = await prisma.permission.upsert({
      where: { key: p.key },
      update: { module: p.module, action: p.action, description: p.description },
      create: p,
    });
    permMap[p.key] = record.id;
  }

  // 2. Roles & RolePermissions
  const roleMap = {};
  for (const r of ROLES_CONFIG) {
    const role = await prisma.role.upsert({
      where: { name: r.name },
      update: { nameBn: r.nameBn, badge: r.badge, badgeColor: r.badgeColor, description: r.description, isSystem: true },
      create: { name: r.name, nameBn: r.nameBn, badge: r.badge, badgeColor: r.badgeColor, description: r.description, isSystem: true },
    });
    roleMap[r.name] = role.id;

    for (const pKey of r.perms) {
      const pId = permMap[pKey];
      if (!pId) continue;
      await prisma.rolePermission.upsert({
        where: { roleId_permissionId: { roleId: role.id, permissionId: pId } },
        update: {},
        create: { roleId: role.id, permissionId: pId },
      });
    }
  }

  // 3. Default Super Admin & Demo Customer
  const adminEmail = process.env.ADMIN_DEFAULT_EMAIL || "admin@bikribazar.com";
  const adminPass = process.env.ADMIN_DEFAULT_PASSWORD || "Admin@12345";
  const adminHash = await bcrypt.hash(adminPass, 10);

  const superAdmin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: { roleId: roleMap["Super Admin"], userType: "ADMIN" },
    create: {
      name: "Owner Super Admin",
      nameBn: "সুপার অ্যাডমিন",
      email: adminEmail,
      phone: "01700-000001",
      passwordHash: adminHash,
      userType: "ADMIN",
      roleId: roleMap["Super Admin"],
      isEmailVerified: true,
    },
  });

  const custHash = await bcrypt.hash("Customer@123", 10);
  const demoCustomer = await prisma.user.upsert({
    where: { email: "tanjim.ahmed@example.com" },
    update: {},
    create: {
      name: "Tanjim Ahmed",
      nameBn: "তানজিম আহমেদ",
      email: "tanjim.ahmed@example.com",
      phone: "01712-345678",
      passwordHash: custHash,
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
      userType: "CUSTOMER",
      customerGroup: "VIP",
      loyaltyPoints: 320,
      storeCredit: 150,
      isEmailVerified: true,
    },
  });

  const existingAddrCount = await prisma.address.count({ where: { userId: demoCustomer.id } });
  if (existingAddrCount === 0) {
    await prisma.address.create({
      data: {
        userId: demoCustomer.id,
        label: "Home",
        recipientName: "Tanjim Ahmed",
        phone: "01712-345678",
        division: "Dhaka (ঢাকা)",
        district: "Dhaka (ঢাকা - City)",
        streetAddress: "বাড়ি ৪২, রোড ৭, সেক্টর ৩, উত্তরা, ঢাকা",
        isDefault: true,
      },
    });
  }

  // 4. Site Settings
  await prisma.siteSettings.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      siteName: "BIKRI BAZAR",
      siteNameBn: "বিক্রি বাজার",
      tagline: "Online Shopping Bangladesh",
      taglineBn: "বিক্রি বাজার • অনলাইন শপ",
      brandPrimaryColor: "#0C0D10",
      brandAccentColor: "#B58D3D",
      autoSyncLogoColors: true,
      hotline: "09612-000777",
      email: "support@bikribazar.com",
      whatsappNumber: "+8801712000777",
      address: "ধানমন্ডি ২৭, ঢাকা - ১২০৯, বাংলাদেশ",
      addressEn: "House 42, Road 27, Dhanmondi, Dhaka - 1209, Bangladesh",
      defaultCurrency: "BDT",
      usdRate: 120,
      timezone: "Asia/Dhaka",
      taxPercent: 0,
      orderIdPrefix: "BB-",
      couponCode: "BIKRI10",
      couponDiscount: 10,
      freeDeliveryThreshold: 1500,
      invoiceFooterNote: "Thank you for shopping with Bikri Bazar. Open-box check supported.",
      socialLinksJson: JSON.stringify({ facebook: "https://facebook.com", instagram: "https://instagram.com", youtube: "https://youtube.com", whatsapp: "+8801712000777" }),
      marketingTagsJson: JSON.stringify({ facebookPixelId: "", googleAnalyticsId: "", googleTagManagerId: "" }),
      securityConfigJson: JSON.stringify({ enableRecaptcha: false, recaptchaSiteKey: "", enableGoogleLogin: false, maxLoginAttempts: 5 }),
      promoPopupJson: JSON.stringify({ enabled: false, titleBn: "প্রথম অর্ডারে ১০% ছাড়!", titleEn: "Get 10% Off Your First Order", couponCode: "BIKRI10" }),
    },
  });

  // 5. Categories & Brands
  const categoryMap = {};
  for (const cat of CATEGORIES_SEED) {
    const rec = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, nameBn: cat.nameBn, icon: cat.icon, color: cat.color, countLabel: cat.countLabel, sortOrder: cat.sortOrder },
      create: cat,
    });
    categoryMap[cat.name] = rec.id;
  }

  const brandMap = {};
  for (const b of BRANDS_SEED) {
    const rec = await prisma.brand.upsert({
      where: { slug: b.slug },
      update: { name: b.name, logo: b.logo, categoryTag: b.categoryTag, sortOrder: b.sortOrder },
      create: b,
    });
    brandMap[b.name] = rec.id;
  }

  // 6. Default Warehouse & Supplier
  const mainWarehouse = await prisma.warehouse.upsert({
    where: { code: "DHK-MAIN" },
    update: {},
    create: {
      name: "Dhaka Central Flagship Warehouse",
      code: "DHK-MAIN",
      location: "Tejgaon Industrial Area, Dhaka 1208",
      managerName: "Kamrul Hasan",
      phone: "01711-000888",
      isDefault: true,
    },
  });

  const existingSupplier = await prisma.supplier.findFirst({ where: { name: "Dhaka Direct Makers & Imports Ltd." } });
  if (!existingSupplier) {
    await prisma.supplier.create({
      data: {
        name: "Dhaka Direct Makers & Imports Ltd.",
        contactPerson: "Mahbub Alam",
        phone: "01811-222333",
        email: "supply@dhakadirect.com",
        address: "Motijheel C/A, Dhaka",
      },
    });
  }

  // 7. Products & Variants & Warehouse Stock
  for (const prod of PRODUCTS_SEED) {
    const pRecord = await prisma.product.upsert({
      where: { id: prod.id },
      update: {
        categoryId: categoryMap[prod.categoryName] || null,
        brandId: prod.brandName ? brandMap[prod.brandName] || null : null,
      },
      create: {
        id: prod.id,
        sku: prod.sku,
        slug: prod.slug,
        name: prod.name,
        bengaliName: prod.bengaliName,
        categoryId: categoryMap[prod.categoryName] || null,
        categoryName: prod.categoryName,
        brandId: prod.brandName ? brandMap[prod.brandName] || null : null,
        price: prod.price,
        originalPrice: prod.originalPrice,
        costPrice: prod.costPrice,
        stock: prod.stock,
        unit: prod.unit,
        weightGrams: prod.weightGrams,
        badge: prod.badge,
        origin: prod.origin,
        image: prod.image,
        secondaryImage: prod.secondaryImage,
        galleryJson: JSON.stringify([prod.image, prod.secondaryImage].filter(Boolean)),
        description: prod.description,
        specificationsJson: JSON.stringify(prod.specifications || {}),
        rating: prod.rating,
        reviewsCount: prod.reviewsCount,
        status: "PUBLISHED",
        isFeatured: prod.isFeatured,
        isTrending: prod.isTrending,
        isBestSeller: prod.isBestSeller,
        isNew: prod.isNew,
        inStock: prod.stock > 0,
      },
    });

    await prisma.warehouseStock.upsert({
      where: { warehouseId_productId: { warehouseId: mainWarehouse.id, productId: pRecord.id } },
      update: {},
      create: { warehouseId: mainWarehouse.id, productId: pRecord.id, quantity: prod.stock },
    });
  }

  // 8. Hero Banners & Homepage Sections
  if ((await prisma.heroBanner.count()) === 0) {
    await prisma.heroBanner.createMany({
      data: [
        {
          badgeBn: "মেগা গ্যাজেট ধামাকা", badgeEn: "Mega Gadget Deals",
          titleBn: "স্মার্ট লাইফস্টাইল ও লেটেস্ট গ্যাজেট কালেকশন", titleEn: "Smart Lifestyle & Latest Gadgets Collection",
          subtitleBn: "স্মার্টওয়াচ, ট্রু-ওয়্যারলেস ইয়ারবাডস ও ফাস্ট চার্জিং পাওয়ার ব্যাংকে আকর্ষণীয় ছাড়!",
          subtitleEn: "Exciting discounts on smartwatches, TWS earbuds, and fast-charging power banks!",
          tagBn: "আপ টু ৪০% ডিসকাউন্ট", tagEn: "Up to 40% OFF",
          ctaBn: "গ্যাজেট কালেকশন দেখুন", ctaEn: "Shop Gadgets",
          category: "Electronics & Gadgets",
          image: "https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=1000&q=80",
          sortOrder: 1,
        },
        {
          badgeBn: "ট্রেন্ডি ফ্যাশন ফেস্ট", badgeEn: "Trendy Fashion Fest",
          titleBn: "উৎসবের প্রিমিয়াম পাঞ্জাবি, শাড়ি ও এক্সক্লুসিভ কালেকশন", titleEn: "Festive Premium Panjabi, Sarees & Exclusive Apparel",
          subtitleBn: "১০০% প্রিমিয়াম সুতি হ্যান্ডলুম ও আকর্ষণীয় ট্রেন্ডি পোশাকে সাজুন নিজের মতো!",
          subtitleEn: "Dress in comfort with 100% premium handloom cotton and vibrant designer wear!",
          tagBn: "নতুন কালেকশন ইন-স্টক", tagEn: "New Arrivals In-Stock",
          ctaBn: "ফ্যাশন ডিলস দেখুন", ctaEn: "Shop Fashion",
          category: "Men's Fashion",
          image: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1000&q=80",
          sortOrder: 2,
        },
        {
          badgeBn: "খাঁটি ও স্বাস্থ্যকর সমাধান", badgeEn: "Pure & Organic Living",
          titleBn: "সুন্দরবনের খাঁটি মধু, ঘানি ভাঙা তেল ও কিচেন সামগ্রী", titleEn: "Pure Sundarban Honey, Mustard Oil & Kitchenware",
          subtitleBn: "পরিবারের সুস্বাস্থ্য নিশ্চিত করতে সম্পূর্ণ নির্ভেজাল ও অর্গানিক পণ্য এক ঠিকানায়।",
          subtitleEn: "Ensure your family's health with 100% unadulterated organic groceries & appliances.",
          tagBn: "সরাসরি মাঠ থেকে সংগৃহীত", tagEn: "Harvested Direct from Source",
          ctaBn: "মুদি ও কিচেন বাজার", ctaEn: "Shop Groceries",
          category: "Grocery & Organic",
          image: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1000&q=80",
          sortOrder: 3,
        },
      ],
    });
  }

  const sections = [
    { sectionKey: "hero", titleEn: "Hero Showcase", titleBn: "হিরো ব্যানার", sortOrder: 1 },
    { sectionKey: "marquee", titleEn: "Editorial Marquee", titleBn: "ঘোষণা ব্যানার", sortOrder: 2 },
    { sectionKey: "flash_sale", titleEn: "Limited Flash Collection", titleBn: "আজকের ফ্ল্যাশ সেল", sortOrder: 3 },
    { sectionKey: "top_brands", titleEn: "Top Partner Brands", titleBn: "সেরা ব্র্যান্ড", sortOrder: 4 },
    { sectionKey: "catalog", titleEn: "Curated Product Catalog", titleBn: "সব ক্যাটাগরির পণ্য", sortOrder: 5 },
    { sectionKey: "brand_story", titleEn: "Brand Story & Craft", titleBn: "আমাদের গল্প", sortOrder: 6 },
    { sectionKey: "why_us", titleEn: "Trust Pillars", titleBn: "কেন বিক্রি বাজার", sortOrder: 7 },
    { sectionKey: "recently_viewed", titleEn: "Recently Viewed", titleBn: "সম্প্রতি দেখা পণ্য", sortOrder: 8 },
    { sectionKey: "reviews", titleEn: "Client Reviews", titleBn: "ক্রেতাদের মতামত", sortOrder: 9 },
    { sectionKey: "newsletter", titleEn: "Newsletter Privilege", titleBn: "নিউজলেটার", sortOrder: 10 },
    { sectionKey: "faq", titleEn: "FAQ Assistance", titleBn: "সচরাচর প্রশ্নোত্তর", sortOrder: 11 },
  ];
  for (const s of sections) {
    await prisma.homepageSection.upsert({
      where: { sectionKey: s.sectionKey },
      update: {},
      create: s,
    });
  }

  // 9. Payment Gateways, Shipping Methods, Couriers
  const gateways = [
    { code: "COD", name: "Cash on Delivery (COD)", nameBn: "ক্যাশ অন ডেলিভারি (পণ্য হাতে পেয়ে মূল্য পরিশোধ)", description: "Inspect your items first and pay cash directly to the delivery hero.", descriptionBn: "ডেলিভারি ম্যানের সামনে পার্সেল খুলে চেক করে নিশ্চিন্তে ক্যাশ টাকা দিন।", badgeEn: "100% Risk Free", badgeBn: "১০০% বিশ্বস্ত ও নিরাপদ", sortOrder: 1 },
    { code: "BKASH", name: "bKash Online Payment", nameBn: "বিকাশ পেমেন্ট", description: "Fast digital payment via bKash merchant wallet.", descriptionBn: "বিকাশ ওয়ালেট থেকে সরাসরি নিরাপদ পেমেন্ট করুন।", badgeEn: "Instant", badgeBn: "দ্রুত পেমেন্ট", sortOrder: 2 },
    { code: "NAGAD", name: "Nagad Digital Payment", nameBn: "নগদ পেমেন্ট", description: "Digital wallet payment via Nagad.", descriptionBn: "নগদ অ্যাপ ব্যবহার করে সহজ ও সাশ্রয়ী পেমেন্ট।", badgeEn: "Fast & Secure", badgeBn: "নিরাপদ", sortOrder: 3 },
    { code: "ROCKET", name: "Rocket (DBBL)", nameBn: "রকেট (ডাচ-বাংলা)", description: "Dutch-Bangla Bank Rocket mobile banking gateway.", descriptionBn: "রকেট মোবাইল ব্যাংকিং ওয়ালেট।", badgeEn: "Bank Secured", badgeBn: "ব্যাংক সিকিউরড", sortOrder: 4 },
    { code: "BANK_TRANSFER", name: "Bank Transfer / BEFTN", nameBn: "ব্যাংক ট্রান্সফার", description: "Direct corporate bank deposit with receipt verification.", descriptionBn: "ব্যাংক অ্যাকাউন্ট ট্রান্সফার (রশিদ যাচাই সাপেক্ষে)।", badgeEn: "Corporate", badgeBn: "ব্যাংক", sortOrder: 5 },
    { code: "SSLCOMMERZ", name: "Visa / Mastercard / Amex", nameBn: "ডেবিট / ক্রেডিট কার্ড", description: "Bangladeshi & International debit/credit cards.", descriptionBn: "যেকোনো ভিসা, মাস্টারকার্ড ও অ্যামেক্স কার্ড।", badgeEn: "3D Secure", badgeBn: "কার্ড সাপোর্টেড", sortOrder: 6 },
    { code: "STRIPE", name: "Stripe International Cards", nameBn: "স্ট্রাইপ কার্ড পেমেন্ট", description: "International USD card payments via Stripe.", descriptionBn: "আন্তর্জাতিক কার্ড পেমেন্ট।", badgeEn: "Global", badgeBn: "গ্লোবাল", isEnabled: false, sortOrder: 7 },
    { code: "PAYPAL", name: "PayPal Checkout", nameBn: "পেপ্যাল", description: "International wallet payments via PayPal.", descriptionBn: "আন্তর্জাতিক পেপ্যাল পেমেন্ট।", badgeEn: "Global", badgeBn: "গ্লোবাল", isEnabled: false, sortOrder: 8 },
  ];
  for (const g of gateways) {
    await prisma.paymentGatewayConfig.upsert({ where: { code: g.code }, update: {}, create: g });
  }

  const shippingMethods = [
    { code: "INSIDE_DHAKA", name: "Inside Dhaka City Express", nameBn: "ঢাকা সিটির ভেতরে", type: "INSIDE_DHAKA", baseFee: 60, estimatedDays: "24-48 Hours", sortOrder: 1 },
    { code: "DHAKA_SUBURB", name: "Dhaka Suburbs (Savar/Gazipur)", nameBn: "ঢাকা উপশহর", type: "SUBURB", baseFee: 100, estimatedDays: "2 Days", sortOrder: 2 },
    { code: "OUTSIDE_DHAKA", name: "Nationwide (All 64 Districts)", nameBn: "ঢাকা সিটির বাইরে (৬৪ জেলা)", type: "OUTSIDE_DHAKA", baseFee: 120, estimatedDays: "2-3 Days", sortOrder: 3 },
  ];
  for (const sm of shippingMethods) {
    await prisma.shippingMethod.upsert({ where: { code: sm.code }, update: {}, create: sm });
  }

  const couriers = [
    { code: "PATHAO", name: "Pathao Courier", nameBn: "পাঠাও কুরিয়ার", tagline: "Same day & 24h Express Delivery", hotline: "09610-003030" },
    { code: "STEADFAST", name: "Steadfast Courier", nameBn: "স্টেডফাস্ট কুরিয়ার", tagline: "Nationwide Doorstep Delivery", hotline: "09678-045045" },
    { code: "REDX", name: "RedX Logistics", nameBn: "রেডএক্স লজিস্টিকস", tagline: "Smart Tracking & Cash on Delivery", hotline: "09610-007339" },
  ];
  for (const c of couriers) {
    await prisma.courierPartnerConfig.upsert({ where: { code: c.code }, update: {}, create: c });
  }

  // 10. Coupons
  const coupons = [
    { code: "BIKRI10", discountType: "PERCENTAGE", discountVal: 10, minSpend: 500, description: "১০% ছাড় বিক্রি বাজারে আপনার প্রথম কেনাকাটায়" },
    { code: "BIGSALE", discountType: "PERCENTAGE", discountVal: 15, minSpend: 1500, description: "১৫% ছাড় ৳১৫০০ টাকার অধিক যেকোনো অর্ডারে" },
    { code: "FREESHIP", discountType: "FREE_SHIPPING", discountVal: 120, minSpend: 1000, description: "সারা বাংলাদেশে ফ্রি ক্যাশ অন হোম ডেলিভারি" },
  ];
  for (const cp of coupons) {
    await prisma.coupon.upsert({ where: { code: cp.code }, update: {}, create: cp });
  }

  // 11. CMS Pages, FAQs, Blog Posts
  const cmsPages = [
    { slug: "privacy-policy", titleEn: "Privacy Policy", titleBn: "গোপনীয়তা নীতি", contentEn: "Bikri Bazar protects customer data under strict 256-bit encryption and never sells personal information to third parties.", contentBn: "বিক্রি বাজার আপনার ব্যক্তিগত তথ্য সর্বোচ্চ নিরাপত্তার সাথে সংরক্ষণ করে এবং কোনো তৃতীয় পক্ষের সাথে শেয়ার করে না।" },
    { slug: "terms-conditions", titleEn: "Terms & Conditions", titleBn: "শর্তাবলী", contentEn: "All orders are covered by Bikri Bazar's 7-day replacement policy and authentic product guarantee across Bangladesh.", contentBn: "সকল অর্ডারে ৭ দিনের রিপ্লেসমেন্ট সুবিধা এবং শতভাগ আসল পণ্যের নিশ্চয়তা প্রযোজ্য।" },
  ];
  for (const pg of cmsPages) {
    await prisma.cmsPage.upsert({ where: { slug: pg.slug }, update: {}, create: pg });
  }

  if ((await prisma.faqItem.count()) === 0) {
    await prisma.faqItem.createMany({
      data: [
        { questionBn: "বিক্রি বাজার থেকে কীভাবে অর্ডার করব?", questionEn: "How do I place an order on Bikri Bazar?", answerBn: "আপনার পছন্দের পণ্য কার্টে যোগ করে চেকআউট ফর্ম পূরণ করলেই অর্ডার নিশ্চিত হবে।", answerEn: "Add items to bag, proceed to checkout, enter shipping details and confirm order.", sortOrder: 1 },
        { questionBn: "ডেলিভারি চার্জ কত এবং কত দিনে পাওয়া যাবে?", questionEn: "What are the delivery charges and timelines?", answerBn: "ঢাকা সিটির ভেতরে ৳৬০ (২৪-৪৮ ঘণ্টা) এবং ঢাকার বাইরে ৳১২০ (২-৩ কার্যদিবস)।", answerEn: "৳60 inside Dhaka (24-48h) and ৳120 nationwide (2-3 days).", sortOrder: 2 },
      ],
    });
  }

  if ((await prisma.blogPost.count()) === 0) {
    await prisma.blogPost.createMany({
      data: [
        {
          slug: "authentic-sundarban-honey-guide",
          titleEn: "How to Identify 100% Pure Sundarban Raw Honey",
          titleBn: "সুন্দরবনের শতভাগ খাঁটি মধু চেনার উপায়",
          excerptEn: "Our field team explains crystallization, moisture levels, and lab purity checks.",
          excerptBn: "সুন্দরবনের খাঁটি খলিশা মধুর বিশুদ্ধতা যাচাইয়ের সহজ ও বিজ্ঞানসম্মত উপায়।",
          contentEn: "Pure raw honey harvested sustainably retains natural enzymes and floral aroma without added sugar syrup.",
          contentBn: "খাঁটি প্রাকৃতিক মধু কোনো তাপ বা কেমিক্যাল প্রক্রিয়া ছাড়াই পুষ্টিগুণ অক্ষুণ্ণ রাখে।",
          coverImage: "https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=900&q=80",
          tags: "Organic,Health,Honey",
        },
        {
          slug: "smart-wearables-buying-guide-bd",
          titleEn: "2026 Smart Lifestyle Gadgets Buying Guide for Bangladesh",
          titleBn: "স্মার্টওয়াচ ও ইয়ারবাডস কেনার আগে যে বিষয়গুলো দেখবেন",
          excerptEn: "Battery endurance, ANC microphones, and warranty coverage matter most.",
          excerptBn: "ব্লুটুথ কলিং কোয়ালিটি, ব্যাটারি ব্যাকআপ এবং ওয়ারেন্টি সাপোর্টের গুরুত্ব।",
          contentEn: "Compare display clarity, Bluetooth 5.3 latency, and local service support before selecting your wearable.",
          contentBn: "সঠিক ডিসপ্লে, লো-লেটেন্সি অডিও এবং অফিসিয়াল সার্ভিস ওয়ারেন্টি দেখে পণ্য বাছাই করুন।",
          coverImage: "https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=900&q=80",
          tags: "Tech,Smartwatch,Gadgets",
        },
      ],
    });
  }

  // 12. Initial Orders & Normalized Items & Transactions
  if ((await prisma.order.count()) === 0) {
    const orderSeeds = [
      {
        orderNumber: "BB-2041",
        userId: demoCustomer.id,
        isGuest: false,
        customerName: "মোঃ রফিকুল ইসলাম",
        customerPhone: "01712-345678",
        division: "Dhaka (ঢাকা)",
        district: "Dhaka (ঢাকা - City)",
        address: "বাড়ি ৪২, রোড ৭, সেক্টর ৩, উত্তরা, ঢাকা",
        deliveryNotes: "বিকেলে ডেলিভারি দিন",
        subtotal: 2740,
        discountAmount: 274,
        shippingFee: 60,
        costOfGoods: 1770,
        netProfit: 696,
        total: 2526,
        couponCode: "BIKRI10",
        paymentMethod: "Cash on Delivery",
        paymentStatus: "PAID",
        status: "DELIVERED",
        courierPartner: "Pathao Courier",
        trackingNumber: "PTH-204101",
        items: [
          { productId: "bb-elec-1", productName: 'Ultra T900 Pro Max Smartwatch 2.02" HD Display', sku: "BB-ELC-001", quantity: 1, unitPrice: 1450, costPrice: 950, totalPrice: 1450 },
          { productId: "bb-elec-2", productName: "True Wireless ANC Bluetooth 5.3 Earbuds with Deep Bass", sku: "BB-ELC-002", quantity: 1, unitPrice: 1290, costPrice: 820, totalPrice: 1290 },
        ],
      },
      {
        orderNumber: "BB-2042",
        isGuest: true,
        customerName: "নুসরাত জাহান",
        customerPhone: "01819-876543",
        division: "Chittagong (চট্টগ্রাম)",
        district: "Chittagong (চট্টগ্রাম)",
        address: "ফ্ল্যাট বি-৪, জিইসি মোড়, নাসিরাবাদ, চট্টগ্রাম",
        deliveryNotes: "সাবধানে প্যাকেজিং করবেন",
        subtotal: 3600,
        discountAmount: 360,
        shippingFee: 120,
        costOfGoods: 2410,
        netProfit: 830,
        total: 3360,
        couponCode: "BIKRI10",
        paymentMethod: "bKash Online",
        paymentStatus: "PAID",
        status: "SHIPPED",
        courierPartner: "Steadfast Courier",
        trackingNumber: "STF-204202",
        items: [
          { productId: "bb-wom-1", productName: "Traditional Handloom Pure Cotton Tant Saree", sku: "BB-WOM-001", quantity: 1, unitPrice: 1350, costPrice: 890, totalPrice: 1350 },
          { productId: "bb-wom-2", productName: "Designer Georgette Embroidered 3-Piece Salwar Suit", sku: "BB-WOM-002", quantity: 1, unitPrice: 2250, costPrice: 1520, totalPrice: 2250 },
        ],
      },
      {
        orderNumber: "BB-2043",
        isGuest: true,
        customerName: "আসিফ আহমেদ",
        customerPhone: "01911-223344",
        division: "Sylhet (সিলেট)",
        district: "Sylhet (সিলেট)",
        address: "উপশহর মেইন রোড, ব্লক সি, সিলেট",
        deliveryNotes: "অর্ডার কনফার্মড হয়েছে",
        subtotal: 1710,
        discountAmount: 171,
        shippingFee: 0,
        costOfGoods: 1160,
        netProfit: 379,
        total: 1539,
        paymentMethod: "Cash on Delivery",
        paymentStatus: "UNPAID",
        status: "CONFIRMED",
        items: [
          { productId: "bb-groc-1", productName: "Pure Sundarban Wild Khalisha Flower Raw Honey", sku: "BB-GRC-001", quantity: 1, unitPrice: 950, costPrice: 640, totalPrice: 950 },
          { productId: "bb-groc-2", productName: "Traditional Wood-Pressed Pure Mustard Oil (Cold-Pressed)", sku: "BB-GRC-002", quantity: 2, unitPrice: 380, costPrice: 260, totalPrice: 760 },
        ],
      },
    ];

    for (const os of orderSeeds) {
      const { items, ...orderData } = os;
      const createdOrder = await prisma.order.create({
        data: {
          ...orderData,
          items: { create: items },
          statusHistory: {
            create: [{ fromStatus: null, toStatus: orderData.status, note: "Initial seeded order", changedById: superAdmin.id }],
          },
        },
      });

      if (orderData.paymentStatus === "PAID") {
        await prisma.paymentTransaction.create({
          data: {
            orderId: createdOrder.id,
            gatewayCode: orderData.paymentMethod.includes("bKash") ? "BKASH" : "COD",
            transactionRef: `TXN-${orderData.orderNumber}`,
            amount: orderData.total,
            status: "VERIFIED",
            verifiedById: superAdmin.id,
            verifiedAt: new Date(),
          },
        });
      }
    }
  }

  // 13. Seed Initial Verified Product Reviews
  if ((await prisma.review.count()) === 0) {
    await prisma.review.createMany({
      data: [
        {
          productId: "bb-elec-1",
          userId: demoCustomer.id,
          authorName: "তানভীর হাসান",
          authorLocation: "মিরপুর, ঢাকা",
          rating: 5,
          comment: "বিক্রি বাজার থেকে স্মার্টওয়াচ অর্ডার করেছিলাম। মাত্র ২ দিনে ডেলিভারি পেয়েছি। সাউন্ড ও বিল্ড কোয়ালিটি অসাধারণ!",
          isVerifiedPurchase: true,
          status: "APPROVED",
        },
        {
          productId: "bb-groc-1",
          authorName: "ফারহানা শারমিন",
          authorLocation: "পাঁচলাইশ, চট্টগ্রাম",
          rating: 5,
          comment: "সুন্দরবনের মধু আসল এবং নিখুঁত প্যাকেজিং ছিল। ক্যাশ অন ডেলিভারি সিস্টেম দারুণ।",
          isVerifiedPurchase: true,
          status: "APPROVED",
        },
      ],
    });
  }

  console.log("✅ Bikri Bazar MySQL seed completed successfully.");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
