import { NextResponse } from "next/server";
import prisma from "@/lib/server/prisma";
import { requireStaffPermission, getSessionUser, hasPermission } from "@/lib/server/auth";
import { sanitizeText, slugify, logAdminActivity, getClientIp } from "@/lib/server/security";

export async function GET() {
  try {
    const user = await getSessionUser();
    const isStaff = user && user.userType !== "CUSTOMER";

    const [settings, banners, sections, pages, faqs, blogPosts, menus, categories, brands] = await Promise.all([
      prisma.siteSettings.findUnique({ where: { id: 1 } }),
      prisma.heroBanner.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] }),
      prisma.homepageSection.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.cmsPage.findMany({
        where: isStaff ? {} : { isPublished: true },
        orderBy: { createdAt: "asc" },
      }),
      prisma.faqItem.findMany({
        where: isStaff ? {} : { isActive: true },
        orderBy: { sortOrder: "asc" },
      }),
      prisma.blogPost.findMany({
        where: isStaff ? {} : { isPublished: true },
        orderBy: { publishedAt: "desc" },
      }),
      prisma.menuItem.findMany({
        where: isStaff ? {} : { isActive: true },
        orderBy: { sortOrder: "asc" },
      }),
      prisma.category.findMany({
        where: { deletedAt: null, isActive: true },
        orderBy: { sortOrder: "asc" },
      }),
      prisma.brand.findMany({
        where: { deletedAt: null, isActive: true },
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      }),
    ]);

    // Strip sensitive SMTP/SMS/CAPI secrets from public response
    let safeSettings = settings;
    if (!isStaff && settings) {
      const { smtpConfigJson, smsConfigJson, securityConfigJson, ...rest } = settings;
      let publicTagsJson = rest.marketingTagsJson;
      if (publicTagsJson) {
        try {
          const parsed = JSON.parse(publicTagsJson);
          if (parsed && typeof parsed === "object") {
            const {
              metaCapiToken,
              metaTestEventCode,
              tiktokAccessToken,
              tiktokTestEventCode,
              ...publicTags
            } = parsed;
            publicTagsJson = JSON.stringify(publicTags);
          }
        } catch {}
      }
      safeSettings = { ...rest, marketingTagsJson: publicTagsJson };
    }

    return NextResponse.json({
      siteSettings: safeSettings,
      heroBanners: banners,
      homepageSections: sections,
      pages,
      faqs,
      blogPosts,
      menus,
      categories,
      brands,
    });
  } catch (err) {
    console.error("GET /api/cms error:", err);
    return NextResponse.json({ error: "Failed to load CMS data." }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const body = await req.json();
    const { entity, action } = body;
    const isPixelOnlySettings =
      entity === "settings" &&
      body.data &&
      Object.keys(body.data).length > 0 &&
      Object.keys(body.data).every((k) => k === "marketingTagsJson");

    let user;
    if (isPixelOnlySettings) {
      const sessionUser = await getSessionUser();
      const allowed =
        sessionUser &&
        sessionUser.userType !== "CUSTOMER" &&
        (hasPermission(sessionUser, "cms.manage") ||
          hasPermission(sessionUser, "marketing.manage") ||
          hasPermission(sessionUser, "settings.manage"));
      if (!allowed) {
        return NextResponse.json({ error: "Forbidden: missing marketing or CMS permission" }, { status: 403 });
      }
      user = sessionUser;
    } else {
      const check = await requireStaffPermission("cms.manage");
      if (check.errorResponse) return check.errorResponse;
      user = check.user;
    }

    if (entity === "settings") {
      const d = body.data || {};
      const fields = {
        ...(d.siteName !== undefined ? { siteName: sanitizeText(d.siteName, 120) } : {}),
        ...(d.siteNameBn !== undefined ? { siteNameBn: sanitizeText(d.siteNameBn, 120) } : {}),
        ...(d.tagline !== undefined ? { tagline: sanitizeText(d.tagline, 160) } : {}),
        ...(d.taglineBn !== undefined ? { taglineBn: sanitizeText(d.taglineBn, 160) } : {}),
        ...(d.logoUrl !== undefined ? { logoUrl: d.logoUrl } : {}),
        ...(d.faviconUrl !== undefined ? { faviconUrl: d.faviconUrl } : {}),
        ...(d.brandPrimaryColor !== undefined ? { brandPrimaryColor: sanitizeText(d.brandPrimaryColor, 20) } : {}),
        ...(d.brandAccentColor !== undefined ? { brandAccentColor: sanitizeText(d.brandAccentColor, 20) } : {}),
        ...(d.autoSyncLogoColors !== undefined ? { autoSyncLogoColors: Boolean(d.autoSyncLogoColors) } : {}),
        ...(d.hotline !== undefined ? { hotline: sanitizeText(d.hotline, 40) } : {}),
        ...(d.email !== undefined ? { email: sanitizeText(d.email, 120) } : {}),
        ...(d.whatsappNumber !== undefined ? { whatsappNumber: sanitizeText(d.whatsappNumber, 40) } : {}),
        ...(d.address !== undefined ? { address: sanitizeText(d.address, 300) } : {}),
        ...(d.addressEn !== undefined ? { addressEn: sanitizeText(d.addressEn, 300) } : {}),
        ...(d.topBarTextBn !== undefined ? { topBarTextBn: sanitizeText(d.topBarTextBn, 160) } : {}),
        ...(d.topBarTextEn !== undefined ? { topBarTextEn: sanitizeText(d.topBarTextEn, 160) } : {}),
        ...(d.defaultCurrency !== undefined ? { defaultCurrency: sanitizeText(d.defaultCurrency, 10) } : {}),
        ...(d.usdRate !== undefined ? { usdRate: Number(d.usdRate) } : {}),
        ...(d.timezone !== undefined ? { timezone: sanitizeText(d.timezone, 60) } : {}),
        ...(d.taxPercent !== undefined ? { taxPercent: Number(d.taxPercent) } : {}),
        ...(d.orderIdPrefix !== undefined ? { orderIdPrefix: sanitizeText(d.orderIdPrefix, 20) } : {}),
        ...(d.freeDeliveryThreshold !== undefined ? { freeDeliveryThreshold: Number(d.freeDeliveryThreshold) } : {}),
        ...(d.invoiceFooterNote !== undefined ? { invoiceFooterNote: sanitizeText(d.invoiceFooterNote, 500) } : {}),
        ...(d.smtpConfigJson !== undefined ? { smtpConfigJson: typeof d.smtpConfigJson === "string" ? d.smtpConfigJson : JSON.stringify(d.smtpConfigJson) } : {}),
        ...(d.smsConfigJson !== undefined ? { smsConfigJson: typeof d.smsConfigJson === "string" ? d.smsConfigJson : JSON.stringify(d.smsConfigJson) } : {}),
        ...(d.socialLinksJson !== undefined ? { socialLinksJson: typeof d.socialLinksJson === "string" ? d.socialLinksJson : JSON.stringify(d.socialLinksJson) } : {}),
        ...(d.marketingTagsJson !== undefined ? { marketingTagsJson: typeof d.marketingTagsJson === "string" ? d.marketingTagsJson : JSON.stringify(d.marketingTagsJson) } : {}),
        ...(d.securityConfigJson !== undefined ? { securityConfigJson: typeof d.securityConfigJson === "string" ? d.securityConfigJson : JSON.stringify(d.securityConfigJson) } : {}),
        ...(d.promoPopupJson !== undefined ? { promoPopupJson: typeof d.promoPopupJson === "string" ? d.promoPopupJson : JSON.stringify(d.promoPopupJson) } : {}),
        ...(d.maintenanceMode !== undefined ? { maintenanceMode: Boolean(d.maintenanceMode) } : {}),
      };
      const updated = await prisma.siteSettings.upsert({
        where: { id: 1 },
        update: fields,
        create: {
          id: 1,
          ...fields,
          address: fields.address || "Dhaka, Bangladesh",
          addressEn: fields.addressEn || "Dhaka, Bangladesh",
        },
      });
      await logAdminActivity({ userId: user.id, action: "UPDATE_SITE_SETTINGS", entityType: "SiteSettings", ipAddress: getClientIp(req) });
      return NextResponse.json({ siteSettings: updated });
    }

    if (entity === "banner") {
      const d = body.data || {};
      if (action === "delete" && d.id) {
        await prisma.heroBanner.delete({ where: { id: d.id } });
        return NextResponse.json({ success: true });
      }
      if (d.id && !String(d.id).startsWith("banner-temp")) {
        const banner = await prisma.heroBanner.update({
          where: { id: d.id },
          data: {
            badgeBn: d.badgeBn, badgeEn: d.badgeEn,
            titleBn: d.titleBn || "", titleEn: d.titleEn || "",
            subtitleBn: d.subtitleBn, subtitleEn: d.subtitleEn,
            tagBn: d.tagBn, tagEn: d.tagEn,
            ctaBn: d.ctaBn || "শপিং করুন", ctaEn: d.ctaEn || "Shop Now",
            category: d.category || "All Products",
            image: d.image || "",
            sortOrder: Number(d.sortOrder || 0),
            isActive: d.isActive !== false,
          },
        });
        return NextResponse.json({ banner });
      }
      const banner = await prisma.heroBanner.create({
        data: {
          badgeBn: d.badgeBn || "", badgeEn: d.badgeEn || "",
          titleBn: d.titleBn || "",
          titleEn: d.titleEn || "",
          subtitleBn: d.subtitleBn || "", subtitleEn: d.subtitleEn || "",
          tagBn: d.tagBn || "", tagEn: d.tagEn || "",
          ctaBn: d.ctaBn || "শপিং করুন", ctaEn: d.ctaEn || "Shop Now",
          category: d.category || "All Products",
          image: d.image || "https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=1000&q=80",
          isActive: d.isActive !== false,
        },
      });
      return NextResponse.json({ banner }, { status: 201 });
    }

    // Reorder / Toggle Homepage Sections (Drag & Drop section builder)
    if (entity === "sections" && Array.isArray(body.sections)) {
      await prisma.$transaction(
        body.sections.map((sec, idx) =>
          prisma.homepageSection.update({
            where: { sectionKey: sec.sectionKey },
            data: { sortOrder: idx + 1, isEnabled: Boolean(sec.isEnabled) },
          })
        )
      );
      return NextResponse.json({ success: true });
    }

    if (entity === "page") {
      const d = body.data || {};
      if (action === "delete" && d.id) {
        await prisma.cmsPage.delete({ where: { id: d.id } });
        return NextResponse.json({ success: true });
      }
      const slug = slugify(d.slug || d.titleEn);
      const page = await prisma.cmsPage.upsert({
        where: { slug },
        update: { titleEn: d.titleEn, titleBn: d.titleBn || d.titleEn, contentEn: d.contentEn || "", contentBn: d.contentBn || "", isPublished: d.isPublished !== false },
        create: { slug, titleEn: d.titleEn, titleBn: d.titleBn || d.titleEn, contentEn: d.contentEn || "", contentBn: d.contentBn || "", isPublished: d.isPublished !== false },
      });
      return NextResponse.json({ page });
    }

    if (entity === "faq") {
      const d = body.data || {};
      if (action === "delete" && d.id) {
        await prisma.faqItem.delete({ where: { id: d.id } });
        return NextResponse.json({ success: true });
      }
      const faq = d.id
        ? await prisma.faqItem.update({
            where: { id: d.id },
            data: { questionEn: d.questionEn, questionBn: d.questionBn, answerEn: d.answerEn, answerBn: d.answerBn, isActive: d.isActive !== false },
          })
        : await prisma.faqItem.create({
            data: { questionEn: d.questionEn, questionBn: d.questionBn || d.questionEn, answerEn: d.answerEn, answerBn: d.answerBn || d.answerEn },
          });
      return NextResponse.json({ faq });
    }

    if (entity === "blog") {
      const d = body.data || {};
      if (action === "delete" && d.id) {
        await prisma.blogPost.delete({ where: { id: d.id } });
        return NextResponse.json({ success: true });
      }
      const slug = slugify(d.slug || d.titleEn) || `post-${Date.now()}`;
      const post = d.id
        ? await prisma.blogPost.update({
            where: { id: d.id },
            data: { titleEn: d.titleEn, titleBn: d.titleBn || d.titleEn, excerptEn: d.excerptEn, excerptBn: d.excerptBn, contentEn: d.contentEn, contentBn: d.contentBn, coverImage: d.coverImage, tags: d.tags, isPublished: d.isPublished !== false },
          })
        : await prisma.blogPost.create({
            data: { slug, titleEn: d.titleEn, titleBn: d.titleBn || d.titleEn, excerptEn: d.excerptEn || "", excerptBn: d.excerptBn || "", contentEn: d.contentEn || "", contentBn: d.contentBn || "", coverImage: d.coverImage || "", tags: d.tags || "" },
          });
      return NextResponse.json({ post });
    }

    if (entity === "menu") {
      const d = body.data || {};
      if (action === "delete" && d.id) {
        await prisma.menuItem.delete({ where: { id: d.id } });
        return NextResponse.json({ success: true });
      }
      const item = await prisma.menuItem.create({
        data: { location: d.location || "HEADER", labelEn: d.labelEn, labelBn: d.labelBn || d.labelEn, href: d.href || "/", sortOrder: Number(d.sortOrder || 0) },
      });
      return NextResponse.json({ menu: item });
    }

    return NextResponse.json({ error: "Unsupported CMS entity." }, { status: 400 });
  } catch (err) {
    console.error("POST /api/cms error:", err);
    return NextResponse.json({ error: "CMS update failed." }, { status: 500 });
  }
}
