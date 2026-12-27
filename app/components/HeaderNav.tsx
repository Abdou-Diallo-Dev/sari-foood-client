"use client";

import Link from "next/link";
import { MapPin, Phone, Search, ShoppingBag, Sparkles, X } from "lucide-react";
import { motion } from "framer-motion";
import type { ZoneLivraison } from "@/lib/types";

type HeaderNavProps = {
  recherche: string;
  onRechercheChange: (val: string) => void;
  zonesLivraison: ZoneLivraison[];
  zoneLivraisonId: string;
  onZoneChange: (id: string) => void;
  nombreArticles: number;
  hasPaiementEnAttente: boolean;
};

export function HeaderNav({
  recherche,
  onRechercheChange,
  zonesLivraison,
  zoneLivraisonId,
  onZoneChange,
  nombreArticles,
  hasPaiementEnAttente,
}: HeaderNavProps) {
  const zoneSelectionnee = zonesLivraison.find((z) => z.id === zoneLivraisonId);
  const badgeCount = hasPaiementEnAttente ? Math.max(1, nombreArticles) : nombreArticles;

  return (
    <header
      id="sari-header"
      className="sticky top-0 z-30 border-b border-line/80 bg-surface/90 backdrop-blur-xl shadow-[0_4px_24px_rgba(255,107,0,0.06)]"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:px-6 lg:gap-0 lg:py-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Logo & identité Sari Food */}
          <Link href="/" className="group flex items-center gap-3">
            <motion.div
              whileHover={{ rotate: [-2, 2, 0], scale: 1.04 }}
              transition={{ duration: 0.3 }}
              className="flex h-11 w-14 shrink-0 items-center justify-center rounded-2xl border border-orange/20 bg-white p-1.5 shadow-sm"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/sari-logo.png"
                alt="Logo Sari Food"
                className="h-full w-full object-contain"
              />
            </motion.div>

            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="font-display text-xl font-black tracking-tight sm:text-2xl">
                  <span className="text-[#FF6600]">Sari</span>{" "}
                  <span className="text-[#6BB818]">Food</span>
                </span>
                <span className="hidden items-center gap-1 rounded-full bg-green/10 px-2.5 py-0.5 text-[11px] font-bold text-green sm:inline-flex">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-green" />
                  </span>
                  Ouvert • Livraison rapide
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs font-medium text-ink-soft">
                <span className="inline-flex items-center gap-1 text-orange font-semibold">
                  <Sparkles className="h-3 w-3" />
                  Le goût magique
                </span>
                <span className="sm:hidden inline-flex items-center gap-1 text-green font-bold">
                  • Ouvert
                </span>
              </div>
            </div>
          </Link>

          {/* Barre de recherche (desktop) */}
          <div className="order-3 w-full lg:order-2 lg:mx-4 lg:max-w-md lg:flex-1">
            <div className="relative flex items-center">
              <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-orange" />
              <input
                type="search"
                value={recherche}
                onChange={(e) => onRechercheChange(e.target.value)}
                placeholder="Rechercher un plat, burger, glace..."
                aria-label="Rechercher un plat"
                className="w-full rounded-2xl border border-line bg-paper py-2.5 pl-10 pr-9 text-sm font-medium text-ink placeholder:text-ink-soft/75 outline-none transition focus:border-orange focus:bg-white focus:ring-4 focus:ring-orange/10"
              />
              {recherche && (
                <button
                  type="button"
                  onClick={() => onRechercheChange("")}
                  aria-label="Effacer la recherche"
                  className="absolute right-2.5 flex h-6 w-6 items-center justify-center rounded-full bg-line/70 text-ink-soft transition hover:bg-orange hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Zone de livraison, aide téléphone & Mes commandes */}
          <div className="order-2 flex items-center gap-2 sm:gap-2.5 lg:order-3">
            {/* Sélecteur rapide de zone */}
            {zonesLivraison.length > 0 && (
              <div className="hidden items-center gap-1.5 rounded-2xl border border-line bg-paper px-3 py-2 text-xs font-semibold text-ink transition hover:border-orange/50 xl:flex">
                <MapPin className="h-4 w-4 shrink-0 text-orange" />
                <span className="text-ink-soft">Livré à :</span>
                <select
                  value={zoneLivraisonId}
                  onChange={(e) => onZoneChange(e.target.value)}
                  aria-label="Zone de livraison rapide"
                  className="max-w-[160px] cursor-pointer truncate bg-transparent font-bold text-ink outline-none"
                >
                  <option value="">Mbour (Oncad, Grand...)</option>
                  {zonesLivraison.map((z) => (
                    <option key={z.id} value={z.id}>
                      {z.nom} ({z.frais.toLocaleString("fr-FR")} F)
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Appel rapide */}
            <a
              href="tel:+221779561010"
              className="hidden items-center gap-2 rounded-2xl border border-green/25 bg-green/5 px-3 py-2 text-xs transition hover:border-green/50 hover:bg-green/10 md:flex"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-green text-white shadow-sm">
                <Phone className="h-3.5 w-3.5" />
              </span>
              <div className="flex flex-col leading-tight">
                <span className="text-[10px] font-semibold text-ink-soft">Besoin d&apos;aide ?</span>
                <span className="font-display font-bold text-ink">77 956 10 10</span>
              </div>
            </a>

            {/* Bouton Mes Commandes */}
            <Link
              href="/mes-commandes"
              className="relative inline-flex items-center gap-2 rounded-2xl bg-[#6BB818] px-3.5 py-2.5 text-xs font-bold text-white shadow-[0_8px_20px_-4px_rgba(107,184,24,0.45)] transition hover:bg-[#589C12] active:scale-95 sm:px-4 sm:text-sm"
            >
              <ShoppingBag className="h-4 w-4 text-white" />
              <span className="hidden sm:inline">Mes Commandes</span>
              <span className="sm:hidden">Commandes</span>
              {badgeCount > 0 && (
                <motion.span
                  key={badgeCount}
                  initial={{ scale: 0.6 }}
                  animate={{ scale: 1 }}
                  className="flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1.5 text-[11px] font-black text-[#589C12] shadow-sm"
                >
                  {badgeCount}
                </motion.span>
              )}
            </Link>
          </div>
        </div>

        {/* Barre localisation + téléphone compacte sur mobile/tablette */}
        <div className="flex items-center justify-between gap-2 border-t border-line/60 pt-2 text-xs xl:hidden">
          {zonesLivraison.length > 0 ? (
            <label className="flex min-w-0 flex-1 items-center gap-1.5 font-medium text-ink-soft">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-orange" />
              <span className="shrink-0">Livré à :</span>
              <select
                value={zoneLivraisonId}
                onChange={(e) => onZoneChange(e.target.value)}
                className="min-w-0 flex-1 truncate bg-transparent font-bold text-ink outline-none"
              >
                <option value="">
                  {zoneSelectionnee ? zoneSelectionnee.nom : "Mbour (Oncad, Grand...)"}
                </option>
                {zonesLivraison.map((z) => (
                  <option key={z.id} value={z.id}>
                    {z.nom} — {z.frais.toLocaleString("fr-FR")} F
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <span className="flex items-center gap-1 font-semibold text-ink-soft">
              <MapPin className="h-3.5 w-3.5 text-orange" /> Mbour • Livraison rapide
            </span>
          )}

          <a
            href="tel:+221779561010"
            className="inline-flex shrink-0 items-center gap-1 rounded-full bg-green/10 px-2.5 py-1 font-bold text-green md:hidden"
          >
            <Phone className="h-3 w-3" />
            77 956 10 10
          </a>
        </div>
      </div>
    </header>
  );
}
