"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Phone, RotateCcw, Search, ShoppingBag, Ticket } from "lucide-react";
import { lireClientInfo } from "@/lib/client-info";
import { ecrirePanierPrefill } from "@/lib/panier-prefill";
import { ecrirePaiementEnAttente } from "@/lib/paiement-en-attente";
import { obtenirSoldePoints, verifierPaiementEnAttente } from "../actions";
import { rechercherCommandes, type CommandeHistorique } from "./actions";

const LABELS_STATUT: Record<
  CommandeHistorique["statut"],
  { label: string; badge: string; dot: string }
> = {
  payee: {
    label: "Confirmée",
    badge: "bg-green/10 text-green border-green/20",
    dot: "bg-green",
  },
  en_attente: {
    label: "En attente",
    badge: "bg-orange/10 text-orange border-orange/20",
    dot: "bg-orange",
  },
  echouee: {
    label: "Échouée",
    badge: "bg-red-50 text-red-600 border-red-200",
    dot: "bg-red-500",
  },
  expiree: {
    label: "Expirée",
    badge: "bg-paper text-ink-soft border-line",
    dot: "bg-ink-soft",
  },
};

export default function MesCommandesPage() {
  const router = useRouter();
  const [telephone, setTelephone] = useState("");
  const [commandes, setCommandes] = useState<CommandeHistorique[] | null>(null);
  const [soldePoints, setSoldePoints] = useState<number | null>(null);
  const [isPending, startTransition] = useTransition();

  function commanderANouveau(commande: CommandeHistorique) {
    ecrirePanierPrefill(commande.panier);
    router.push("/");
  }

  function poursuivreCommande(commande: CommandeHistorique) {
    startTransition(async () => {
      const res = await verifierPaiementEnAttente(commande.id);
      if (res.enAttente && res.urlReprise) {
        ecrirePaiementEnAttente(commande.id);
        router.push(res.urlReprise);
        return;
      }
      setCommandes(await rechercherCommandes(telephone));
    });
  }

  useEffect(() => {
    const info = lireClientInfo();
    if (info?.telephone) {
      setTelephone(info.telephone);
      startTransition(async () => {
        setCommandes(await rechercherCommandes(info.telephone));
        setSoldePoints(await obtenirSoldePoints(info.telephone));
      });
    }
  }, []);

  function rechercher() {
    startTransition(async () => {
      setCommandes(await rechercherCommandes(telephone));
      setSoldePoints(await obtenirSoldePoints(telephone));
    });
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-2xl flex-col gap-6 px-4 py-6 sm:py-8">
      <header className="flex items-center justify-between gap-3 rounded-3xl border border-line bg-surface px-5 py-4 shadow-warm">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FF6B00] to-[#F59E0B] text-white shadow-sm">
            <ShoppingBag className="h-5 w-5" />
          </span>
          <div>
            <h1 className="font-display text-xl font-black text-ink sm:text-2xl">
              Mes commandes
            </h1>
            <p className="text-xs font-medium text-ink-soft">Historique et points fidélité</p>
          </div>
        </div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-2xl border border-line bg-paper px-3.5 py-2 text-xs font-bold text-ink transition hover:border-orange hover:text-orange"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Menu
        </Link>
      </header>

      <div className="flex gap-2 rounded-3xl border border-line bg-surface p-3 shadow-warm">
        <label className="relative flex min-w-0 flex-1 items-center">
          <Phone className="pointer-events-none absolute left-3.5 h-4 w-4 text-orange" />
          <input
            value={telephone}
            onChange={(e) => setTelephone(e.target.value)}
            placeholder="Votre numéro de téléphone (ex: 77 956...)"
            type="tel"
            className="w-full rounded-2xl border border-line bg-paper py-2.5 pl-10 pr-3 text-sm font-medium text-ink outline-none transition focus:border-orange focus:bg-white"
          />
        </label>
        <button
          onClick={rechercher}
          disabled={!telephone.trim() || isPending}
          className="inline-flex items-center gap-1.5 rounded-2xl bg-gradient-to-r from-[#FF6B00] to-[#FF8A00] px-5 py-2.5 text-sm font-bold text-white shadow-glow transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Search className="h-4 w-4" />
          <span>{isPending ? "Recherche..." : "Voir"}</span>
        </button>
      </div>

      {soldePoints !== null && soldePoints > 0 && (
        <div className="rounded-3xl border border-green/30 bg-gradient-to-r from-green/10 to-amber-50/50 px-5 py-3.5 text-sm font-extrabold text-green shadow-sm">
          🎁 Solde de points fidélité : {soldePoints} point{soldePoints > 1 ? "s" : ""} disponible
          {soldePoints > 1 ? "s" : ""}
        </div>
      )}

      {commandes === null ? (
        <div className="rounded-3xl border border-line bg-surface p-8 text-center text-sm font-medium text-ink-soft shadow-warm">
          Entrez le numéro utilisé lors de vos commandes pour retrouver votre historique et vos
          points fidélité.
        </div>
      ) : commandes.length === 0 ? (
        <div className="rounded-3xl border border-line bg-surface p-8 text-center text-sm font-medium text-ink-soft shadow-warm">
          Aucune commande trouvée pour ce numéro.
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {commandes.map((c) => {
            const statut = LABELS_STATUT[c.statut];
            const date = new Date(c.created_at);
            return (
              <li
                key={c.id}
                className="flex flex-col gap-3 rounded-3xl border border-line bg-surface p-4 shadow-warm"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${statut.dot}`} />
                    <div>
                      <p className="font-display text-base font-extrabold text-ink">
                        {c.numero ? `Commande n°${c.numero}` : "Commande"}
                      </p>
                      <p className="text-xs font-medium text-ink-soft">
                        {date.toLocaleDateString("fr-FR")} à{" "}
                        {date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className="font-display text-base font-black text-orange">
                      {c.total.toLocaleString("fr-FR")} F CFA
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${statut.badge}`}
                    >
                      {statut.label}
                    </span>
                  </div>
                </div>

                {c.adresseLivraison && (
                  <p className="rounded-2xl bg-paper px-3 py-2 text-xs font-medium text-ink-soft">
                    📍 Livraison : {c.adresseLivraison}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-3 border-t border-line pt-3">
                  {c.statut === "en_attente" && (
                    <button
                      onClick={() => poursuivreCommande(c)}
                      disabled={isPending}
                      className="rounded-xl bg-orange px-3 py-1.5 text-xs font-bold text-white shadow-sm transition hover:brightness-105 disabled:opacity-50"
                    >
                      Poursuivre le paiement →
                    </button>
                  )}
                  <button
                    onClick={() => commanderANouveau(c)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-orange/10 px-3 py-1.5 text-xs font-bold text-orange transition hover:bg-orange hover:text-white"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Commander à nouveau
                  </button>
                  {c.statut === "payee" && (
                    <Link
                      href={`/commande/${c.id}/ticket`}
                      target="_blank"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-line px-3 py-1.5 text-xs font-bold text-ink-soft transition hover:border-orange hover:text-orange"
                    >
                      <Ticket className="h-3.5 w-3.5" />
                      Ticket
                    </Link>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
