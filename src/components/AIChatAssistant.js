"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLanguage } from "../context/LanguageContext";
import { useCMS } from "../context/CMSContext";
import { getWhatsAppUrl } from "../lib/utils";
import { getStoredAttribution } from "../lib/attribution";
import { Sparkles, X, Send, Bot } from "lucide-react";
import WhatsAppIcon from "./WhatsAppIcon";
import { LUXURY_EASE } from "./MotionPrimitives";

function getOrCreateChatSid() {
  if (typeof window === "undefined") return "";
  try {
    let sid = window.localStorage.getItem("bb_web_chat_sid");
    if (!sid) {
      sid = `wc_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
      window.localStorage.setItem("bb_web_chat_sid", sid);
    }
    return sid;
  } catch {
    return "";
  }
}

export default function AIChatAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [inputVal, setInputVal] = useState("");
  const [chatSid, setChatSid] = useState("");
  const { lang } = useLanguage();
  const { siteSettings } = useCMS();
  const messagesEndRef = useRef(null);

  const hotlineDisplay = siteSettings?.hotline || "09612-000777";
  const waSourceNumber = siteSettings?.whatsappNumber || siteSettings?.hotline || "01712000777";
  const storeName = lang === "bn" ? (siteSettings?.siteNameBn || "বিক্রি বাজার") : (siteSettings?.siteName || "Bikri Bazar");
  const waHref = getWhatsAppUrl(
    waSourceNumber,
    lang === "bn"
      ? `আসসালামু আলাইকুম ${storeName}, আমি একটি পণ্য অর্ডার / জানতে চাচ্ছি।`
      : `Hello ${storeName}, I would like to ask about an order or product.`
  );

  const initialBotMessage = lang === "bn"
    ? "আসসালামু আলাইকুম! আমি বিক্রি বাজার AI কনসিয়ার্জ। আজ আপনাকে কীভাবে সাহায্য করতে পারি? সেরা অফার, ডেলিভারি চার্জ বা যেকোনো পণ্য সম্পর্কে জিজ্ঞেস করতে পারেন।"
    : "Welcome to Bikri Bazar Concierge. How may I assist you today? Ask about curated collections, delivery timelines, or order tracking.";

  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: initialBotMessage,
      time: "Just now",
    },
  ]);
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    setChatSid(getOrCreateChatSid());
  }, []);

  useEffect(() => {
    if (!isOpen || !chatSid) return;
    let active = true;
    const syncThread = async () => {
      try {
        const res = await fetch(`/api/chat?sessionId=${encodeURIComponent(chatSid)}`, { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        if (!active || !Array.isArray(data?.messages) || data.messages.length === 0) return;
        setMessages((prev) => {
          if (prev.length - 1 === data.messages.length) return prev;
          return [
            { sender: "bot", text: initialBotMessage, time: "Start" },
            ...data.messages.map((m, idx) => ({
              sender: m.sender,
              text: m.text,
              mediaProducts: prev[idx + 1]?.mediaProducts || [],
              time: new Date(m.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
            })),
          ];
        });
      } catch {}
    };
    syncThread();
    const timer = setInterval(syncThread, 6000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [isOpen, chatSid]);

  const quickPrompts = lang === "bn" ? [
    "আজকের সেরা অফার দেখান",
    "ডেলিভারি চার্জ ও সময় কত?",
    "অর্ডার কীভাবে ট্র্যাক করব?",
    "ক্যাশ অন ডেলিভারি সুবিধা আছে?",
  ] : [
    "Today's curated deals",
    "Delivery fee & timeline",
    "How to track my order",
    "Cash on Delivery policy",
  ];

  const handleSend = async (userText) => {
    const textToSend = (userText || inputVal).trim();
    if (!textToSend || isTyping) return;

    const userMsg = {
      sender: "user",
      text: textToSend,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInputVal("");
    setIsTyping(true);

    try {
      const sid = chatSid || getOrCreateChatSid();
      const attr = getStoredAttribution();
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: textToSend,
          lang,
          sessionId: sid,
          source: attr?.source || "DIRECT",
          history: nextMessages.slice(-6),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (data?.aiPaused && !data?.reply) {
        return;
      }
      const reply =
        data?.reply ||
        (lang === "bn"
          ? `ধন্যবাদ! দ্রুত সহায়তার জন্য হটলাইন ${hotlineDisplay} বা WhatsApp-এ মেসেজ করতে পারেন।`
          : `Thank you! Reach our hotline ${hotlineDisplay} or message us directly on WhatsApp.`);
      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text: reply,
          mediaProducts: Array.isArray(data?.mediaProducts) ? data.mediaProducts : [],
          time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text:
            lang === "bn"
              ? `দুঃখিত, সাময়িক সংযোগ সমস্যা হয়েছে। সরাসরি WhatsApp-এ মেসেজ করুন অথবা কল করুন ${hotlineDisplay}।`
              : `Connection hiccup. Please message us on WhatsApp or call ${hotlineDisplay}.`,
          time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isOpen, isTyping]);

  return (
    <>
      {/* Floating Concierge Controls */}
      {!isOpen && (
        <div className="fixed bottom-[70px] sm:bottom-6 right-2.5 sm:right-6 z-30 flex flex-col items-end gap-2 sm:gap-3 no-print">
          <motion.a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ scale: 1.07 }}
            whileTap={{ scale: 0.95 }}
            className="group relative w-10 h-10 sm:w-14 sm:h-14 rounded-full flex items-center justify-center text-white bg-gradient-to-br from-[#25D366] to-[#128C7E] shadow-[0_10px_24px_-8px_rgba(18,140,126,0.75)] ring-1 ring-white/50 transition-shadow hover:shadow-[0_18px_36px_-10px_rgba(18,140,126,0.9)]"
            title="WhatsApp Order & Chat"
            aria-label="WhatsApp Order & Chat"
          >
            <span
              className="hidden sm:block absolute inset-0 rounded-full bg-[#25D366]/45 animate-ping opacity-25"
              style={{ animationDuration: "2.8s" }}
            />
            <WhatsAppIcon className="relative w-5 h-5 sm:w-7 sm:h-7" />
            <span className="pointer-events-none absolute right-full mr-3 hidden sm:flex items-center whitespace-nowrap rounded-full bg-[#0C0D10] text-white text-[12px] font-semibold px-3.5 py-1.5 opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all shadow-lg">
              {lang === "bn" ? "হোয়াটসঅ্যাপ" : "WhatsApp"}
            </span>
          </motion.a>

          <motion.button
            whileHover={{ scale: 1.07 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsOpen(!isOpen)}
            className="group relative w-10 h-10 sm:w-14 sm:h-14 rounded-full flex items-center justify-center bg-brand-primary text-white shadow-luxury ring-1 sm:ring-2 ring-brand-accent/40 border border-white/15 transition-all"
            aria-label="Toggle AI Assistant"
          >
            <Sparkles className="w-4 h-4 sm:w-6 sm:h-6 text-brand-accentBright" strokeWidth={2} />
            <span className="absolute top-0.5 right-0.5 w-2.5 h-2.5 bg-emerald-400 rounded-full ring-2 ring-brand-primary" />
            <span className="pointer-events-none absolute right-full mr-3 hidden sm:flex items-center whitespace-nowrap rounded-full bg-[#0C0D10] text-white text-[12px] font-semibold px-3.5 py-1.5 opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all shadow-lg">
              {lang === "bn" ? "AI কনসিয়ার্জ" : "AI Concierge"}
            </span>
          </motion.button>
        </div>
      )}

      {/* Chat Modal */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.3, ease: LUXURY_EASE }}
            className="fixed bottom-20 sm:bottom-20 right-3 sm:right-6 z-50 w-[92vw] sm:w-[380px] h-[480px] sm:h-[510px] bg-[#FAF9F6] rounded-3xl shadow-luxury-lg border border-[#E6E2D8] flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="bg-brand-primary p-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-white/10 border border-white/15 flex items-center justify-center text-brand-accentBright">
                  <Bot className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-editorial text-sm font-bold text-white flex items-center gap-1.5">
                    <span>BIKRI BAZAR CONCIERGE</span>
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  </h4>
                  <p className="text-[11px] text-stone-300">
                    {lang === "bn" ? "স্মার্ট শপিং অ্যাসিস্ট্যান্ট" : "AI Client Advisor"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2.5 py-1.5 rounded-full bg-[#153E2F] hover:bg-[#1b4e3b] text-white text-[11px] font-semibold flex items-center gap-1.5 transition-colors"
                  title="Chat directly on WhatsApp"
                >
                  <WhatsAppIcon className="w-3.5 h-3.5 text-[#25D366]" />
                  <span>WhatsApp</span>
                </a>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 rounded-full hover:bg-white/10 text-stone-300 hover:text-white transition-colors"
                  aria-label="Close AI assistant"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 p-4 overflow-y-auto space-y-3 text-[13px]">
              {messages.map((msg, i) => (
                <div
                  key={i}
                  className={`flex gap-2 ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
                >
                  {msg.sender === "bot" && (
                    <div className="w-6 h-6 rounded-full bg-brand-primary text-brand-accentBright flex items-center justify-center shrink-0 mt-0.5">
                      <Bot className="w-3.5 h-3.5" />
                    </div>
                  )}
                  <div
                    className={`max-w-[82%] p-3.5 rounded-2xl leading-relaxed ${
                      msg.sender === "user"
                        ? "bg-brand-primary text-white rounded-br-none"
                        : "bg-white text-[#0C0D10] border border-[#E6E2D8] rounded-bl-none"
                    }`}
                  >
                    <div className="whitespace-pre-line break-words">
                      {String(msg.text || "")
                        .split(/(https?:\/\/[^\s]+)/g)
                        .map((part, idx) =>
                          /^https?:\/\//.test(part) ? (
                            <a
                              key={idx}
                              href={part}
                              className={`underline font-semibold ${
                                msg.sender === "user" ? "text-emerald-200" : "text-emerald-700"
                              }`}
                            >
                              {part}
                            </a>
                          ) : (
                            <span key={idx}>{part}</span>
                          )
                        )}
                    </div>

                    {Array.isArray(msg.mediaProducts) && msg.mediaProducts.length > 0 && (
                      <div className="mt-2.5 space-y-2">
                        {msg.mediaProducts.map((pm) => {
                          const imgs = Array.isArray(pm.images) && pm.images.length > 0 ? pm.images : pm.image ? [pm.image] : [];
                          const vids = Array.isArray(pm.videos) && pm.videos.length > 0
                            ? pm.videos
                            : pm.videoUrl
                              ? [{ url: pm.videoUrl, isDirectVideoFile: pm.isDirectVideoFile }]
                              : [];
                          const directVid = vids.find((v) => v.isDirectVideoFile);
                          const extVid = vids.find((v) => !v.isDirectVideoFile);

                          return (
                            <div
                              key={pm.id}
                              className="rounded-none border border-[#E6E2D8] bg-[#FAF9F6] overflow-hidden text-xs"
                            >
                              {directVid ? (
                                <video
                                  src={directVid.url}
                                  poster={imgs[0] || undefined}
                                  controls
                                  playsInline
                                  preload="metadata"
                                  className="w-full max-h-44 object-cover bg-black"
                                />
                              ) : imgs[0] ? (
                                <a href={`/products/${pm.id}`} className="block">
                                  <img
                                    src={imgs[0]}
                                    alt={pm.name}
                                    className="w-full h-36 object-cover bg-[#F3F1EC]"
                                  />
                                </a>
                              ) : null}

                              {imgs.length > 1 && (
                                <div className="flex gap-1.5 px-2 pt-2 overflow-x-auto no-scrollbar">
                                  {imgs.map((imgUrl, gIdx) => (
                                    <a
                                      key={gIdx}
                                      href={`/products/${pm.id}`}
                                      className="w-12 h-12 rounded-none overflow-hidden border border-[#E6E2D8] shrink-0 bg-white"
                                    >
                                      <img src={imgUrl} alt={`${pm.name} ${gIdx + 1}`} className="w-full h-full object-cover" />
                                    </a>
                                  ))}
                                </div>
                              )}

                              <div className="p-2.5 space-y-1.5">
                                <div className="font-bold text-[#0C0D10] line-clamp-1">
                                  {lang === "bn" ? pm.bengaliName || pm.name : pm.name}
                                </div>
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-bold text-emerald-700 text-[13px]">৳{pm.price}</span>
                                  <div className="flex items-center gap-1.5">
                                    {extVid && (
                                      <a
                                        href={extVid.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="px-2.5 py-1 rounded-full border border-[#E6E2D8] bg-white text-[#0C0D10] font-semibold text-[10px]"
                                      >
                                        {lang === "bn" ? "ভিডিও" : "Video"}
                                      </a>
                                    )}
                                    <a
                                      href={`/products/${pm.id}`}
                                      className="px-3 py-1 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px]"
                                    >
                                      {lang === "bn" ? "অর্ডার করুন →" : "Order →"}
                                    </a>
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    <span
                      className={`text-[9px] block text-right mt-1 ${
                        msg.sender === "user" ? "text-stone-300" : "text-[#6E6D68]"
                      }`}
                    >
                      {msg.time}
                    </span>
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="flex gap-2 justify-start">
                  <div className="w-6 h-6 rounded-full bg-brand-primary text-brand-accentBright flex items-center justify-center shrink-0 mt-0.5">
                    <Bot className="w-3.5 h-3.5" />
                  </div>
                  <div className="px-4 py-2.5 rounded-2xl bg-white border border-[#E6E2D8] text-xs text-[#6E6D68] animate-pulse">
                    {lang === "bn" ? "টাইপ করছে..." : "Typing..."}
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Prompts */}
            <div className="px-3 py-2 bg-white border-t border-[#E6E2D8] flex gap-1.5 overflow-x-auto shrink-0 no-scrollbar">
              {quickPrompts.map((prompt, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(prompt)}
                  className="px-3 py-1 rounded-full bg-[#FAF9F6] border border-[#E6E2D8] hover:border-brand-primary text-[#0C0D10] text-[11px] font-medium whitespace-nowrap transition-colors"
                >
                  {prompt}
                </button>
              ))}
            </div>

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="p-3 bg-white border-t border-[#E6E2D8] flex items-center gap-2"
            >
              <input
                type="text"
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                placeholder={lang === "bn" ? "যেকোনো কিছু লিখুন..." : "Ask concierge anything..."}
                className="flex-1 px-4 py-2.5 rounded-full bg-[#FAF9F6] border border-[#E6E2D8] text-[13px] focus:outline-none focus:border-brand-primary text-[#0C0D10]"
              />
              <button
                type="submit"
                className="p-2.5 rounded-full bg-brand-primary text-white hover:bg-brand-primary/90 transition-all shrink-0"
                aria-label="Send message"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
