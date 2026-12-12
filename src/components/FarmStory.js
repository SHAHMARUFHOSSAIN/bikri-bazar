"use client";

import { motion } from "framer-motion";
import { CheckCircle2, MapPin, Sparkles, Sprout, ShieldCheck } from "lucide-react";

export default function FarmStory() {
  return (
    <section id="story" className="py-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
      
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 items-center">
        
        {/* Left Column Text */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="lg:col-span-6 space-y-6"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-[#22c55e]/30 text-[#1B3B2B] text-[13px] font-bold uppercase tracking-wider shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-[#d97706]" />
            Soil Biology & Mission
          </div>

          <h2 className="font-editorial text-3xl sm:text-5xl lg:text-6xl font-black text-[#14261C] tracking-tight leading-[1.08]">
            Rooted in Soil. <br />
            <span className="text-[#1B3B2B] underline decoration-[#84cc16] decoration-4">
              Driven by Integrity.
            </span>
          </h2>

          <p className="text-sm md:text-base text-[#1B3B2B]/85 leading-relaxed">
            আলম অ্যাগ্রো যাত্রা শুরু করেছে একটি মৌলিক বিশ্বাস থেকে—খাদ্য হওয়া উচিত জীবনের সুস্থতার ভিত্তি, রোগ সৃষ্টির কারণ নয়। আজ বাজারে অধিকাংশ খাদ্যে ক্ষতিকর রাসায়নিক ও প্রিজারভেটিভের ছড়াছড়ি। 
          </p>

          <p className="text-sm md:text-base text-[#1B3B2B]/85 leading-relaxed">
            আমরা সুন্দরবনের প্রথাগত মৌয়াল এবং বগুড়ার প্রান্তিক কৃষকদের সাথে যৌথভাবে মাটির প্রাণ ফিরিয়ে আনার লড়াই করছি। সম্পূর্ণ কেমিক্যালমুক্ত, কাঠের ঘানিতে ভাঙা তেল এবং খাটি মৌচাকের মধু পৌঁছে দিচ্ছি প্রতিটি সচেতন পরিবারে।
          </p>

          {/* Key Checklist with animation */}
          <div className="space-y-3 pt-3">
            {[
              "কোনো ক্ষতিকর রাসায়নিক কীটনাশক বা গ্রোথ হরমোন নেই",
              "ঐতিহ্যবাহী কাঠের ঘানিতে কোল্ড-প্রেসড তেল নিষ্কাশন",
              "১০০% খাঁটি সুন্দরবনের কাঁচা মধু, কোনো কৃত্রিম হিটিং ছাড়া",
              "সরাসরি কৃষকের বাড়ি ও নিজস্ব খামার থেকে হোম ডেলিভারি",
            ].map((check, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -10 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 * i }}
                className="flex items-center gap-3 bg-white/60 backdrop-blur-sm p-3 rounded-2xl border border-[#E4DCCF]/60"
              >
                <div className="w-6 h-6 rounded-full bg-[#dcfce7] flex items-center justify-center flex-shrink-0">
                  <CheckCircle2 className="w-4 h-4 text-[#16a34a]" />
                </div>
                <span className="text-[13px] md:text-sm font-bold text-[#14261C]">{check}</span>
              </motion.div>
            ))}
          </div>

          <div className="pt-3 flex flex-wrap items-center gap-3 text-[13px] font-bold text-[#1B3B2B]">
            <div className="flex items-center gap-2 bg-white px-4 py-2.5 rounded-full border border-[#E4DCCF] shadow-sm">
              <MapPin className="w-4 h-4 text-[#d97706]" />
              <span>Agro Farm: Bogura & Sundarban Belt</span>
            </div>
            <div className="flex items-center gap-2 bg-white px-4 py-2.5 rounded-full border border-[#E4DCCF] shadow-sm">
              <span className="w-2 h-2 rounded-full bg-[#22c55e] animate-ping" />
              <span>Central Hub: Dhaka, Bangladesh</span>
            </div>
          </div>
        </motion.div>

        {/* Right Column Bento Photo Grid */}
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="lg:col-span-6 grid grid-cols-2 gap-5"
        >
          <div className="space-y-5">
            <motion.div
              whileHover={{ scale: 1.02 }}
              className="rounded-[2.2rem] overflow-hidden shadow-xl aspect-[3/4] border border-[#E4DCCF] relative group"
            >
              <img
                src="https://images.unsplash.com/photo-1592417817098-8f3d6910985b?auto=format&fit=crop&w=600&q=80"
                alt="Agro Farmer Inspecting Organic Crops"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
              <div className="absolute bottom-4 left-4 text-white text-[13px] font-bold">
                Field Inspection
              </div>
            </motion.div>

            <motion.div
              whileHover={{ y: -4 }}
              className="bg-white rounded-[2rem] p-6 border border-[#E4DCCF] shadow-md flex flex-col justify-center"
            >
              <span className="font-editorial text-4xl lg:text-5xl font-black text-[#1B3B2B]">100%</span>
              <span className="text-[13px] font-bold text-[#14261C] mt-1">Chemical-Free Guaranteed</span>
            </motion.div>
          </div>

          <div className="space-y-5 pt-8">
            <motion.div
              whileHover={{ y: -4 }}
              className="bg-[#1B3B2B] text-white rounded-[2rem] p-6 flex flex-col justify-center shadow-xl border border-[#22c55e]/20"
            >
              <span className="font-editorial text-4xl lg:text-5xl font-black text-[#84cc16]">120+</span>
              <span className="text-[13px] font-bold text-[#f8f5ee]/90 mt-1">Dedicated Organic Farmers</span>
            </motion.div>

            <motion.div
              whileHover={{ scale: 1.02 }}
              className="rounded-[2.2rem] overflow-hidden shadow-xl aspect-[3/4] border border-[#E4DCCF] relative group"
            >
              <img
                src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80"
                alt="Fresh Organic Harvest Display"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
              <div className="absolute bottom-4 left-4 text-white text-[13px] font-bold">
                Bio-Packed Goods
              </div>
            </motion.div>
          </div>
        </motion.div>

      </div>

    </section>
  );
}
