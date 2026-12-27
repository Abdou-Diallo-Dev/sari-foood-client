"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  Clock,
  Gift,
  Home,
  MapPin,
  Minus,
  Phone,
  Plus,
  Rocket,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  User,
} from "lucide-react";
import type { ModePaiement, ProduitMenu, ZoneLivraison } from "@/lib/types";

export type LignePanierAffichee = {
  cle: string;
  produit_id: string;
  quantite: number;
  avecPoints?: boolean;
};

type CartSidebarProps = {
  lignes: LignePanierAffichee[];
  produits: ProduitMenu[];
  zonesLivraison: ZoneLivraison[];
  zoneLivraisonId: string;
  onZoneChange: (id: string) => void;
  clientNom: string;
  onNomChange: (val: string) => void;
  clientTelephone: string;
  onTelephoneChange: (val: string) => void;
  adresseLivraison: string;
  onAdresseChange: (val: string) => void;
  modePaiement: ModePaiement;
  onModePaiementChange: (mode: ModePaiement) => void;
  sousTotal: number;
  fraisLivraison: number;
  total: number;
  pointsEngages: number;
  pointsRestants: number;
  nombreArticles: number;
  onChangerQuantite: (cle: string, delta: number) => void;
  onSupprimerLigne: (cle: string) => void;
  onPayer: () => void;
  isPending: boolean;
  message: string | null;
};

export function CartSidebar({
  lignes,
  produits,
  zonesLivraison,
  zoneLivraisonId,
  onZoneChange,
  clientNom,
  onNomChange,
  clientTelephone,
  onTelephoneChange,
  adresseLivraison,
  onAdresseChange,
  modePaiement,
  onModePaiementChange,
  sousTotal,
  fraisLivraison,
  total,
  pointsEngages,
  pointsRestants,
  nombreArticles,
  onChangerQuantite,
  onSupprimerLigne,
  onPayer,
  isPending,
  message,
}: CartSidebarProps) {
  const [promoOuvert, setPromoOuvert] = useState(false);
  const [codePromo, setCodePromo] = useState("");
  const [promoFeedback, setPromoFeedback] = useState<string | null>(null);

  const zoneChoisie = zonesLivraison.find((z) => z.id === zoneLivraisonId);

  function appliquerPromo() {
    if (!codePromo.trim()) return;
    setPromoFeedback(
      "Ce code promo n'est pas actif aujourd'hui — gagnez +1 pt fidélité sur cette commande 🎁",
    );
  }

  return (
    <aside
      id="panier-panel"
      className="flex h-fit scroll-mt-24 flex-col gap-5 rounded-3xl border border-line bg-surface p-5 shadow-warm-lg lg:sticky lg:top-24"
    >
      {/* En-tête du panier */}
      <div className="flex items-center justify-between border-b border-line pb-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FF6B00] to-[#F59E0B] text-white shadow-sm">
            <ShoppingBag className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-display text-lg font-black text-ink">Votre commande 🛒</h2>
            <p className="text-xs font-medium text-ink-soft">
              Prête en quelques minutes
            </p>
          </div>
        </div>

        <motion.span
          key={nombreArticles}
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 }}
          className="rounded-full bg-orange/10 px-3 py-1 font-display text-xs font-extrabold text-orange"
        >
          {nombreArticles} {nombreArticles > 1 ? "articles" : "article"}
        </motion.span>
      </div>

      {/* Corps du panier */}
      {lignes.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-orange/25 bg-paper px-4 py-8 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-orange/15 to-gold/20 text-3xl shadow-inner">
            🧺
          </div>
          <p className="max-w-[240px] text-sm font-semibold leading-relaxed text-ink-soft">
            Votre panier est vide pour l&apos;instant ! Laissez-vous tenter par nos
            spécialités... 😋
          </p>
        </div>
      ) : (
        <ul className="flex max-h-[280px] flex-col gap-2.5 overflow-y-auto pr-1">
          <AnimatePresence initial={false}>
            {lignes.map((l) => {
              const p = produits.find((prod) => prod.id === l.produit_id);
              if (!p) return null;
              return (
                <motion.li
                  key={l.cle}
                  layout
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12, height: 0 }}
                  className="flex items-center justify-between gap-2.5 rounded-2xl border border-line/80 bg-paper p-2.5"
                >
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-bold text-ink">
                      {p.nom}
                      {l.avecPoints && (
                        <span className="ml-1.5 rounded-full bg-green/15 px-2 py-0.5 text-[10px] font-extrabold text-green">
                          points
                        </span>
                      )}
                    </div>
                    <div className="text-xs font-bold text-orange">
                      {l.avecPoints
                        ? `${(p.coutPoints ?? 0) * l.quantite} pts`
                        : `${(p.prix * l.quantite).toLocaleString("fr-FR")} F CFA`}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <div className="flex items-center gap-1 rounded-xl border border-line bg-white p-0.5">
                      <button
                        type="button"
                        onClick={() => onChangerQuantite(l.cle, -1)}
                        aria-label={`Diminuer ${p.nom}`}
                        className="flex h-6 w-6 items-center justify-center rounded-lg text-ink-soft transition hover:bg-orange/10 hover:text-orange"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-4 text-center text-xs font-black text-ink">
                        {l.quantite}
                      </span>
                      <button
                        type="button"
                        onClick={() => onChangerQuantite(l.cle, 1)}
                        disabled={l.avecPoints && (p.coutPoints ?? 0) > pointsRestants}
                        aria-label={`Augmenter ${p.nom}`}
                        className="flex h-6 w-6 items-center justify-center rounded-lg text-ink-soft transition hover:bg-orange/10 hover:text-orange disabled:cursor-not-allowed disabled:opacity-30"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSupprimerLigne(l.cle)}
                      aria-label={`Supprimer ${p.nom}`}
                      className="flex h-7 w-7 items-center justify-center rounded-xl text-ink-soft/70 transition hover:bg-red-50 hover:text-red-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}

      {/* Code promo optionnel */}
      <div>
        <button
          type="button"
          onClick={() => setPromoOuvert((v) => !v)}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-orange transition hover:underline"
        >
          <Gift className="h-3.5 w-3.5" />
          <span>Ajouter un code promo 🎁</span>
        </button>

        <AnimatePresence>
          {promoOuvert && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="mt-2 flex gap-2">
                <input
                  value={codePromo}
                  onChange={(e) => {
                    setCodePromo(e.target.value);
                    setPromoFeedback(null);
                  }}
                  placeholder="Ex: SARI10"
                  className="min-w-0 flex-1 rounded-xl border border-line bg-paper px-3 py-2 text-xs font-semibold uppercase text-ink outline-none focus:border-orange"
                />
                <button
                  type="button"
                  onClick={appliquerPromo}
                  className="rounded-xl bg-ink px-3 py-2 text-xs font-bold text-white transition hover:bg-orange"
                >
                  Appliquer
                </button>
              </div>
              {promoFeedback && (
                <p className="mt-1.5 text-[11px] font-medium text-amber-700">{promoFeedback}</p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Résumé financier */}
      <div className="flex flex-col gap-2 rounded-2xl bg-paper p-3.5 text-sm">
        <div className="flex items-center justify-between text-ink-soft">
          <span>Sous-total</span>
          <span className="font-bold text-ink">{sousTotal.toLocaleString("fr-FR")} F CFA</span>
        </div>
        {zonesLivraison.length > 0 && (
          <div className="flex items-center justify-between text-ink-soft">
            <span>Frais de livraison</span>
            <span className="font-semibold text-ink">
              {zoneChoisie ? (
                `${fraisLivraison.toLocaleString("fr-FR")} F CFA`
              ) : (
                <span className="text-xs italic text-ink-soft">Calculé selon votre zone</span>
              )}
            </span>
          </div>
        )}
        {pointsEngages > 0 && (
          <div className="flex items-center justify-between text-green">
            <span className="font-semibold">Points fidélité utilisés</span>
            <span className="font-extrabold">-{pointsEngages} pts</span>
          </div>
        )}
        <div className="mt-1 flex items-center justify-between border-t border-line pt-2.5">
          <span className="font-display text-base font-extrabold text-ink">Total</span>
          <span className="font-display text-xl font-black text-orange">
            {total.toLocaleString("fr-FR")} F CFA
          </span>
        </div>
      </div>

      {/* Formulaire de livraison */}
      <div className="flex flex-col gap-2.5">
        <label className="relative flex items-center">
          <User className="pointer-events-none absolute left-3.5 h-4 w-4 text-orange" />
          <input
            value={clientNom}
            onChange={(e) => onNomChange(e.target.value)}
            placeholder="Votre nom complet"
            aria-label="Votre nom complet"
            className="w-full rounded-2xl border border-line bg-paper py-2.5 pl-10 pr-3.5 text-sm font-medium text-ink placeholder:text-ink-soft/75 outline-none transition focus:border-orange focus:bg-white focus:ring-4 focus:ring-orange/10"
          />
        </label>

        <label className="relative flex items-center">
          <Phone className="pointer-events-none absolute left-3.5 h-4 w-4 text-orange" />
          <input
            value={clientTelephone}
            onChange={(e) => onTelephoneChange(e.target.value)}
            placeholder="Numéro de téléphone (ex: 77 956...)"
            aria-label="Numéro de téléphone"
            type="tel"
            className="w-full rounded-2xl border border-line bg-paper py-2.5 pl-10 pr-3.5 text-sm font-medium text-ink placeholder:text-ink-soft/75 outline-none transition focus:border-orange focus:bg-white focus:ring-4 focus:ring-orange/10"
          />
        </label>

        {zonesLivraison.length > 0 && (
          <label className="relative flex items-center">
            <MapPin className="pointer-events-none absolute left-3.5 h-4 w-4 text-orange" />
            <select
              value={zoneLivraisonId}
              onChange={(e) => onZoneChange(e.target.value)}
              aria-label="Zone de livraison"
              className="w-full cursor-pointer rounded-2xl border border-line bg-paper py-2.5 pl-10 pr-3.5 text-sm font-semibold text-ink outline-none transition focus:border-orange focus:bg-white focus:ring-4 focus:ring-orange/10"
            >
              <option value="">Zone de livraison (Oncad, Grand Mbour...)</option>
              {zonesLivraison.map((z) => (
                <option key={z.id} value={z.id}>
                  {z.nom} — {z.frais.toLocaleString("fr-FR")} F CFA
                </option>
              ))}
            </select>
          </label>
        )}

        <label className="relative flex items-center">
          <Home className="pointer-events-none absolute left-3.5 h-4 w-4 text-orange" />
          <input
            value={adresseLivraison}
            onChange={(e) => onAdresseChange(e.target.value)}
            placeholder="Adresse ou repère précis (ex: face boutique...)"
            aria-label="Adresse ou repère précis"
            className="w-full rounded-2xl border border-line bg-paper py-2.5 pl-10 pr-3.5 text-sm font-medium text-ink placeholder:text-ink-soft/75 outline-none transition focus:border-orange focus:bg-white focus:ring-4 focus:ring-orange/10"
          />
        </label>
      </div>

      {/* Mode de paiement local */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-xs font-bold text-ink-soft">
          <span className="inline-flex items-center gap-1">
            <ShieldCheck className="h-3.5 w-3.5 text-green" />
            Paiement mobile sécurisé
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5" role="radiogroup" aria-label="Mode de paiement">
          {/* Wave */}
          <button
            type="button"
            role="radio"
            aria-checked={modePaiement === "wave"}
            onClick={() => onModePaiementChange("wave")}
            className={`relative flex items-center gap-2.5 rounded-2xl border p-3 text-left transition-all ${
              modePaiement === "wave"
                ? "border-[#1DC8FF] bg-[#1DC8FF]/10 shadow-sm ring-2 ring-[#1DC8FF]/25"
                : "border-line bg-paper hover:border-[#1DC8FF]/50"
            }`}
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#1DC8FF] text-sm font-black text-white shadow-sm">
              🐧
            </span>
            <div className="min-w-0">
              <div className="font-display text-xs font-extrabold text-ink">Wave 🧡</div>
              <div className="truncate text-[10px] font-semibold text-ink-soft">Sans frais</div>
            </div>
            {modePaiement === "wave" && (
              <span className="absolute right-2 top-2 flex h-4 w-4 items-center justify-center rounded-full bg-[#1DC8FF] text-white">
                <Check className="h-2.5 w-2.5 stroke-[3]" />
              </span>
            )}
          </button>

          {/* Orange Money */}
          <button
            type="button"
            role="radio"
            aria-checked={modePaiement === "orange_money"}
            onClick={() => onModePaiementChange("orange_money")}
            className={`relative flex items-center gap-2.5 rounded-2xl border p-3 text-left transition-all ${
              modePaiement === "orange_money"
                ? "border-orange bg-orange/10 shadow-sm ring-2 ring-orange/25"
                : "border-line bg-paper hover:border-orange/50"
            }`}
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#FF6B00] to-[#1C1917] text-sm font-black text-white shadow-sm">
              📱
            </span>
            <div className="min-w-0">
              <div className="font-display text-xs font-extrabold text-ink">Orange Money</div>
              <div className="truncate text-[10px] font-semibold text-ink-soft">Rapide & sûr</div>
            </div>
            {modePaiement === "orange_money" && (
              <span className="absolute right-2 top-2 flex h-4 w-4 items-center justify-center rounded-full bg-orange text-white">
                <Check className="h-2.5 w-2.5 stroke-[3]" />
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Bouton de validation massif */}
      <div className="flex flex-col gap-2">
        <motion.button
          type="button"
          whileHover={lignes.length > 0 && !isPending ? { scale: 1.02 } : undefined}
          whileTap={lignes.length > 0 && !isPending ? { scale: 0.97 } : undefined}
          onClick={onPayer}
          disabled={lignes.length === 0 || isPending}
          className="group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-2xl bg-gradient-to-r from-[#FF6B00] via-[#FF8A00] to-[#F59E0B] px-5 py-4 font-display text-base font-black text-white shadow-glow transition disabled:cursor-not-allowed disabled:opacity-45 disabled:shadow-none"
        >
          <Rocket className="h-5 w-5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          <span>
            {isPending
              ? "Préparation de la commande..."
              : `Passer la commande • ${total.toLocaleString("fr-FR")} F CFA`}
          </span>
        </motion.button>

        <p className="flex items-center justify-center gap-1.5 text-center text-[11px] font-semibold text-ink-soft">
          <Clock className="h-3.5 w-3.5 text-green" />
          <span>Livraison estimée : 25-40 min • Confirmation immédiate par SMS</span>
        </p>
      </div>

      {message && (
        <motion.p
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-center text-xs font-bold text-red-600"
        >
          {message}
        </motion.p>
      )}
    </aside>
  );
}
