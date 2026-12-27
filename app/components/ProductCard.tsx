"use client";

import { Minus, Plus } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import type { ProduitMenu } from "@/lib/types";
import { getCategoryMeta, getProductBadge, getProductDescription } from "@/lib/menu-ui";

type ProductCardProps = {
  produit: ProduitMenu;
  index: number;
  quantite: number;
  onAdd: () => void;
  onIncrement: () => void;
  onDecrement: () => void;
};

export function ProductCard({
  produit,
  index,
  quantite,
  onAdd,
  onIncrement,
  onDecrement,
}: ProductCardProps) {
  const badge = getProductBadge(produit, index);
  const description = getProductDescription(produit);
  const categoryMeta = getCategoryMeta(produit.categorie, produit.pole);

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: Math.min(index * 0.03, 0.25) }}
      whileHover={{ y: -4 }}
      className={`group relative flex flex-col overflow-hidden rounded-3xl border bg-surface p-3 transition-all duration-300 ${
        quantite > 0
          ? "border-orange shadow-warm-lg ring-2 ring-orange/15"
          : "border-line shadow-warm hover:border-orange/40 hover:shadow-warm-lg"
      }`}
    >
      {/* Visuel produit */}
      <div
        onClick={onAdd}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onAdd();
          }
        }}
        aria-label={`Ajouter ${produit.nom} au panier`}
        className="relative aspect-[4/3] w-full cursor-pointer overflow-hidden rounded-2xl bg-gradient-to-br from-amber-50 via-orange-50/60 to-paper"
      >
        {produit.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={produit.imageUrl}
            alt={produit.nom}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-1 bg-gradient-to-br from-amber-100/70 via-orange-50 to-amber-50">
            <span className="text-5xl transition-transform duration-300 group-hover:scale-110">
              {categoryMeta.emoji}
            </span>
            <span className="text-[11px] font-bold uppercase tracking-wider text-orange/70">
              Sari Food
            </span>
          </div>
        )}

        {/* Dégradé subtil en bas d'image pour le contraste */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-black/20 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />

        {/* Badge attractivité */}
        {badge && (
          <span
            className={`absolute left-2.5 top-2.5 rounded-full px-2.5 py-1 text-[11px] font-extrabold tracking-tight ${badge.className}`}
          >
            {badge.label}
          </span>
        )}

        {/* Compteur quantité sur image */}
        <AnimatePresence>
          {quantite > 0 && (
            <motion.span
              key={quantite}
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              transition={{ type: "spring", stiffness: 500, damping: 25 }}
              className="absolute right-2.5 top-2.5 flex h-7 min-w-7 items-center justify-center rounded-full bg-gradient-to-r from-[#FF6B00] to-[#FF8A00] px-2 text-xs font-black text-white shadow-md ring-2 ring-white"
            >
              {quantite}
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      {/* Infos produit */}
      <div className="flex flex-1 flex-col justify-between gap-3 px-1 pb-1 pt-3">
        <div>
          <h4 className="font-display text-base font-extrabold leading-snug text-ink line-clamp-1">
            {produit.nom}
          </h4>
          <p className="mt-1 text-xs leading-relaxed text-ink-soft line-clamp-2">{description}</p>
        </div>

        {/* Prix & Action */}
        <div className="flex items-center justify-between gap-2 pt-1">
          <div className="flex flex-col">
            <span className="font-display text-base font-black text-orange sm:text-lg">
              {produit.prix.toLocaleString("fr-FR")}{" "}
              <span className="text-xs font-bold">F CFA</span>
            </span>
          </div>

          {quantite === 0 ? (
            <motion.button
              type="button"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.92 }}
              onClick={onAdd}
              className="inline-flex items-center gap-1.5 rounded-2xl bg-gradient-to-r from-[#FF6B00] to-[#FF8A00] px-3.5 py-2 text-xs font-extrabold text-white shadow-glow transition hover:brightness-105"
            >
              <Plus className="h-4 w-4 stroke-[2.5]" />
              <span>Ajouter</span>
            </motion.button>
          ) : (
            <div className="flex items-center gap-1 rounded-2xl border border-orange/30 bg-orange/5 p-1">
              <motion.button
                type="button"
                whileTap={{ scale: 0.85 }}
                onClick={onDecrement}
                aria-label={`Retirer un ${produit.nom}`}
                className="flex h-7 w-7 items-center justify-center rounded-xl bg-white text-ink shadow-sm transition hover:bg-orange hover:text-white"
              >
                <Minus className="h-3.5 w-3.5 stroke-[2.5]" />
              </motion.button>
              <span className="w-6 text-center font-display text-sm font-black text-orange">
                {quantite}
              </span>
              <motion.button
                type="button"
                whileTap={{ scale: 0.85 }}
                onClick={onIncrement}
                aria-label={`Ajouter un autre ${produit.nom}`}
                className="flex h-7 w-7 items-center justify-center rounded-xl bg-gradient-to-r from-[#FF6B00] to-[#FF8A00] text-white shadow-sm transition hover:brightness-105"
              >
                <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
              </motion.button>
            </div>
          )}
        </div>
      </div>
    </motion.article>
  );
}
