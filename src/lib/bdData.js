/**
 * Bangladesh Geographic & Local eCommerce Data
 * Divisions, Districts, Couriers, Payment Gateways & Brand Partners
 */

export const bdDivisions = [
  "Dhaka (ঢাকা)",
  "Chittagong (চট্টগ্রাম)",
  "Rajshahi (রাজশাহী)",
  "Khulna (খুলনা)",
  "Barishal (বরিশাল)",
  "Sylhet (সিলেট)",
  "Rangpur (রংপুর)",
  "Mymensingh (ময়মনসিংহ)"
];

export const bdDistrictsByDivision = {
  "Dhaka (ঢাকা)": [
    "Dhaka (ঢাকা - City)",
    "Dhaka (ঢাকা - Suburbs/Savar/Keraniganj)",
    "Gazipur (গাজীপুর)",
    "Narayanganj (নারায়ণগঞ্জ)",
    "Tangail (টাঙ্গাইল)",
    "Narsingdi (নরসিংদী)",
    "Faridpur (ফরিদপুর)",
    "Gopalganj (গোপালগঞ্জ)",
    "Madaripur (মাদারীপুর)",
    "Manikganj (মানিকগঞ্জ)",
    "Munshiganj (মুন্সীগঞ্জ)",
    "Rajbari (রাজবাড়ী)",
    "Shariatpur (শরীয়তপুর)",
    "Kishoreganj (কিশোরগঞ্জ)"
  ],
  "Chittagong (চট্টগ্রাম)": [
    "Chittagong (চট্টগ্রাম)",
    "Cox's Bazar (কক্সবাজার)",
    "Cumilla (কুমিল্লা)",
    "Feni (ফেনী)",
    "Brahmanbaria (ব্রাহ্মণবাড়িয়া)",
    "Noakhali (নোয়াখালী)",
    "Chandpur (চাঁদপুর)",
    "Lakshmipur (লক্ষ্মীপুর)",
    "Rangamati (রাঙ্গামাটি)",
    "Bandarban (বান্দরবান)",
    "Khagrachhari (খাগড়াছড়ি)"
  ],
  "Rajshahi (রাজশাহী)": [
    "Rajshahi (রাজশাহী)",
    "Bogura (বগুড়া)",
    "Pabna (পাবনা)",
    "Sirajganj (সিরাজগঞ্জ)",
    "Naogaon (নওগাঁ)",
    "Natore (নাটোর)",
    "Chapai Nawabganj (চাঁপাইনবাবগঞ্জ)",
    "Joypurhat (জয়পুরহাট)"
  ],
  "Khulna (খুলনা)": [
    "Khulna (খুলনা)",
    "Jashore (যশোর)",
    "Kushtia (কুষ্টিয়া)",
    "Satkhira (সাতক্ষীরা)",
    "Bagerhat (বাগেরহাট)",
    "Jhenaidah (ঝিনাইদহ)",
    "Chuadanga (চুয়াডাঙ্গা)",
    "Magura (মাগুরা)",
    "Meherpur (মেহেরপুর)",
    "Narail (নড়াইল)"
  ],
  "Barishal (বরিশাল)": [
    "Barishal (বরিশাল)",
    "Patuakhali (পটুয়াখালী)",
    "Bhola (ভোলা)",
    "Pirojpur (পিরোজপুর)",
    "Barguna (বরগুনা)",
    "Jhalokathi (ঝালকাঠি)"
  ],
  "Sylhet (সিলেট)": [
    "Sylhet (সিলেট)",
    "Moulvibazar (মৌলভীবাজার)",
    "Habiganj (হবিগঞ্জ)",
    "Sunamganj (সুনামগঞ্জ)"
  ],
  "Rangpur (রংপুর)": [
    "Rangpur (রংপুর)",
    "Dinajpur (দিনাজপুর)",
    "Gaibandha (গাইবান্ধা)",
    "Kurigram (কুড়িগ্রাম)",
    "Lalmonirhat (লালমনিরহাট)",
    "Nilphamari (নীলফামারী)",
    "Panchagarh (পঞ্চগড়)",
    "Thakurgaon (ঠাকুরগাঁও)"
  ],
  "Mymensingh (ময়মনসিংহ)": [
    "Mymensingh (ময়মনসিংহ)",
    "Jamalpur (জামালপুর)",
    "Netrokona (নেত্রকোণা)",
    "Sherpur (শেরপুর)"
  ]
};

// All 64 Districts Flat List
export const allBdDistricts = Object.values(bdDistrictsByDivision).flat();

export const localCouriers = [
  {
    id: "pathao",
    name: "Pathao Courier",
    nameBn: "পাঠাও কুরিয়ার",
    tagline: "Same day & 24h Express Delivery",
    logoText: "PATHAO",
    color: "#E2136E",
    bgLight: "bg-red-50 text-red-600 border-red-200",
    hotline: "09610-003030",
    badge: "Fastest Express"
  },
  {
    id: "steadfast",
    name: "Steadfast Courier",
    nameBn: "স্টেডফাস্ট কুরিয়ার",
    tagline: "Nationwide Doorstep Delivery",
    logoText: "STEADFAST",
    color: "#0284C7",
    bgLight: "bg-sky-50 text-sky-600 border-sky-200",
    hotline: "09678-045045",
    badge: "Lowest Return Rate"
  },
  {
    id: "redx",
    name: "RedX Logistics",
    nameBn: "রেডএক্স লজিস্টিকস",
    tagline: "Smart Tracking & Cash on Delivery",
    logoText: "REDX",
    color: "#DC2626",
    bgLight: "bg-rose-50 text-rose-600 border-rose-200",
    hotline: "09610-007339",
    badge: "Rural Coverage"
  },
  {
    id: "paperfly",
    name: "Paperfly Express",
    nameBn: "পেপারফ্লাই এক্সপ্রেস",
    tagline: "Union Level Doorstep Delivery",
    logoText: "PAPERFLY",
    color: "#D97706",
    bgLight: "bg-amber-50 text-amber-600 border-amber-200",
    hotline: "09666-774433",
    badge: "64 Districts"
  },
  {
    id: "sundarban",
    name: "Sundarban Courier",
    nameBn: "সুন্দরবন কুরিয়ার সার্ভিস",
    tagline: "Trusted Parcel Service since 1983",
    logoText: "SUNDARBAN",
    color: "#16A34A",
    bgLight: "bg-emerald-50 text-emerald-600 border-emerald-200",
    hotline: "09612-005500",
    badge: "Traditional Network"
  }
];

export const localPaymentMethods = [
  {
    id: "cod",
    name: "Cash on Delivery (COD)",
    nameBn: "ক্যাশ অন ডেলিভারি (পণ্য হাতে পেয়ে মূল্য পরিশোধ)",
    descriptionBn: "ডেলিভারি ম্যানের সামনে পার্সেল খুলে চেক করে নিশ্চিন্তে ক্যাশ টাকা দিন।",
    descriptionEn: "Inspect your items first and pay cash directly to the delivery hero.",
    badgeBn: "১০০% বিশ্বস্ত ও নিরাপদ",
    badgeEn: "100% Risk Free",
    icon: "Truck",
    color: "from-emerald-600 to-teal-700"
  },
  {
    id: "bkash",
    name: "bKash Online Payment",
    nameBn: "বিকাশ পেমেন্ট (ইনস্ট্যান্ট ক্যাশব্যাক / ছাড়)",
    descriptionBn: "আপনার বিকাশ ওয়ালেট থেকে সরাসরি পিন ও ওটিপির মাধ্যমে নিরাপদ পেমেন্ট করুন।",
    descriptionEn: "Fast, automated & encrypted payment through official bKash gateway.",
    badgeBn: "৫% ক্যাশব্যাক অফার",
    badgeEn: "Instant Cashback",
    icon: "Smartphone",
    color: "from-pink-600 to-rose-700"
  },
  {
    id: "nagad",
    name: "Nagad Digital Payment",
    nameBn: "নগদ পেমেন্ট (ডাক বিভাগের ডিজিটাল লেনদেন)",
    descriptionBn: "নগদ অ্যাপ বা ইউএসএসডি কোড ব্যবহার করে সহজ ও সাশ্রয়ী পেমেন্ট।",
    descriptionEn: "Government-backed fast digital wallet payment with lowest charge.",
    badgeBn: "দ্রুত ও নিরাপদ",
    badgeEn: "Fast & Secure",
    icon: "Smartphone",
    color: "from-orange-600 to-amber-700"
  },
  {
    id: "rocket",
    name: "Rocket (DBBL)",
    nameBn: "রকেট (ডাচ-বাংলা মোবাইল ব্যাংকিং)",
    descriptionBn: "ডাচ-বাংলা ব্যাংক রকেট ওয়ালেট দিয়ে ঝামেলাহীন পেমেন্ট সম্পন্ন করুন।",
    descriptionEn: "Dutch-Bangla Bank Rocket mobile banking direct gateway.",
    badgeBn: "ব্যাংক সিকিউরড",
    badgeEn: "Bank Secured",
    icon: "Building",
    color: "from-purple-600 to-indigo-700"
  },
  {
    id: "cards",
    name: "Visa / Mastercard / Amex",
    nameBn: "ডেবিট / ক্রেডিট কার্ড (SSLCommerz)",
    descriptionBn: "যেকোনো বাংলাদেশি বা আন্তর্জাতিক ভিসা, মাস্টারকার্ড ও অ্যামেক্স কার্ড সমর্থিত।",
    descriptionEn: "256-bit SSL encrypted card transaction with 3D Secure OTP verification.",
    badgeBn: "০% ইএমআই সুবিধা",
    badgeEn: "0% EMI Available",
    icon: "CreditCard",
    color: "from-blue-600 to-cyan-700"
  }
];

export const topBrands = [
  { name: "Samsung", category: "Electronics", logo: "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?auto=format&fit=crop&w=200&q=80" },
  { name: "Xiaomi", category: "Gadgets", logo: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=200&q=80" },
  { name: "Walton", category: "Home & Appliances", logo: "https://images.unsplash.com/photo-1550009158-9ebf69173e03?auto=format&fit=crop&w=200&q=80" },
  { name: "Apex", category: "Footwear", logo: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=200&q=80" },
  { name: "Bata", category: "Shoes & Bags", logo: "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=200&q=80" },
  { name: "Unilever", category: "Personal Care", logo: "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=200&q=80" },
  { name: "Square", category: "Health & Organic", logo: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=200&q=80" },
  { name: "Aarong", category: "Heritage Fashion", logo: "https://images.unsplash.com/photo-1525507119028-ed4c629a60a3?auto=format&fit=crop&w=200&q=80" }
];

export const teamRoles = [
  {
    role: "Super Admin",
    roleBn: "সুপার অ্যাডমিন",
    descriptionBn: "সম্পূর্ণ সিস্টেম ও অর্থায়নের পূর্ণ নিয়ন্ত্রণ",
    badge: "Full Access",
    color: "bg-red-500 text-white"
  },
  {
    role: "Admin",
    roleBn: "বিজনেস অ্যাডমিন",
    descriptionBn: "পণ্য, ইনভেন্টরি, কুপন ও অর্ডার ম্যানেজমেন্ট",
    badge: "Business",
    color: "bg-blue-600 text-white"
  },
  {
    role: "Order Manager",
    roleBn: "অর্ডার ও কুরিয়ার ম্যানেজার",
    descriptionBn: "অর্ডার প্রসেসিং, কুরিয়ার বুকিং ও চালান প্রিন্ট",
    badge: "Logistics",
    color: "bg-emerald-600 text-white"
  },
  {
    role: "Inventory Manager",
    roleBn: "গুদাম ও স্টক ইনভেন্টরি",
    descriptionBn: "স্টক ইন/আউট এবং ওয়্যারহাউস কন্ট্রোল",
    badge: "Warehouse",
    color: "bg-amber-600 text-white"
  },
  {
    role: "Support Agent",
    roleBn: "গ্রাহক সেবা প্রতিনিধি",
    descriptionBn: "কাস্টমার ট্র্যাকিং ও কমপ্লেইন সমাধান",
    badge: "Customer CRM",
    color: "bg-purple-600 text-white"
  }
];
