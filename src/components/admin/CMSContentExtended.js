"use client";

import { useState, useEffect } from "react";
import { ArrowUp, ArrowDown, Plus, Trash2, Check, FileText, HelpCircle, BookOpen, Menu as MenuIcon } from "lucide-react";
import { useCMS } from "../../context/CMSContext";

export default function CMSContentExtended({ activePanel }) {
  const { homepageSections, cmsPages, faqsList, blogPosts, menus, refreshCMS } = useCMS();
  const [sections, setSections] = useState([]);
  const [pageForm, setPageForm] = useState({ slug: "", titleEn: "", titleBn: "", contentEn: "", contentBn: "" });
  const [faqForm, setFaqForm] = useState({ questionEn: "", questionBn: "", answerEn: "", answerBn: "" });
  const [blogForm, setBlogForm] = useState({ titleEn: "", titleBn: "", excerptEn: "", contentEn: "", coverImage: "", tags: "" });
  const [menuForm, setMenuForm] = useState({ location: "HEADER", labelEn: "", labelBn: "", href: "/products" });
  const [savedNotice, setSavedNotice] = useState("");

  useEffect(() => {
    setSections(homepageSections || []);
  }, [homepageSections]);

  const notify = (msg) => {
    setSavedNotice(msg);
    setTimeout(() => setSavedNotice(""), 2500);
  };

  const moveSection = (idx, dir) => {
    const next = [...sections];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    setSections(next);
  };

  const saveSectionOrder = async () => {
    const res = await fetch("/api/cms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ entity: "sections", sections }),
    });
    if (res.ok) {
      await refreshCMS();
      notify("Homepage section order saved!");
    }
  };

  return (
    <div className="space-y-6 text-xs">
      {savedNotice && (
        <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-semibold flex items-center gap-2">
          <Check className="w-4 h-4" /> {savedNotice}
        </div>
      )}

      {/* DRAG & DROP / REORDER SECTION BUILDER */}
      {activePanel === "sections" && (
        <div className="bg-white dark:bg-[#16181D] p-6 rounded-3xl border space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="font-editorial text-base font-bold">Homepage Section Builder & Ordering</h3>
              <p className="text-[#6E6D68]">Reorder storefront sections or toggle visibility without editing code.</p>
            </div>
            <button onClick={saveSectionOrder} className="px-5 py-2 rounded-full bg-brand-primary text-white font-semibold">
              Save Section Order
            </button>
          </div>
          <div className="space-y-2">
            {sections.map((sec, idx) => (
              <div
                key={sec.sectionKey}
                draggable
                onDragStart={(e) => e.dataTransfer.setData("secIdx", String(idx))}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  const fromIdx = Number(e.dataTransfer.getData("secIdx"));
                  if (Number.isNaN(fromIdx) || fromIdx === idx) return;
                  const next = [...sections];
                  const [moved] = next.splice(fromIdx, 1);
                  next.splice(idx, 0, moved);
                  setSections(next);
                }}
                className="p-3.5 rounded-2xl bg-[#FAF9F6] dark:bg-white/5 border flex items-center justify-between cursor-grab active:cursor-grabbing"
              >
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-brand-primary text-white text-[10px] font-bold flex items-center justify-center">{idx + 1}</span>
                  <div>
                    <div className="font-bold">{sec.titleEn}</div>
                    <div className="text-[10px] text-[#6E6D68]">{sec.titleBn} • Key: {sec.sectionKey}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={sec.isEnabled}
                      onChange={(e) => {
                        const next = [...sections];
                        next[idx] = { ...sec, isEnabled: e.target.checked };
                        setSections(next);
                      }}
                    />
                    <span>Visible</span>
                  </label>
                  <button type="button" onClick={() => moveSection(idx, -1)} className="p-1.5 rounded-lg border"><ArrowUp className="w-3.5 h-3.5" /></button>
                  <button type="button" onClick={() => moveSection(idx, 1)} className="p-1.5 rounded-lg border"><ArrowDown className="w-3.5 h-3.5" /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* DYNAMIC PAGES (PRIVACY, TERMS, CUSTOM) */}
      {activePanel === "pages" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const r = await fetch("/api/cms", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ entity: "page", data: pageForm }) });
              if (r.ok) { await refreshCMS(); setPageForm({ slug: "", titleEn: "", titleBn: "", contentEn: "", contentBn: "" }); notify("CMS page saved!"); }
            }}
            className="lg:col-span-6 bg-white dark:bg-[#16181D] p-6 rounded-3xl border space-y-3"
          >
            <h3 className="font-editorial text-base font-bold flex items-center gap-2"><FileText className="w-4 h-4 text-brand-accent" /> Create / Edit Policy & Custom Page</h3>
            <input required placeholder="Slug (e.g. privacy-policy, terms-conditions)" value={pageForm.slug} onChange={(e) => setPageForm({ ...pageForm, slug: e.target.value })} className="w-full px-3 py-2 rounded-xl border bg-[#FAF9F6] dark:bg-white/5 font-mono" />
            <div className="grid grid-cols-2 gap-2">
              <input required placeholder="Title (English)" value={pageForm.titleEn} onChange={(e) => setPageForm({ ...pageForm, titleEn: e.target.value })} className="px-3 py-2 rounded-xl border bg-[#FAF9F6] dark:bg-white/5" />
              <input placeholder="Title (Bangla)" value={pageForm.titleBn} onChange={(e) => setPageForm({ ...pageForm, titleBn: e.target.value })} className="px-3 py-2 rounded-xl border bg-[#FAF9F6] dark:bg-white/5" />
            </div>
            <textarea rows={4} required placeholder="Content (English)" value={pageForm.contentEn} onChange={(e) => setPageForm({ ...pageForm, contentEn: e.target.value })} className="w-full px-3 py-2 rounded-xl border bg-[#FAF9F6] dark:bg-white/5" />
            <textarea rows={3} placeholder="Content (Bangla)" value={pageForm.contentBn} onChange={(e) => setPageForm({ ...pageForm, contentBn: e.target.value })} className="w-full px-3 py-2 rounded-xl border bg-[#FAF9F6] dark:bg-white/5" />
            <button type="submit" className="px-6 py-2.5 rounded-full bg-brand-primary text-white font-semibold">Save CMS Page</button>
          </form>

          <div className="lg:col-span-6 space-y-3">
            {cmsPages.map((pg) => (
              <div key={pg.id} className="p-4 rounded-2xl bg-white dark:bg-[#16181D] border flex justify-between items-center">
                <div>
                  <strong>{pg.titleEn}</strong> ({pg.titleBn})
                  <div className="text-[10px] font-mono text-brand-accent">/pages/{pg.slug}</div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => setPageForm(pg)} className="px-3 py-1 rounded-lg border font-semibold">Edit</button>
                  <button onClick={async () => { await fetch("/api/cms", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ entity: "page", action: "delete", data: { id: pg.id } }) }); refreshCMS(); }} className="text-rose-500"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* FAQS */}
      {activePanel === "faqs" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const r = await fetch("/api/cms", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ entity: "faq", data: faqForm }) });
              if (r.ok) { await refreshCMS(); setFaqForm({ questionEn: "", questionBn: "", answerEn: "", answerBn: "" }); notify("FAQ item saved!"); }
            }}
            className="lg:col-span-5 bg-white dark:bg-[#16181D] p-6 rounded-3xl border space-y-3 h-fit"
          >
            <h3 className="font-editorial text-base font-bold flex items-center gap-2"><HelpCircle className="w-4 h-4 text-brand-accent" /> Add FAQ Item</h3>
            <input required placeholder="Question (English)" value={faqForm.questionEn} onChange={(e) => setFaqForm({ ...faqForm, questionEn: e.target.value })} className="w-full px-3 py-2 rounded-xl border bg-[#FAF9F6] dark:bg-white/5" />
            <input placeholder="Question (Bangla)" value={faqForm.questionBn} onChange={(e) => setFaqForm({ ...faqForm, questionBn: e.target.value })} className="w-full px-3 py-2 rounded-xl border bg-[#FAF9F6] dark:bg-white/5" />
            <textarea rows={3} required placeholder="Answer (English)" value={faqForm.answerEn} onChange={(e) => setFaqForm({ ...faqForm, answerEn: e.target.value })} className="w-full px-3 py-2 rounded-xl border bg-[#FAF9F6] dark:bg-white/5" />
            <textarea rows={2} placeholder="Answer (Bangla)" value={faqForm.answerBn} onChange={(e) => setFaqForm({ ...faqForm, answerBn: e.target.value })} className="w-full px-3 py-2 rounded-xl border bg-[#FAF9F6] dark:bg-white/5" />
            <button type="submit" className="px-6 py-2.5 rounded-full bg-brand-primary text-white font-semibold"><Plus className="w-3.5 h-3.5 inline mr-1" /> Add FAQ</button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {faqsList.map((f) => (
              <div key={f.id} className="p-4 rounded-2xl bg-white dark:bg-[#16181D] border flex justify-between gap-3">
                <div>
                  <strong className="block">{f.questionBn || f.questionEn}</strong>
                  <p className="text-[#6E6D68] mt-1">{f.answerBn || f.answerEn}</p>
                </div>
                <button onClick={async () => { await fetch("/api/cms", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ entity: "faq", action: "delete", data: { id: f.id } }) }); refreshCMS(); }} className="text-rose-500 h-fit"><Trash2 className="w-4 h-4" /></button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* BLOG & MENUS */}
      {activePanel === "blog" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const r = await fetch("/api/cms", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ entity: "blog", data: blogForm }) });
              if (r.ok) { await refreshCMS(); setBlogForm({ titleEn: "", titleBn: "", excerptEn: "", contentEn: "", coverImage: "", tags: "" }); notify("Blog article published!"); }
            }}
            className="lg:col-span-6 bg-white dark:bg-[#16181D] p-6 rounded-3xl border space-y-3"
          >
            <h3 className="font-editorial text-base font-bold flex items-center gap-2"><BookOpen className="w-4 h-4 text-brand-accent" /> Publish Blog Article</h3>
            <input required placeholder="Article Title (English)" value={blogForm.titleEn} onChange={(e) => setBlogForm({ ...blogForm, titleEn: e.target.value })} className="w-full px-3 py-2 rounded-xl border bg-[#FAF9F6] dark:bg-white/5" />
            <input placeholder="Article Title (Bangla)" value={blogForm.titleBn} onChange={(e) => setBlogForm({ ...blogForm, titleBn: e.target.value })} className="w-full px-3 py-2 rounded-xl border bg-[#FAF9F6] dark:bg-white/5" />
            <input placeholder="Cover Image URL" value={blogForm.coverImage} onChange={(e) => setBlogForm({ ...blogForm, coverImage: e.target.value })} className="w-full px-3 py-2 rounded-xl border bg-[#FAF9F6] dark:bg-white/5" />
            <input placeholder="Tags (comma separated)" value={blogForm.tags} onChange={(e) => setBlogForm({ ...blogForm, tags: e.target.value })} className="w-full px-3 py-2 rounded-xl border bg-[#FAF9F6] dark:bg-white/5" />
            <textarea rows={4} required placeholder="Full Article Content" value={blogForm.contentEn} onChange={(e) => setBlogForm({ ...blogForm, contentEn: e.target.value })} className="w-full px-3 py-2 rounded-xl border bg-[#FAF9F6] dark:bg-white/5" />
            <button type="submit" className="px-6 py-2.5 rounded-full bg-brand-primary text-white font-semibold">Publish Post</button>
          </form>

          <div className="lg:col-span-6 space-y-4">
            <div className="bg-white dark:bg-[#16181D] p-5 rounded-3xl border space-y-3">
              <strong className="text-sm block">Published Blog Articles ({blogPosts.length})</strong>
              {blogPosts.map((bp) => (
                <div key={bp.id} className="p-3 rounded-xl bg-[#FAF9F6] dark:bg-white/5 flex justify-between items-center">
                  <div>
                    <div className="font-bold">{bp.titleEn}</div>
                    <div className="text-[10px] text-[#6E6D68]">/blog • {bp.tags}</div>
                  </div>
                  <button onClick={async () => { await fetch("/api/cms", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ entity: "blog", action: "delete", data: { id: bp.id } }) }); refreshCMS(); }} className="text-rose-500"><Trash2 className="w-4 h-4" /></button>
                </div>
              ))}
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const r = await fetch("/api/cms", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ entity: "menu", data: menuForm }) });
                if (r.ok) { await refreshCMS(); setMenuForm({ location: "HEADER", labelEn: "", labelBn: "", href: "/products" }); notify("Menu link added!"); }
              }}
              className="bg-white dark:bg-[#16181D] p-5 rounded-3xl border space-y-2.5"
            >
              <strong className="text-sm flex items-center gap-1.5"><MenuIcon className="w-4 h-4 text-brand-accent" /> Custom Navigation Menu Link ({menus.length})</strong>
              <div className="grid grid-cols-2 gap-2">
                <input required placeholder="Label (EN)" value={menuForm.labelEn} onChange={(e) => setMenuForm({ ...menuForm, labelEn: e.target.value })} className="px-3 py-2 rounded-xl border bg-[#FAF9F6] dark:bg-white/5" />
                <input required placeholder="Path (/blog, /pages/privacy-policy)" value={menuForm.href} onChange={(e) => setMenuForm({ ...menuForm, href: e.target.value })} className="px-3 py-2 rounded-xl border bg-[#FAF9F6] dark:bg-white/5" />
              </div>
              <button type="submit" className="px-4 py-2 rounded-full bg-brand-primary text-white font-semibold">Add Menu Item</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
