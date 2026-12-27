"use client";

import { motion } from "framer-motion";
import { getCategoryMeta } from "@/lib/menu-ui";

export type CategoryItem = {
  key: string;
  nom: string;
  pole: string;
  count: number;
};

type CategoryBarProps = {
  categories: CategoryItem[];
  activeKey: string;
  onSelect: (key: string) => void;
  totalCount: number;
};

export function CategoryBar({ categories, activeKey, onSelect, totalCount }: CategoryBarProps) {
  return (
    <div className="relative">
      <nav
        aria-label="Catégories du menu"
        className="no-scrollbar flex items-center gap-2.5 overflow-x-auto py-1.5"
      >
        {/* Option Tout afficher */}
        <motion.button
          type="button"
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.96 }}
          onClick={() => onSelect("all")}
          className={`relative flex shrink-0 items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-bold transition-all ${
            activeKey === "all"
              ? "text-white shadow-glow"
              : "border border-line bg-surface text-ink-soft shadow-sm hover:border-orange/40 hover:text-ink"
          }`}
        >
          {activeKey === "all" && (
            <motion.span
              layoutId="activeCategoryBg"
              transition={{ type: "spring", stiffness: 380, damping: 30 }}
              className="absolute inset-0 rounded-2xl bg-gradient-to-r from-[#FF6B00] to-[#FF8A00]"
            />
          )}
          <span className="relative z-10 text-base leading-none">✨</span>
          <span className="relative z-10">Tout le menu</span>
          <span
            className={`relative z-10 rounded-full px-2 py-0.5 text-[11px] font-extrabold ${
              activeKey === "all" ? "bg-white/25 text-white" : "bg-paper text-ink-soft"
            }`}
          >
            {totalCount}
          </span>
        </motion.button>

        {categories.map((cat) => {
          const meta = getCategoryMeta(cat.nom, cat.pole);
          const isActive = activeKey === cat.key;
          return (
            <motion.button
              key={cat.key}
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => onSelect(cat.key)}
              className={`relative flex shrink-0 items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-bold transition-all ${
                isActive
                  ? "text-white shadow-glow"
                  : "border border-line bg-surface text-ink-soft shadow-sm hover:border-orange/40 hover:text-ink"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="activeCategoryBg"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  className="absolute inset-0 rounded-2xl bg-gradient-to-r from-[#FF6B00] to-[#FF8A00]"
                />
              )}
              <span className="relative z-10 text-base leading-none">{meta.emoji}</span>
              <span className="relative z-10">{cat.nom}</span>
              <span
                className={`relative z-10 rounded-full px-2 py-0.5 text-[11px] font-extrabold ${
                  isActive ? "bg-white/25 text-white" : "bg-paper text-ink-soft"
                }`}
              >
                {cat.count}
              </span>
            </motion.button>
          );
        })}
      </nav>
    </div>
  );
}
