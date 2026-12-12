"use client";

import { motion } from "framer-motion";
import { Sprout, Droplets, Sun, HeartHandshake, ShieldCheck, ArrowRight } from "lucide-react";

export default function EcoPractices({ practices }) {
  const iconMap = {
    Sprout,
    Droplets,
    Sun,
    HeartHandshake
  };

  return (
    <section id="practices" className="py-28 bg-[#0f2117] text-white relative overflow-hidden">
      
      {/* 21st.dev Ambient Glowing Spheres */}
      <div className="absolute top-0 right-10 w-[600px] h-[600px] bg-[#22c55e]/10 blur-[180px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-[#84cc16]/10 blur-[160px] rounded-full pointer-events-none" />
      
      {/* Subtle grid pattern background */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto mb-20">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md text-[#84cc16] border border-white/10 text-[13px] font-bold uppercase tracking-widest mb-4 shadow-sm"
          >
            <ShieldCheck className="w-4 h-4 text-[#22c55e]" />
            Regenerative Protocol
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="font-editorial text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight mb-5"
          >
            How We Heal the Soil <br />
            <span className="bg-gradient-to-r from-[#84cc16] via-[#22c55e] to-[#4ade80] bg-clip-text text-transparent">
              While Nourishing You
            </span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-[#f8f5ee]/75 text-sm md:text-base leading-relaxed"
          >
            আমরা শুধু ফসল কাটি না, মাটির অণুজীব ও ইকোসিস্টেমকে পুনর্জীবিত করি। আমাদের প্রতিটি প্রক্রিয়া বিশ্বমানের অ্যাগ্রো-ইকোলজিক্যাল স্ট্যান্ডার্ড মেনে পরিচালিত।
          </motion.p>
        </div>

        {/* 4 Interactive Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {practices.map((item, idx) => {
            const Icon = iconMap[item.icon] || Sprout;
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                whileHover={{ y: -8, borderColor: "rgba(132, 204, 22, 0.4)" }}
                className="bg-white/[0.04] backdrop-blur-lg border border-white/10 rounded-[2rem] p-8 transition-all duration-300 flex flex-col justify-between group relative overflow-hidden shadow-xl"
              >
                {/* Glow on hover inside card */}
                <div className="absolute -top-12 -right-12 w-32 h-32 bg-[#22c55e]/15 blur-2xl rounded-full group-hover:scale-150 transition-transform duration-500 pointer-events-none" />

                <div>
                  <div className="w-14 h-14 rounded-2xl bg-white/10 border border-white/10 text-[#84cc16] flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-[#84cc16] group-hover:text-[#0f2117] transition-all duration-300 shadow-inner">
                    <Icon className="w-7 h-7" />
                  </div>

                  <h3 className="font-editorial text-xl font-bold mb-1 text-white group-hover:text-[#84cc16] transition-colors">
                    {item.title}
                  </h3>
                  <h4 className="text-[13px] font-semibold text-[#84cc16] mb-3">
                    {item.bengaliTitle}
                  </h4>
                  <p className="text-[13px] text-[#f8f5ee]/70 leading-relaxed">
                    {item.desc}
                  </p>
                </div>

                <div className="pt-6 mt-6 border-t border-white/10 flex items-center text-[13px] font-bold text-[#84cc16] group-hover:text-white transition-colors">
                  <span>Explore Standard</span>
                  <ArrowRight className="w-3.5 h-3.5 ml-1.5 group-hover:translate-x-1.5 transition-transform" />
                </div>
              </motion.div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
