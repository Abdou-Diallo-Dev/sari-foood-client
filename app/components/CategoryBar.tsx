"use client";

import { useEffect, useRef, useState } from "react";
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
  selectedFilter: string;
  highlightedCategoryKey: string;
  onSelect: (key: string) => void;
  totalCount: number;
};

export function CategoryBar({
  categories,
  selectedFilter,
  highlightedCategoryKey,
  onSelect,
  totalCount,
}: CategoryBarProps) {
  const [stickyTop, setStickyTop] = useState(72);
  const [isStuck, setIsStuck] = useState(false);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const btnRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  // Suit exactement la hauteur du header sticky (desktop & mobile)
  useEffect(() => {
    const header = document.getElementById("sari-header");
    if (!header) return;

    const updateHeight = () => {
      setStickyTop(header.offsetHeight);
    };
    updateHeight();

    const ro = new ResizeObserver(updateHeight);
    ro.observe(header);
    window.addEventListener("resize", updateHeight);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", updateHeight);
    };
  }, []);

  // Détecte quand la barre est collée en haut pour appliquer le fond flouté + ombre douce
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        setIsStuck(!entry.isIntersecting);
      },
      { rootMargin: `-${stickyTop + 1}px 0px 0px 0px`, threshold: 0 },
    );
    io.observe(sentinel);
    return () => io.disconnect();
  }, [stickyTop]);

  // Centre doucement la pilule active dans la barre horizontale au scroll ou au clic
  // (ignore le tout premier rendu pour laisser "Tout le menu" visible sur mobile)
  const isFirstRenderRef = useRef(true);
  const scrollTargetKey = selectedFilter === "all" ? highlightedCategoryKey : selectedFilter;
  useEffect(() => {
    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false;
      return;
    }
    if (!scrollTargetKey) return;
    btnRefs.current[scrollTargetKey]?.scrollIntoView({
      behavior: "smooth",
      inline: "center",
      block: "nearest",
    });
  }, [scrollTargetKey]);

  const isAllSelected = selectedFilter === "all";

  return (
    <>
      <div ref={sentinelRef} aria-hidden="true" className="-mb-3 -mt-6 h-px w-full" />
      <div
        style={{ top: `${stickyTop}px` }}
        className={`sticky z-20 -mx-4 px-4 transition-all duration-200 sm:-mx-6 sm:px-6 ${
          isStuck
            ? "border-b border-line/80 bg-[#FFFDF9]/90 py-2.5 backdrop-blur-md shadow-[0_8px_24px_-6px_rgba(255,107,0,0.12)]"
            : "bg-transparent py-1"
        }`}
      >
        <nav
          aria-label="Catégories du menu"
          className="no-scrollbar flex items-center gap-2.5 overflow-x-auto py-1"
        >
          {/* Option Tout le menu */}
          <motion.button
            ref={(el) => {
              btnRefs.current["all"] = el;
            }}
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => onSelect("all")}
            className={`relative flex shrink-0 items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-bold transition-all ${
              isAllSelected
                ? "border border-orange/40 bg-orange/10 text-orange shadow-sm"
                : "border border-line bg-surface text-ink-soft shadow-sm hover:border-orange/40 hover:text-ink"
            }`}
          >
            <span className="relative z-10 text-base leading-none">✨</span>
            <span className="relative z-10">Tout le menu</span>
            <span
              className={`relative z-10 rounded-full px-2 py-0.5 text-[11px] font-extrabold ${
                isAllSelected ? "bg-orange text-white" : "bg-paper text-ink-soft"
              }`}
            >
              {totalCount}
            </span>
          </motion.button>

          {categories.map((cat) => {
            const meta = getCategoryMeta(cat.nom, cat.pole);
            const isActive = isAllSelected
              ? highlightedCategoryKey === cat.key
              : selectedFilter === cat.key;
            return (
              <motion.button
                key={cat.key}
                ref={(el) => {
                  btnRefs.current[cat.key] = el;
                }}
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
    </>
  );
}
