"use client";

import { useState, useEffect } from "react";
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Copy,
  Download,
  Upload,
  CheckSquare,
  Square,
  Layers,
  Award,
  Package,
  X,
  Check,
  Tag,
} from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { useCMS } from "@/context/CMSContext";
import ImageUploadField from "./ImageUploadField";

export default function ProductsEnterpriseManager({ onToast }) {
  const { refreshCMS } = useCMS();
  const [subTab, setSubTab] = useState("products"); // 'products' | 'categories' | 'brands'
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);

  const [q, setQ] = useState("");
  const [filterCat, setFilterCat] = useState("ALL");
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [selectedIds, setSelectedIds] = useState([]);

  // Product modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [isSavingProduct, setIsSavingProduct] = useState(false);
  const [productModalError, setProductModalError] = useState("");
  const [form, setForm] = useState({
    name: "",
    bengaliName: "",
    sku: "",
    barcode: "",
    slug: "",
    category: "Electronics & Gadgets",
    brandId: "",
    price: "",
    originalPrice: "",
    costPrice: "",
    stock: 20,
    lowStockThreshold: 10,
    unit: "1 Unit",
    weightGrams: 500,
    badge: "",
    image: "",
    secondaryImage: "",
    gallery: [],
    videoUrl: "",
    videos: [],
    shortDescription: "",
    description: "",
    seoTitle: "",
    metaDescription: "",
    status: "PUBLISHED",
    isFeatured: false,
    isTrending: false,
    isBestSeller: false,
    isNew: true,
    variants: [],
    specEntries: [{ key: "Warranty", val: "" }],
  });
  const [extraImgUrl, setExtraImgUrl] = useState("");
  const [extraVideoUrl, setExtraVideoUrl] = useState("");
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [mediaUploadMsg, setMediaUploadMsg] = useState("");
  const [mediaUploadErr, setMediaUploadErr] = useState("");

  // Bulk import JSON/CSV modal
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [importText, setImportText] = useState("");

  // Category & Brand forms
  const [catForm, setCatForm] = useState({
    id: null, name: "", nameBn: "", parentId: "", icon: "ShoppingBag", sortOrder: 0, seoTitle: "", metaDescription: "", image: "",
  });
  const [brandForm, setBrandForm] = useState({ id: null, name: "", categoryTag: "", description: "", logo: "", isActive: true });

  const loadAll = async () => {
    setLoading(true);
    try {
      const [pRes, cRes, bRes] = await Promise.all([
        fetch(`/api/products?status=ALL&limit=200&q=${encodeURIComponent(q)}`),
        fetch("/api/categories"),
        fetch("/api/brands"),
      ]);
      const [pData, cData, bData] = await Promise.all([pRes.json(), cRes.json(), bRes.json()]);
      if (pRes.ok) setProducts(pData.products || []);
      if (cRes.ok) setCategories(cData.categories || []);
      if (bRes.ok) setBrands(bData.brands || []);
    } catch {
      onToast?.("Failed to load catalog data", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, [q]);

  const filteredProducts = products.filter((p) => {
    if (filterCat !== "ALL" && p.category !== filterCat) return false;
    if (filterStatus !== "ALL" && p.status !== filterStatus) return false;
    return true;
  });

  const openModal = (prod = null) => {
    setProductModalError("");
    setMediaUploadMsg("");
    setMediaUploadErr("");
    setExtraImgUrl("");
    setExtraVideoUrl("");
    if (prod) {
      setEditingId(prod.id);
      const specObj = prod.specifications || {};
      const specEntries = Object.entries(specObj).map(([key, val]) => ({ key, val: String(val) }));
      const extraGallery = (Array.isArray(prod.gallery) ? prod.gallery : []).filter(
        (u) => u && u !== prod.image && u !== prod.secondaryImage
      );
      const videoList = Array.from(
        new Set([prod.videoUrl, ...(Array.isArray(prod.videos) ? prod.videos : [])].filter(Boolean))
      );
      setForm({
        name: prod.name || "",
        bengaliName: prod.bengaliName || "",
        sku: prod.sku || "",
        barcode: prod.barcode || "",
        slug: prod.slug || "",
        category: prod.category || "Electronics & Gadgets",
        brandId: prod.brandId || "",
        price: prod.price || "",
        originalPrice: prod.originalPrice || "",
        costPrice: prod.costPrice || "",
        stock: prod.stock ?? 20,
        lowStockThreshold: prod.lowStockThreshold ?? 10,
        unit: prod.unit || "1 Unit",
        weightGrams: prod.weightGrams || 500,
        badge: prod.badge || "",
        image: prod.image || "",
        secondaryImage: prod.secondaryImage || "",
        gallery: extraGallery,
        videoUrl: videoList[0] || "",
        videos: videoList,
        shortDescription: prod.shortDescription || "",
        description: prod.description || "",
        seoTitle: prod.seoTitle || "",
        metaDescription: prod.metaDescription || "",
        status: prod.status || "PUBLISHED",
        isFeatured: !!prod.isFeatured,
        isTrending: !!prod.isTrending,
        isBestSeller: !!prod.isBestSeller,
        isNew: !!prod.isNew,
        variants: prod.variants || [],
        specEntries: specEntries.length > 0 ? specEntries : [{ key: "Warranty", val: "" }],
      });
    } else {
      setEditingId(null);
      setForm({
        name: "", bengaliName: "", sku: "", barcode: "", slug: "",
        category: categories[0]?.name || "Electronics & Gadgets",
        brandId: "", price: "", originalPrice: "", costPrice: "",
        stock: 25, lowStockThreshold: 10, unit: "1 Unit", weightGrams: 500, badge: "New Arrival",
        image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",
        secondaryImage: "", gallery: [], videoUrl: "", videos: [], shortDescription: "", description: "", seoTitle: "", metaDescription: "",
        status: "PUBLISHED", isFeatured: false, isTrending: false, isBestSeller: false, isNew: true,
        variants: [], specEntries: [{ key: "Warranty", val: "6 Months Service Warranty" }],
      });
    }
    setIsModalOpen(true);
  };

  const compressImageForGallery = (file, maxDim = 1000, quality = 0.78) =>
    new Promise((resolve) => {
      if (!file || typeof document === "undefined") return resolve(null);
      const reader = new FileReader();
      reader.onload = (ev) => {
        const rawDataUrl = ev.target?.result;
        const img = new Image();
        img.onload = () => {
          let w = img.width;
          let h = img.height;
          if (w > maxDim || h > maxDim) {
            if (w >= h) {
              h = Math.round((h * maxDim) / w);
              w = maxDim;
            } else {
              w = Math.round((w * maxDim) / h);
              h = maxDim;
            }
          }
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          ctx.fillStyle = "#FFFFFF";
          ctx.fillRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);
          canvas.toBlob(
            (blob) => {
              let dataUrl = rawDataUrl;
              try {
                dataUrl = canvas.toDataURL("image/jpeg", quality);
              } catch {}
              resolve({ blob, dataUrl });
            },
            "image/jpeg",
            quality
          );
        };
        img.onerror = () => resolve({ blob: null, dataUrl: rawDataUrl });
        img.src = rawDataUrl;
      };
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(file);
    });

  const uploadMultipleMedia = async (files, kind = "image") => {
    const fileList = Array.from(files || []);
    if (fileList.length === 0) return;
    setUploadingMedia(true);
    setMediaUploadErr("");
    setMediaUploadMsg(
      kind === "video"
        ? `Uploading ${fileList.length} video(s)...`
        : `Optimizing & uploading ${fileList.length} photo(s)...`
    );
    const uploadedUrls = [];
    const failedErrors = [];

    try {
      for (let i = 0; i < fileList.length; i++) {
        const f = fileList[i];
        setMediaUploadMsg(
          `${kind === "video" ? "Uploading video" : "Uploading photo"} ${i + 1}/${fileList.length}: ${f.name}`
        );

        let uploadTarget = f;
        let fallbackDataUrl = null;
        if (kind === "image") {
          const compressed = await compressImageForGallery(f);
          if (compressed?.dataUrl) fallbackDataUrl = compressed.dataUrl;
          if (compressed?.blob) {
            const base = (f.name || "photo").replace(/\.[^.]+$/, "");
            uploadTarget = new File([compressed.blob], `${base}.jpg`, { type: "image/jpeg" });
          }
        }

        const fd = new FormData();
        fd.append("file", uploadTarget);
        try {
          const r = await fetch("/api/upload", { method: "POST", body: fd });
          const raw = await r.text();
          let d = {};
          try {
            d = JSON.parse(raw);
          } catch {}

          if (r.ok && d.url) {
            uploadedUrls.push(d.url);
          } else if (kind === "image" && fallbackDataUrl) {
            // Safe fallback if Nginx or reverse proxy rejects multipart body size
            uploadedUrls.push(fallbackDataUrl);
          } else {
            const reason =
              r.status === 413
                ? `${f.name}: ফাইলটি সার্ভারে আপলোড সীমার (Nginx client_max_body_size) চেয়ে বড় হয়ে গেছে। ছোট MP4 (<1MB বা Nginx limit বাড়ান) অথবা YouTube/Facebook/MP4 লিংক পেস্ট করুন।`
                : d.error || `${f.name} upload failed (${r.status})`;
            failedErrors.push(reason);
          }
        } catch (err) {
          if (kind === "image" && fallbackDataUrl) {
            uploadedUrls.push(fallbackDataUrl);
          } else {
            failedErrors.push(`${f.name}: Network/upload error`);
          }
        }
      }

      if (uploadedUrls.length > 0) {
        if (kind === "video") {
          setForm((prev) => {
            const nextVideos = Array.from(new Set([...(prev.videos || []), ...uploadedUrls])).slice(0, 6);
            return { ...prev, videos: nextVideos, videoUrl: nextVideos[0] || "" };
          });
        } else {
          setForm((prev) => ({
            ...prev,
            gallery: Array.from(new Set([...(prev.gallery || []), ...uploadedUrls])).slice(0, 12),
          }));
        }
        onToast?.(`Uploaded ${uploadedUrls.length} ${kind}(s)!`, "success");
      }

      if (failedErrors.length > 0) {
        const errMsg = failedErrors.join(" • ");
        setMediaUploadErr(errMsg);
        onToast?.(errMsg, "error");
      }
    } finally {
      setMediaUploadMsg("");
      setUploadingMedia(false);
    }
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (isSavingProduct) return;
    setProductModalError("");

    const numericPrice = Number(form.price);
    if (!form.name.trim() || Number.isNaN(numericPrice) || numericPrice <= 0) {
      setProductModalError("অনুগ্রহ করে পণ্যের নাম এবং ০-এর বেশি বিক্রয় মূল্য (Sale Price) লিখুন।");
      return;
    }

    const specifications = {};
    for (const row of form.specEntries) {
      if (row.key.trim() && row.val.trim()) specifications[row.key.trim()] = row.val.trim();
    }

    // Auto-include any pending pasted image or video URLs even if admin forgot to click + Add
    const pendingImg = extraImgUrl.trim();
    const mergedGallery = Array.from(
      new Set([...(Array.isArray(form.gallery) ? form.gallery : []), ...(pendingImg ? [pendingImg] : [])].filter(Boolean))
    ).slice(0, 12);

    const pendingVid = extraVideoUrl.trim();
    const normalizedVideos = Array.from(
      new Set(
        [...(form.videos || []), form.videoUrl, ...(pendingVid ? [pendingVid] : [])]
          .map((v) => String(v || "").trim())
          .filter(Boolean)
      )
    ).slice(0, 6);

    const payload = {
      ...form,
      bengaliName: form.bengaliName.trim() || form.name.trim(),
      specifications,
      gallery: mergedGallery,
      videos: normalizedVideos,
      videoUrl: normalizedVideos[0] || "",
    };

    setIsSavingProduct(true);
    try {
      const res = await fetch(editingId ? `/api/products/${editingId}` : "/api/products", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const rawText = await res.text();
      let json = {};
      try {
        json = JSON.parse(rawText);
      } catch {
        json = { error: res.status === 413 ? "ছবি/ডেটা সাইজ বেশি বড় হয়ে গেছে। ছোট ছবি ব্যবহার করুন।" : `Server error (${res.status})` };
      }
      if (!res.ok) throw new Error(json.error || "Save failed");

      onToast?.(editingId ? "Product updated in MySQL" : "Product created in MySQL", "success");
      try { localStorage.removeItem("bikri_bazar_products"); } catch {}
      setIsModalOpen(false);
      loadAll();
    } catch (err) {
      const msg = err?.message || "Failed to save product";
      setProductModalError(msg);
      onToast?.(msg, "error");
    } finally {
      setIsSavingProduct(false);
    }
  };

  const handleDuplicate = async (id) => {
    const res = await fetch(`/api/products/${id}`, { method: "POST" });
    if (res.ok) {
      onToast?.("Product duplicated as Draft", "success");
      try { localStorage.removeItem("bikri_bazar_products"); } catch {}
      loadAll();
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Soft-delete this product from catalog?")) return;
    const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
    if (res.ok) {
      onToast?.("Product deleted", "success");
      try { localStorage.removeItem("bikri_bazar_products"); } catch {}
      loadAll();
    }
  };

  const handleBulkAction = async (action, extra = {}) => {
    if (selectedIds.length === 0) return;
    const res = await fetch("/api/products/bulk", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, ids: selectedIds, ...extra }),
    });
    if (res.ok) {
      onToast?.(`Bulk action '${action}' completed`, "success");
      try { localStorage.removeItem("bikri_bazar_products"); } catch {}
      setSelectedIds([]);
      loadAll();
    }
  };

  const handleBulkImport = async (e) => {
    e.preventDefault();
    try {
      const lines = importText.trim().split("\n").filter(Boolean);
      const items = lines.map((line) => {
        const [name, bengaliName, categoryName, price, costPrice, stock, sku] = line.split(",").map((s) => s.trim());
        return { name, bengaliName, categoryName, price: Number(price), costPrice: Number(costPrice || 0), stock: Number(stock || 20), sku };
      });
      const res = await fetch("/api/products/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "import", items }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      onToast?.(`Imported ${data.imported} products successfully`, "success");
      try { localStorage.removeItem("bikri_bazar_products"); } catch {}
      setIsImportOpen(false);
      setImportText("");
      loadAll();
    } catch (err) {
      onToast?.(err.message || "Import failed", "error");
    }
  };

  const handleSaveCategory = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/categories", {
        method: catForm.id ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(catForm),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Failed to save category");
      onToast?.("Category saved", "success");
      setCatForm({ id: null, name: "", nameBn: "", parentId: "", icon: "ShoppingBag", sortOrder: 0, seoTitle: "", metaDescription: "", image: "" });
      loadAll();
      refreshCMS?.();
    } catch (err) {
      onToast?.(err.message || "Failed to save category", "error");
    }
  };

  const handleSaveBrand = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/brands", {
        method: brandForm.id ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(brandForm),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Failed to save brand");
      onToast?.("Brand saved", "success");
      setBrandForm({ id: null, name: "", categoryTag: "", description: "", logo: "", isActive: true });
      loadAll();
      refreshCMS?.();
    } catch (err) {
      onToast?.(err.message || "Failed to save brand", "error");
    }
  };

  return (
    <div className="space-y-6">
      {/* Sub Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {[
            { id: "products", label: `Products (${products.length})`, icon: Package },
            { id: "categories", label: `Categories (${categories.length})`, icon: Layers },
            { id: "brands", label: `Brands (${brands.length})`, icon: Award },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setSubTab(t.id)}
                className={`px-4 py-2 rounded-full text-xs font-semibold flex items-center gap-2 transition-colors ${
                  subTab === t.id
                    ? "bg-brand-primary text-white"
                    : "bg-white dark:bg-[#16181D] border border-[#E6E2D8] dark:border-white/10"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {subTab === "products" && (
          <div className="flex flex-wrap items-center gap-2">
            <a
              href="/api/products/bulk"
              className="px-3.5 py-2 rounded-full border border-[#E6E2D8] dark:border-white/15 bg-white dark:bg-[#16181D] text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" /> Export CSV
            </a>
            <button
              onClick={() => setIsImportOpen(true)}
              className="px-3.5 py-2 rounded-full border border-[#E6E2D8] dark:border-white/15 bg-white dark:bg-[#16181D] text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Upload className="w-3.5 h-3.5" /> Bulk Import
            </button>
            <button
              onClick={() => openModal()}
              className="px-4 py-2 rounded-full bg-brand-primary text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-sm"
            >
              <Plus className="w-4 h-4 text-brand-accentBright" /> Add Product
            </button>
          </div>
        )}
      </div>

      {/* PRODUCTS TAB */}
      {subTab === "products" && (
        <div className="space-y-4">
          {/* Search & Filters + Bulk Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-[#16181D] p-4 rounded-2xl border border-[#E6E2D8] dark:border-white/10">
            <div className="flex flex-wrap items-center gap-2.5 flex-1">
              <div className="relative min-w-[220px] flex-1 max-w-sm">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#6E6D68]" />
                <input
                  type="text"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search SKU, barcode, English/Bangla name..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#FAF9F6] dark:bg-white/5 border border-[#E6E2D8] dark:border-white/10 text-xs focus:outline-none focus:border-brand-primary"
                />
              </div>
              <select
                value={filterCat}
                onChange={(e) => setFilterCat(e.target.value)}
                className="px-3 py-2 rounded-xl bg-[#FAF9F6] dark:bg-white/5 border border-[#E6E2D8] dark:border-white/10 text-xs font-medium"
              >
                <option value="ALL">All Categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-3 py-2 rounded-xl bg-[#FAF9F6] dark:bg-white/5 border border-[#E6E2D8] dark:border-white/10 text-xs font-medium"
              >
                <option value="ALL">All Statuses</option>
                <option value="PUBLISHED">Published</option>
                <option value="DRAFT">Draft</option>
              </select>
            </div>

            {selectedIds.length > 0 && (
              <div className="flex items-center gap-2 text-xs">
                <span className="font-bold text-brand-accent">{selectedIds.length} selected:</span>
                <button onClick={() => handleBulkAction("publish")} className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-semibold">Publish</button>
                <button onClick={() => handleBulkAction("draft")} className="px-2.5 py-1 rounded-lg bg-amber-600 text-white font-semibold">Draft</button>
                <button onClick={() => handleBulkAction("delete")} className="px-2.5 py-1 rounded-lg bg-rose-600 text-white font-semibold">Delete</button>
              </div>
            )}
          </div>

          {/* Product Table */}
          <div className="bg-white dark:bg-[#16181D] rounded-3xl border border-[#E6E2D8] dark:border-white/10 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF9F6] dark:bg-white/5 border-b border-[#E6E2D8] dark:border-white/10 text-[10px] uppercase text-[#6E6D68]">
                  <tr>
                    <th className="px-4 py-3.5 w-8">
                      <button
                        onClick={() =>
                          setSelectedIds(selectedIds.length === filteredProducts.length ? [] : filteredProducts.map((p) => p.id))
                        }
                      >
                        {selectedIds.length > 0 && selectedIds.length === filteredProducts.length ? (
                          <CheckSquare className="w-4 h-4 text-brand-accent" />
                        ) : (
                          <Square className="w-4 h-4" />
                        )}
                      </button>
                    </th>
                    <th className="px-4 py-3.5">Product & SKU</th>
                    <th className="px-4 py-3.5">Category / Brand</th>
                    <th className="px-4 py-3.5">Sale / Cost</th>
                    <th className="px-4 py-3.5">Stock</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6E2D8]/60 dark:divide-white/5">
                  {loading ? (
                    <tr><td colSpan={7} className="py-10 text-center text-[#6E6D68]">Loading catalog...</td></tr>
                  ) : filteredProducts.length === 0 ? (
                    <tr><td colSpan={7} className="py-10 text-center text-[#6E6D68]">No matching products found.</td></tr>
                  ) : (
                    filteredProducts.map((p) => {
                      const isSel = selectedIds.includes(p.id);
                      const margin = p.costPrice > 0 ? Math.round(((p.price - p.costPrice) / p.price) * 100) : null;
                      return (
                        <tr key={p.id} className="hover:bg-[#FAF9F6]/60 dark:hover:bg-white/5">
                          <td className="px-4 py-3">
                            <button
                              onClick={() =>
                                setSelectedIds(isSel ? selectedIds.filter((x) => x !== p.id) : [...selectedIds, p.id])
                              }
                            >
                              {isSel ? <CheckSquare className="w-4 h-4 text-brand-accent" /> : <Square className="w-4 h-4 text-[#6E6D68]" />}
                            </button>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <img src={p.image} alt={p.name} className="w-11 h-11 rounded-xl object-cover bg-[#F3F1EC] shrink-0" />
                              <div className="min-w-0 max-w-[240px]">
                                <div className="font-semibold truncate">{p.name}</div>
                                <div className="text-[10px] text-[#6E6D68] font-mono">
                                  {p.sku} {p.variants?.length > 0 && `• ${p.variants.length} variants`}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="font-medium">{p.category}</div>
                            {p.brandName && <div className="text-[10px] text-brand-accent">{p.brandName}</div>}
                          </td>
                          <td className="px-4 py-3">
                            <div className="font-bold">{formatPrice(p.price)}</div>
                            <div className="text-[10px] text-[#6E6D68]">
                              Cost: {formatPrice(p.costPrice || 0)} {margin !== null && `(${margin}% margin)`}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                p.stock <= 0
                                  ? "bg-rose-100 text-rose-700"
                                  : p.stock <= (p.lowStockThreshold || 10)
                                  ? "bg-amber-100 text-amber-800"
                                  : "bg-emerald-100 text-emerald-800"
                              }`}
                            >
                              {p.stock} {p.unit}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${p.status === "PUBLISHED" ? "bg-emerald-100 text-emerald-800" : "bg-stone-200 text-stone-700"}`}>
                              {p.status}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right space-x-1 whitespace-nowrap">
                            <button onClick={() => openModal(p)} className="p-1.5 rounded-lg hover:bg-stone-100 dark:hover:bg-white/10" title="Edit">
                              <Edit className="w-4 h-4" />
                            </button>
                            <button onClick={() => handleDuplicate(p.id)} className="p-1.5 rounded-lg hover:bg-stone-100 dark:hover:bg-white/10" title="Duplicate">
                              <Copy className="w-4 h-4 text-blue-600" />
                            </button>
                            <button onClick={() => handleDelete(p.id)} className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-500" title="Delete">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* CATEGORIES TAB */}
      {subTab === "categories" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleSaveCategory} className="lg:col-span-5 bg-white dark:bg-[#16181D] p-6 rounded-3xl border border-[#E6E2D8] dark:border-white/10 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <h3 className="font-editorial text-base font-bold">{catForm.id ? "Edit Category" : "Add Parent / Child Category"}</h3>
              {catForm.id && (
                <button
                  type="button"
                  onClick={() =>
                    setCatForm({ id: null, name: "", nameBn: "", parentId: "", icon: "ShoppingBag", countLabel: "", sortOrder: 0, seoTitle: "", metaDescription: "", image: "" })
                  }
                  className="text-[11px] font-semibold text-rose-600 hover:underline"
                >
                  Cancel Edit
                </button>
              )}
            </div>
            <input type="text" required placeholder="Category Name (EN) *" value={catForm.name} onChange={(e) => setCatForm({ ...catForm, name: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] dark:bg-white/5 border border-[#E6E2D8] dark:border-white/10" />
            <input type="text" required placeholder="Category Name (Bangla) *" value={catForm.nameBn} onChange={(e) => setCatForm({ ...catForm, nameBn: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] dark:bg-white/5 border border-[#E6E2D8] dark:border-white/10" />
            <ImageUploadField
              label="Category Cover Image"
              subLabel="হোমপেজের কালেকশন কার্ডে দেখানোর জন্য ছবি আপলোড বা URL দিন"
              value={catForm.image}
              onChange={(val) => setCatForm({ ...catForm, image: val })}
              aspect="square"
              placeholder="ক্যাটাগরি ছবি আপলোড করুন"
            />
            <div className="grid grid-cols-2 gap-2">
              <select value={catForm.parentId} onChange={(e) => setCatForm({ ...catForm, parentId: e.target.value })} className="px-3 py-2.5 rounded-xl bg-[#FAF9F6] dark:bg-white/5 border border-[#E6E2D8] dark:border-white/10">
                <option value="">None (Top-Level Parent)</option>
                {categories.filter((c) => c.id !== catForm.id).map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              <input type="number" placeholder="Sort Order" value={catForm.sortOrder} onChange={(e) => setCatForm({ ...catForm, sortOrder: e.target.value })} className="px-3 py-2.5 rounded-xl bg-[#FAF9F6] dark:bg-white/5 border border-[#E6E2D8] dark:border-white/10" />
            </div>
            <input type="text" placeholder="Count / Tagline (e.g. ৫০+ আইটেম)" value={catForm.countLabel || ""} onChange={(e) => setCatForm({ ...catForm, countLabel: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] dark:bg-white/5 border border-[#E6E2D8] dark:border-white/10" />
            <input type="text" placeholder="SEO Title" value={catForm.seoTitle} onChange={(e) => setCatForm({ ...catForm, seoTitle: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] dark:bg-white/5 border border-[#E6E2D8] dark:border-white/10" />
            <textarea rows={2} placeholder="Meta Description" value={catForm.metaDescription} onChange={(e) => setCatForm({ ...catForm, metaDescription: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] dark:bg-white/5 border border-[#E6E2D8] dark:border-white/10" />
            <button type="submit" className="w-full py-2.5 rounded-full bg-brand-primary text-white font-semibold">
              {catForm.id ? "Update Category" : "Create Category"}
            </button>
          </form>

          <div className="lg:col-span-7 bg-white dark:bg-[#16181D] p-6 rounded-3xl border border-[#E6E2D8] dark:border-white/10 space-y-3">
            <h3 className="font-editorial text-base font-bold">Category Hierarchy & Product Counts</h3>
            <div className="space-y-2">
              {categories.map((c) => (
                <div key={c.id} className="p-3.5 rounded-2xl bg-[#FAF9F6] dark:bg-white/5 border border-[#E6E2D8] dark:border-white/10 flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-3 min-w-0">
                    {c.image ? (
                      <img src={c.image} alt={c.name} className="w-11 h-11 rounded-xl object-cover bg-white border border-[#E6E2D8] shrink-0" />
                    ) : (
                      <div className="w-11 h-11 rounded-xl bg-[#F3F1EC] text-[#6E6D68] flex items-center justify-center shrink-0">
                        <Layers className="w-4 h-4" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="font-bold truncate">
                        {c.parent ? `${c.parent.name} → ` : ""}{c.name} <span className="text-[#6E6D68] font-normal">({c.nameBn})</span>
                      </div>
                      <div className="text-[10px] text-[#6E6D68]">Sort #{c.sortOrder} • {c._count?.products || 0} products • {c.countLabel || "Collection"}</div>
                    </div>
                  </div>
                  <div className="flex gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        setCatForm({
                          id: c.id,
                          name: c.name,
                          nameBn: c.nameBn,
                          parentId: c.parentId || "",
                          icon: c.icon || "ShoppingBag",
                          countLabel: c.countLabel || "",
                          sortOrder: c.sortOrder || 0,
                          seoTitle: c.seoTitle || "",
                          metaDescription: c.metaDescription || "",
                          image: c.image || "",
                        })
                      }
                      className="p-1.5 rounded-lg hover:bg-white dark:hover:bg-white/10"
                      title="Edit Category"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (!confirm(`Delete category "${c.name}"?`)) return;
                        await fetch(`/api/categories?id=${c.id}`, { method: "DELETE" });
                        loadAll();
                        refreshCMS?.();
                      }}
                      className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50"
                      title="Delete Category"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* BRANDS TAB */}
      {subTab === "brands" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleSaveBrand} className="lg:col-span-5 bg-white dark:bg-[#16181D] p-6 rounded-3xl border border-[#E6E2D8] dark:border-white/10 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <h3 className="font-editorial text-base font-bold">{brandForm.id ? "Edit Brand" : "Add Brand"}</h3>
              {brandForm.id && (
                <button
                  type="button"
                  onClick={() => setBrandForm({ id: null, name: "", categoryTag: "", description: "", logo: "", isActive: true })}
                  className="text-[11px] font-semibold text-rose-600 hover:underline"
                >
                  Cancel Edit
                </button>
              )}
            </div>
            <input type="text" required placeholder="Brand Name *" value={brandForm.name} onChange={(e) => setBrandForm({ ...brandForm, name: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] dark:bg-white/5 border border-[#E6E2D8] dark:border-white/10" />
            <input type="text" placeholder="Primary Category Tag (e.g. Electronics)" value={brandForm.categoryTag} onChange={(e) => setBrandForm({ ...brandForm, categoryTag: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] dark:bg-white/5 border border-[#E6E2D8] dark:border-white/10" />
            <textarea rows={2} placeholder="Brand Description" value={brandForm.description} onChange={(e) => setBrandForm({ ...brandForm, description: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] dark:bg-white/5 border border-[#E6E2D8] dark:border-white/10" />
            <ImageUploadField
              label="Brand Image / Logo (ছবি আপলোড / লিংক)"
              value={brandForm.logo}
              onChange={(val) => setBrandForm({ ...brandForm, logo: val })}
              aspect="square"
              maxDimension={600}
              placeholder="https://images.unsplash.com/..."
            />
            <button type="submit" className="w-full py-2.5 rounded-full bg-brand-primary text-white font-semibold">
              {brandForm.id ? "Update Brand" : "Save Brand"}
            </button>
          </form>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 content-start">
            {brands.map((b) => (
              <div key={b.id} className="p-4 rounded-2xl bg-white dark:bg-[#16181D] border border-[#E6E2D8] dark:border-white/10 flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-3 min-w-0">
                  {b.logo ? (
                    <img
                      src={b.logo}
                      alt={b.name}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.style.display = "none";
                      }}
                      className="w-12 h-12 rounded-xl object-cover bg-[#FAF9F6] border border-[#E6E2D8] shrink-0"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-xl bg-[#FAF9F6] border border-[#E6E2D8] flex items-center justify-center shrink-0">
                      <Award className="w-6 h-6 text-brand-accent" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="font-bold truncate">{b.name}</div>
                    <div className="text-[10px] text-[#6E6D68]">{b.categoryTag || "Brand"} • {b._count?.products || 0} items</div>
                  </div>
                </div>
                <div className="flex gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => setBrandForm({ id: b.id, name: b.name, categoryTag: b.categoryTag || "", description: b.description || "", logo: b.logo || "", isActive: b.isActive })}
                    className="p-1.5 rounded-lg hover:bg-stone-100"
                    title="Edit Brand & Image"
                  >
                    <Edit className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!confirm(`Delete brand "${b.name}"?`)) return;
                      await fetch(`/api/brands?id=${b.id}`, { method: "DELETE" });
                      loadAll();
                      refreshCMS?.();
                    }}
                    className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50"
                    title="Delete Brand"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* PRODUCT ADD/EDIT ENTERPRISE MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#16181D] rounded-3xl max-w-3xl w-full p-6 sm:p-8 shadow-2xl border border-[#E6E2D8] dark:border-white/10 max-h-[90vh] overflow-y-auto space-y-5 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-[#E6E2D8] dark:border-white/10">
              <h3 className="font-editorial text-xl font-bold">{editingId ? "Edit Product Details" : "Add New Product"}</h3>
              <button onClick={() => setIsModalOpen(false)} className="p-1.5 rounded-full hover:bg-stone-100 dark:hover:bg-white/10"><X className="w-5 h-5" /></button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold block mb-1">Product Title (English) *</label>
                  <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] dark:bg-white/5 border border-[#E6E2D8] dark:border-white/10" />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Product Title (Bangla) <span className="font-normal text-[#6E6D68]">(Optional)</span></label>
                  <input type="text" value={form.bengaliName} onChange={(e) => setForm({ ...form, bengaliName: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] dark:bg-white/5 border border-[#E6E2D8] dark:border-white/10" />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="font-semibold block mb-1">SKU</label>
                  <input type="text" placeholder="Auto" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-[#FAF9F6] dark:bg-white/5 border border-[#E6E2D8] dark:border-white/10 font-mono" />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Barcode</label>
                  <input type="text" value={form.barcode} onChange={(e) => setForm({ ...form, barcode: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-[#FAF9F6] dark:bg-white/5 border border-[#E6E2D8] dark:border-white/10 font-mono" />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Category *</label>
                  <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-[#FAF9F6] dark:bg-white/5 border border-[#E6E2D8] dark:border-white/10">
                    {categories.length === 0 ? (
                      <option value={form.category || "Electronics & Gadgets"}>{form.category || "Electronics & Gadgets"}</option>
                    ) : (
                      categories.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)
                    )}
                  </select>
                </div>
                <div>
                  <label className="font-semibold block mb-1">Brand</label>
                  <select value={form.brandId} onChange={(e) => setForm({ ...form, brandId: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-[#FAF9F6] dark:bg-white/5 border border-[#E6E2D8] dark:border-white/10">
                    <option value="">No Brand</option>
                    {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                <div>
                  <label className="font-semibold block mb-1">Sale Price (৳) *</label>
                  <input type="number" required min="1" step="any" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-[#FAF9F6] dark:bg-white/5 border border-[#E6E2D8] dark:border-white/10 font-bold" />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Regular Price (৳)</label>
                  <input type="number" min="0" step="any" value={form.originalPrice} onChange={(e) => setForm({ ...form, originalPrice: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-[#FAF9F6] dark:bg-white/5 border border-[#E6E2D8] dark:border-white/10" />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Cost Price (৳)</label>
                  <input type="number" min="0" step="any" value={form.costPrice} onChange={(e) => setForm({ ...form, costPrice: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-[#FAF9F6] dark:bg-white/5 border border-[#E6E2D8] dark:border-white/10" />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Stock Qty *</label>
                  <input type="number" required min="0" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-[#FAF9F6] dark:bg-white/5 border border-[#E6E2D8] dark:border-white/10" />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Status</label>
                  <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-[#FAF9F6] dark:bg-white/5 border border-[#E6E2D8] dark:border-white/10 font-semibold">
                    <option value="PUBLISHED">Published</option>
                    <option value="DRAFT">Draft</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap gap-4 py-1">
                {[
                  { key: "isFeatured", label: "Featured" },
                  { key: "isTrending", label: "Trending" },
                  { key: "isBestSeller", label: "Best Seller" },
                  { key: "isNew", label: "New Arrival" },
                ].map((f) => (
                  <label key={f.key} className="inline-flex items-center gap-1.5 font-semibold cursor-pointer">
                    <input type="checkbox" checked={form[f.key]} onChange={(e) => setForm({ ...form, [f.key]: e.target.checked })} className="accent-brand-primary" />
                    <span>{f.label}</span>
                  </label>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <ImageUploadField label="Primary Product Image" value={form.image} onChange={(val) => setForm({ ...form, image: val })} aspect="square" />
                <ImageUploadField label="Secondary Hover Image" value={form.secondaryImage} onChange={(val) => setForm({ ...form, secondaryImage: val })} aspect="square" />
              </div>

              {(mediaUploadMsg || mediaUploadErr) && (
                <div className="space-y-1.5">
                  {mediaUploadMsg && (
                    <div className="px-3.5 py-2 rounded-xl bg-blue-50 border border-blue-200 text-blue-800 text-[11px] font-semibold">
                      {mediaUploadMsg}
                    </div>
                  )}
                  {mediaUploadErr && (
                    <div className="px-3.5 py-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-semibold">
                      {mediaUploadErr}
                    </div>
                  )}
                </div>
              )}

              {/* Multi-Photo Gallery Uploader */}
              <div className="p-3.5 rounded-2xl bg-[#FAF9F6] dark:bg-white/5 border border-[#E6E2D8] dark:border-white/10 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold">
                    Additional Gallery Photos ({(form.gallery || []).length})
                    <span className="font-normal text-[#6E6D68] ml-1.5">(Auto-sent by AI & shown on product page)</span>
                  </span>
                  <label className="px-3 py-1.5 rounded-full bg-brand-primary text-white text-[11px] font-semibold cursor-pointer inline-flex items-center gap-1.5 hover:opacity-90">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingMedia ? "Uploading..." : "Upload Multiple Photos"}</span>
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      disabled={uploadingMedia}
                      className="hidden"
                      onChange={(e) => {
                        uploadMultipleMedia(e.target.files, "image");
                        e.target.value = "";
                      }}
                    />
                  </label>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Or paste extra image URL (https://...)"
                    value={extraImgUrl}
                    onChange={(e) => setExtraImgUrl(e.target.value)}
                    className="flex-1 min-w-0 px-3 py-1.5 rounded-xl bg-white dark:bg-[#16181D] border border-[#E6E2D8] dark:border-white/10"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const clean = extraImgUrl.trim();
                      if (!clean) return;
                      setForm((prev) => ({
                        ...prev,
                        gallery: Array.from(new Set([...(prev.gallery || []), clean])).slice(0, 12),
                      }));
                      setExtraImgUrl("");
                    }}
                    className="px-3 py-1.5 rounded-xl bg-stone-200 dark:bg-white/15 font-semibold"
                  >
                    + Add URL
                  </button>
                </div>

                {(form.gallery || []).length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {form.gallery.map((imgUrl, idx) => (
                      <div key={idx} className="relative w-16 h-16 rounded-xl overflow-hidden border border-[#E6E2D8] bg-white group">
                        <img src={imgUrl} alt={`Gallery ${idx + 1}`} className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              gallery: prev.gallery.filter((_, i) => i !== idx),
                            }))
                          }
                          className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-rose-600 text-white flex items-center justify-center shadow"
                          title="Remove photo"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Multi-Video Uploader + Weight/Unit */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-8 p-3.5 rounded-2xl bg-[#FAF9F6] dark:bg-white/5 border border-[#E6E2D8] dark:border-white/10 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold">
                      Product Videos ({(form.videos || []).length})
                      <span className="font-normal text-[#6E6D68] ml-1">(MP4/WebM or Link)</span>
                    </span>
                    <label className="px-3 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold cursor-pointer inline-flex items-center gap-1">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{uploadingMedia ? "Uploading..." : "Upload Video(s)"}</span>
                      <input
                        type="file"
                        multiple
                        accept="video/mp4,video/webm,video/quicktime,video/*"
                        disabled={uploadingMedia}
                        className="hidden"
                        onChange={(e) => {
                          uploadMultipleMedia(e.target.files, "video");
                          e.target.value = "";
                        }}
                      />
                    </label>
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Paste YouTube / Facebook / MP4 video URL..."
                      value={extraVideoUrl}
                      onChange={(e) => setExtraVideoUrl(e.target.value)}
                      className="flex-1 min-w-0 px-3 py-1.5 rounded-xl bg-white dark:bg-[#16181D] border border-[#E6E2D8] dark:border-white/10"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const clean = extraVideoUrl.trim();
                        if (!clean) return;
                        setForm((prev) => {
                          const nextVideos = Array.from(new Set([...(prev.videos || []), clean])).slice(0, 6);
                          return { ...prev, videos: nextVideos, videoUrl: nextVideos[0] || "" };
                        });
                        setExtraVideoUrl("");
                      }}
                      className="px-3 py-1.5 rounded-xl bg-stone-200 dark:bg-white/15 font-semibold"
                    >
                      + Add Video
                    </button>
                  </div>

                  {(form.videos || []).length > 0 && (
                    <div className="space-y-1.5 pt-1">
                      {form.videos.map((vUrl, idx) => (
                        <div key={idx} className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-white dark:bg-[#16181D] border text-[11px]">
                          <span className="truncate font-mono text-[#0C0D10] dark:text-white">
                            #{idx + 1}: {vUrl}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setForm((prev) => {
                                const nextVideos = prev.videos.filter((_, i) => i !== idx);
                                return { ...prev, videos: nextVideos, videoUrl: nextVideos[0] || "" };
                              })
                            }
                            className="p-1 text-rose-500 hover:bg-rose-50 rounded shrink-0"
                            title="Remove video"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="sm:col-span-4">
                  <label className="font-semibold block mb-1">Weight (grams) / Unit</label>
                  <div className="flex gap-2">
                    <input type="number" value={form.weightGrams} onChange={(e) => setForm({ ...form, weightGrams: e.target.value })} className="w-24 px-3 py-2 rounded-xl bg-[#FAF9F6] dark:bg-white/5 border border-[#E6E2D8] dark:border-white/10" />
                    <input type="text" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-[#FAF9F6] dark:bg-white/5 border border-[#E6E2D8] dark:border-white/10" />
                  </div>
                </div>
              </div>

              {/* Variants Builder */}
              <div className="p-3.5 rounded-2xl bg-[#FAF9F6] dark:bg-white/5 border border-[#E6E2D8] dark:border-white/10 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold flex items-center gap-1.5"><Tag className="w-3.5 h-3.5 text-brand-accent" /> Color & Size Variants ({form.variants.length})</span>
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, variants: [...form.variants, { color: "Black", size: "L", stock: 10, priceOverride: "", sku: "" }] })}
                    className="px-2.5 py-1 rounded-lg bg-brand-primary text-white text-[10px] font-semibold"
                  >
                    + Add Variant
                  </button>
                </div>
                {form.variants.map((v, idx) => (
                  <div key={idx} className="grid grid-cols-5 gap-2">
                    <input placeholder="Color" value={v.color || ""} onChange={(e) => { const next = [...form.variants]; next[idx].color = e.target.value; setForm({ ...form, variants: next }); }} className="px-2 py-1.5 rounded-lg border bg-white dark:bg-[#16181D]" />
                    <input placeholder="Size" value={v.size || ""} onChange={(e) => { const next = [...form.variants]; next[idx].size = e.target.value; setForm({ ...form, variants: next }); }} className="px-2 py-1.5 rounded-lg border bg-white dark:bg-[#16181D]" />
                    <input type="number" placeholder="Price" value={v.priceOverride || ""} onChange={(e) => { const next = [...form.variants]; next[idx].priceOverride = e.target.value; setForm({ ...form, variants: next }); }} className="px-2 py-1.5 rounded-lg border bg-white dark:bg-[#16181D]" />
                    <input type="number" placeholder="Stock" value={v.stock ?? 0} onChange={(e) => { const next = [...form.variants]; next[idx].stock = e.target.value; setForm({ ...form, variants: next }); }} className="px-2 py-1.5 rounded-lg border bg-white dark:bg-[#16181D]" />
                    <button type="button" onClick={() => setForm({ ...form, variants: form.variants.filter((_, i) => i !== idx) })} className="text-rose-500 font-bold">Remove</button>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold block mb-1">Full Description</label>
                  <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-[#FAF9F6] dark:bg-white/5 border border-[#E6E2D8] dark:border-white/10" />
                </div>
                <div className="space-y-2">
                  <label className="font-semibold block">SEO Title & Meta Description</label>
                  <input type="text" placeholder="SEO Title" value={form.seoTitle} onChange={(e) => setForm({ ...form, seoTitle: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-[#FAF9F6] dark:bg-white/5 border border-[#E6E2D8] dark:border-white/10" />
                  <textarea rows={2} placeholder="SEO Meta Description" value={form.metaDescription} onChange={(e) => setForm({ ...form, metaDescription: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-[#FAF9F6] dark:bg-white/5 border border-[#E6E2D8] dark:border-white/10" />
                </div>
              </div>

              {productModalError && (
                <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 font-semibold">
                  {productModalError}
                </div>
              )}

              <div className="flex justify-end gap-2.5 pt-3 border-t border-[#E6E2D8] dark:border-white/10">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 rounded-full border border-[#E6E2D8] font-semibold">Cancel</button>
                <button type="submit" disabled={isSavingProduct} className="px-6 py-2.5 rounded-full bg-brand-primary text-white font-semibold inline-flex items-center gap-1.5 disabled:opacity-60">
                  <Check className="w-4 h-4 text-brand-accentBright" /> {isSavingProduct ? "Saving..." : "Save Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* BULK IMPORT MODAL */}
      {isImportOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleBulkImport} className="bg-white dark:bg-[#16181D] rounded-3xl max-w-lg w-full p-6 space-y-4 text-xs">
            <div className="flex justify-between items-center">
              <h3 className="font-editorial text-lg font-bold">Bulk CSV Import</h3>
              <button type="button" onClick={() => setIsImportOpen(false)}><X className="w-5 h-5" /></button>
            </div>
            <p className="text-[#6E6D68]">Format per line: <code className="font-mono">Name, BengaliName, Category, Price, CostPrice, Stock, SKU</code></p>
            <textarea
              rows={6}
              required
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder="Wireless Mouse Pro, ওয়্যারলেস মাউস, Electronics & Gadgets, 750, 480, 30, BB-MSE-01"
              className="w-full p-3 rounded-xl bg-[#FAF9F6] dark:bg-white/5 border font-mono"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setIsImportOpen(false)} className="px-4 py-2 rounded-full border">Cancel</button>
              <button type="submit" className="px-5 py-2 rounded-full bg-brand-primary text-white font-semibold">Import Products</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
