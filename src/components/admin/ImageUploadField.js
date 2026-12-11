"use client";

import { useState, useRef } from "react";
import { UploadCloud, Image as ImageIcon, X, Link as LinkIcon, Check, RefreshCw } from "lucide-react";

/**
 * Compress an image file to Base64 Data URL using HTML5 Canvas.
 * Keeps storage light and fast for local client persistence.
 */
function compressImage(file, maxWidth = 850, maxHeight = 850, quality = 0.78, preserveAlpha = false) {
  return new Promise((resolve, reject) => {
    if (!file) return reject(new Error("No file"));
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        if (width > maxWidth || height > maxHeight) {
          if (width / height > maxWidth / maxHeight) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          } else {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");

        const isAlphaAsset = preserveAlpha && (file.type === "image/png" || file.name.toLowerCase().endsWith(".png") || file.name.toLowerCase().endsWith(".ico"));
        const mimeType = isAlphaAsset ? "image/png" : "image/jpeg";

        if (!isAlphaAsset) {
          ctx.fillStyle = "#FFFFFF";
          ctx.fillRect(0, 0, width, height);
        }

        ctx.drawImage(img, 0, 0, width, height);
        try {
          const dataUrl = canvas.toDataURL(mimeType, isAlphaAsset ? undefined : quality);
          resolve(dataUrl);
        } catch (err) {
          resolve(e.target.result);
        }
      };
      img.onerror = () => resolve(e.target.result);
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function ImageUploadField({
  label,
  subLabel,
  value,
  onChange,
  maxDimension = 1000,
  required = false,
  aspect = "auto", // 'square' | 'banner' | 'logo' | 'auto'
  placeholder = "কম্পিউটার বা মোবাইল থেকে ছবি সিলেক্ট করুন"
}) {
  const [isUrlMode, setIsUrlMode] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef(null);

  const processFile = async (file) => {
    if (!file) return;
    const isImage = file.type.startsWith("image/") || file.name.endsWith(".ico");
    if (!isImage) {
      alert("অনুগ্রহ করে একটি ছবি ফাইল নির্বাচন করুন (Please select a valid image file).");
      return;
    }
    setIsProcessing(true);
    try {
      const targetDim = aspect === "logo" ? maxDimension : Math.min(maxDimension, 850);
      const dataUrl = await compressImage(file, targetDim, targetDim, 0.78, aspect === "logo");
      onChange(dataUrl);
    } catch (err) {
      console.error(err);
      alert("ছবি প্রসেস করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleRemove = (e) => {
    e.stopPropagation();
    onChange("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-1.5 text-xs">
      <div className="flex items-center justify-between">
        <label className="block font-bold text-slate-800">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
        
        {/* Toggle between File Upload and URL */}
        <button
          type="button"
          onClick={() => setIsUrlMode(!isUrlMode)}
          className="text-[11px] font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1 hover:underline"
        >
          {isUrlMode ? (
            <>
              <UploadCloud className="w-3 h-3" />
              <span>ফাইল আপলোড করুন</span>
            </>
          ) : (
            <>
              <LinkIcon className="w-3 h-3" />
              <span>বা URL দিন</span>
            </>
          )}
        </button>
      </div>

      {subLabel && (
        <p className="text-[11px] text-gray-500 leading-tight">{subLabel}</p>
      )}

      {/* URL INPUT MODE */}
      {isUrlMode ? (
        <div className="relative">
          <input
            type="url"
            value={value || ""}
            onChange={(e) => onChange(e.target.value)}
            placeholder="https://example.com/image.png"
            required={required}
            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:border-blue-600 bg-white"
          />
          {value && (
            <button
              type="button"
              onClick={() => onChange("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-500"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      ) : (
        /* DIRECT FILE UPLOAD MODE */
        <div className="space-y-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,.ico"
            onChange={handleFileChange}
            className="hidden"
          />

          {value ? (
            /* PREVIEW OF UPLOADED IMAGE */
            <div className="relative group border border-gray-200 rounded-2xl p-2.5 bg-slate-50 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 overflow-hidden">
                <div
                  className={`relative rounded-xl overflow-hidden bg-white border border-gray-200 flex items-center justify-center shrink-0 ${
                    aspect === "square"
                      ? "w-12 h-12"
                      : aspect === "banner"
                      ? "w-24 h-14"
                      : "w-16 h-12"
                  }`}
                >
                  <img
                    src={value}
                    alt="Uploaded preview"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="truncate">
                  <div className="flex items-center gap-1.5 text-emerald-700 font-bold text-[11px]">
                    <Check className="w-3.5 h-3.5" />
                    <span>ছবি আপলোড সম্পন্ন</span>
                  </div>
                  <span className="text-[10px] text-gray-400 block truncate">
                    {value.startsWith("data:") ? "সরাসরি ফাইল আপলোড (Base64)" : value}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-2.5 py-1.5 rounded-lg bg-white border border-gray-300 text-slate-700 font-bold hover:bg-gray-100 flex items-center gap-1 text-[11px] shadow-xs"
                >
                  <RefreshCw className="w-3 h-3 text-blue-600" />
                  <span>পরিবর্তন</span>
                </button>
                <button
                  type="button"
                  onClick={handleRemove}
                  className="p-1.5 rounded-lg bg-white border border-gray-300 text-gray-500 hover:text-red-600 hover:bg-red-50 text-[11px] shadow-xs"
                  title="মুছে ফেলুন"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            /* UPLOAD DROPZONE BUTTON */
            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-2xl p-4 text-center cursor-pointer transition-all ${
                isDragging
                  ? "border-blue-600 bg-blue-50/70"
                  : "border-gray-300 hover:border-blue-500 bg-white hover:bg-blue-50/20"
              }`}
            >
              <div className="flex flex-col items-center justify-center gap-1.5">
                <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shadow-xs">
                  {isProcessing ? (
                    <RefreshCw className="w-5 h-5 animate-spin" />
                  ) : (
                    <UploadCloud className="w-5 h-5" />
                  )}
                </div>
                <div>
                  <span className="font-bold text-slate-800 block text-xs">
                    {isProcessing ? "ছবি প্রসেস করা হচ্ছে..." : placeholder}
                  </span>
                  <span className="text-[10px] text-gray-400 mt-0.5 block">
                    ক্লিক করুন অথবা ফাইল ড্র্যাগ করে ছেড়ে দিন (PNG, JPG, WebP, ICO)
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
