import prisma from "@/lib/server/prisma";
import DynamicCmsPageClient from "./DynamicCmsPageClient";

export const dynamic = "force-dynamic";

const FALLBACK_PAGES = {
  "privacy-policy": {
    slug: "privacy-policy",
    titleEn: "Privacy Policy — Bikri Bazar",
    titleBn: "গোপনীয়তা নীতি — বিক্রি বাজার",
    contentEn: `Effective Date: January 1, 2026

Bikri Bazar (https://bikribazar.com) respects your privacy and is committed to protecting the personal information you provide when browsing our website, placing orders, or communicating with us via Facebook Messenger, WhatsApp, or email.

1. Information We Collect
We collect only the details necessary to fulfill orders and support customer inquiries, including your name, phone number, email address, shipping address, and order details. When you contact us via Messenger or WhatsApp, we receive your public profile name/ID and message text solely to respond to your inquiry or process your order.

2. How We Use Information
- To confirm, pack, ship, and deliver your orders across Bangladesh.
- To answer product, delivery, and order status questions via our website, Messenger, and WhatsApp support.
- To improve storefront security, prevent fraud, and measure advertising performance.

3. Data Sharing & Protection
We never sell or rent your personal data to third parties. Shipping details are shared strictly with our authorized courier delivery partners (such as Steadfast, Pathao, or RedX) solely to deliver your parcel.

4. Data Deletion & Contact
You may request access, correction, or complete deletion of your personal data and messaging history at any time by contacting support@bikribazar.com or messaging us via https://bikribazar.com/contact.`,
    contentBn: `বিক্রি বাজার (https://bikribazar.com) — Privacy Policy (গোপনীয়তা নীতি)

কার্যকর তারিখ: ১ জানুয়ারি ২০২৬

বিক্রি বাজার (Bikri Bazar) আপনার ব্যক্তিগত তথ্যের গোপনীয়তা ও নিরাপত্তা রক্ষায় প্রতিশ্রুতিবদ্ধ। আমাদের ওয়েবসাইট, Facebook Messenger এবং WhatsApp-এর মাধ্যমে অর্ডার বা যোগাযোগ করার সময় সংগৃহীত তথ্যের ব্যবহার নিচে বর্ণনা করা হলো:

১. সংগৃহীত তথ্য (Information We Collect)
অর্ডার ডেলিভারি ও কাস্টমার সাপোর্টের জন্য আমরা আপনার নাম, মোবাইল নাম্বার, ইমেইল (ঐচ্ছিক), ডেলিভারি ঠিকানা এবং মেসেঞ্জার/হোয়াটসঅ্যাপে পাঠানো প্রশ্নের তথ্য সংগ্রহ করি।

২. তথ্যের ব্যবহার (How We Use Information)
- আপনার অর্ডার কনফার্ম করা ও কুরিয়ারের (যেমন Steadfast, Pathao, RedX) মাধ্যমে ডেলিভারি পৌঁছে দেওয়া।
- Messenger, WhatsApp ও ওয়েবসাইট সাপোর্টের মাধ্যমে পণ্যের দাম, স্টক ও ডেলিভারি প্রশ্নের উত্তর দেওয়া।
- প্রতারণা প্রতিরোধ এবং সেবার মান উন্নত করা।

৩. তথ্যের সুরক্ষা ও শেয়ারিং (Data Protection)
আপনার কোনো ব্যক্তিগত তথ্য তৃতীয় পক্ষের কাছে বিক্রি বা ভাড়া দেওয়া হয় না। শুধুমাত্র ডেলিভারির জন্য প্রয়োজনীয় নাম, ফোন ও ঠিকানা অনুমোদিত কুরিয়ার পার্টনারের সাথে শেয়ার করা হয়।

৪. তথ্য মুছে ফেলা ও যোগাযোগ (Data Deletion & Contact)
আপনি যেকোনো সময় আপনার ব্যক্তিগত তথ্য বা মেসেজিং ডাটা মুছে ফেলতে চাইলে support@bikribazar.com ইমেইলে অথবা https://bikribazar.com/contact পেজে যোগাযোগ করতে পারেন।`,
  },
  "terms-conditions": {
    slug: "terms-conditions",
    titleEn: "Terms & Conditions — Bikri Bazar",
    titleBn: "শর্তাবলী — বিক্রি বাজার",
    contentEn: `Welcome to Bikri Bazar (https://bikribazar.com). By placing an order or using our services, you agree to the following terms:
- All orders are subject to product availability and confirmation.
- Cash on Delivery is available across Bangladesh, with 7-day replacement coverage for defective or damaged items under our Return Policy.
- For inquiries or support, contact support@bikribazar.com.`,
    contentBn: `বিক্রি বাজার (https://bikribazar.com) ব্যবহার ও অর্ডার করার মাধ্যমে আপনি আমাদের ডেলিভারি এবং ৭ দিনের রিপ্লেসমেন্ট নীতিমালা মেনে নিচ্ছেন।`,
  },
};

async function loadCmsPage(slug) {
  try {
    const dbPage = await prisma.cmsPage.findFirst({
      where: { slug, isPublished: true },
    });
    if (dbPage) {
      const fb = FALLBACK_PAGES[slug];
      if (fb && String(dbPage.contentEn || "").length < 220) {
        return {
          ...dbPage,
          contentEn: fb.contentEn,
          contentBn: String(dbPage.contentBn || "").length < 220 ? fb.contentBn : dbPage.contentBn,
        };
      }
      return dbPage;
    }
  } catch {}
  return FALLBACK_PAGES[slug] || null;
}

export async function generateMetadata({ params }) {
  const slug = String(params?.slug || "");
  const page = await loadCmsPage(slug);
  if (!page) {
    return { title: "Page Not Found — Bikri Bazar" };
  }
  return {
    title: page.seoTitle || page.titleEn,
    description: page.metaDescription || String(page.contentEn || "").slice(0, 155),
  };
}

export default async function DynamicCmsPage({ params }) {
  const slug = String(params?.slug || "");
  const initialPage = await loadCmsPage(slug);
  return <DynamicCmsPageClient slug={slug} initialPage={initialPage} />;
}
