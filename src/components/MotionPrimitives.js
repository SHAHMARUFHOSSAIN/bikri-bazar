"use client";

import { motion } from "framer-motion";

export const LUXURY_EASE = [0.22, 1, 0.36, 1];

export function RevealSection({
  children,
  className = "",
  delay = 0,
  y = 24,
  once = true
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, amount: 0.12 }}
      transition={{ duration: 0.65, delay, ease: LUXURY_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerContainer({
  children,
  className = "",
  staggerDelay = 0.06,
  delayChildren = 0.05
}) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.08 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: staggerDelay,
            delayChildren,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className = "" }) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 20 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.55, ease: LUXURY_EASE },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function LuxurySectionHeader({
  eyebrow,
  title,
  subtitle,
  align = "left",
  rightElement = null,
  dark = false
}) {
  const isCenter = align === "center";

  return (
    <RevealSection
      y={18}
      className={`flex flex-col ${
        isCenter
          ? "items-center text-center max-w-2xl mx-auto"
          : "md:flex-row md:items-end justify-between gap-4"
      }`}
    >
      <div className="space-y-2">
        {eyebrow && (
          <div
            className={`inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] ${
              dark ? "text-brand-accentBright" : "text-brand-accent"
            }`}
          >
            <span className="w-5 h-[1px] bg-current opacity-70" />
            <span>{eyebrow}</span>
          </div>
        )}

        <h2
          className={`font-editorial text-2xl sm:text-4xl font-bold tracking-tight leading-[1.12] ${
            dark ? "text-white" : "text-[#0C0D10]"
          }`}
        >
          {title}
        </h2>

        {subtitle && (
          <p
            className={`text-xs sm:text-sm font-normal leading-relaxed max-w-xl ${
              dark ? "text-stone-300" : "text-[#6E6D68]"
            }`}
          >
            {subtitle}
          </p>
        )}
      </div>

      {rightElement && <div className="shrink-0">{rightElement}</div>}
    </RevealSection>
  );
}
