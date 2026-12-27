"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, SearchX, ShoppingBag, Sparkles } from "lucide-react";
import { creerCommandeEnLigne, obtenirSoldePoints, verifierPaiementEnAttente } from "./actions";
import { type ModePaiement, type ProduitMenu, type ZoneLivraison } from "@/lib/types";
import { lireClientInfo, ecrireClientInfo } from "@/lib/client-info";
import { lirePanierPrefill } from "@/lib/panier-prefill";
import {
  lirePaiementEnAttente,
  ecrirePaiementEnAttente,
  effacerPaiementEnAttente,
} from "@/lib/paiement-en-attente";
import { getCategoryMeta } from "@/lib/menu-ui";
import { HeaderNav } from "./components/HeaderNav";
import { HeroBannerCarousel } from "./components/HeroBannerCarousel";
import { CategoryBar, type CategoryItem } from "./components/CategoryBar";
import { ProductCard } from "./components/ProductCard";
import { CartSidebar } from "./components/CartSidebar";

const POLE_ORDER: Record<ProduitMenu["pole"], number> = {
  fastfood: 0,
  patisserie: 1,
  boulangerie: 2,
};

type LignePanier = { produit_id: string; quantite: number; avecPoints?: boolean };

function cleLigne(produitId: string, avecPoints?: boolean) {
  return avecPoints ? `${produitId}__points` : produitId;
}

export function MenuClient({
  produits,
  zonesLivraison,
}: {
  produits: ProduitMenu[];
  zonesLivraison: ZoneLivraison[];
}) {
  const [panier, setPanier] = useState<Record<string, LignePanier>>({});
  const [clientNom, setClientNom] = useState("");
  const [clientTelephone, setClientTelephone] = useState("");
  const [adresseLivraison, setAdresseLivraison] = useState("");
  const [zoneLivraisonId, setZoneLivraisonId] = useState("");
  const [modePaiement, setModePaiement] = useState<ModePaiement>("wave");
  const [soldePoints, setSoldePoints] = useState(0);
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [urlPaiementEnAttente, setUrlPaiementEnAttente] = useState<string | null>(null);
  const [recherche, setRecherche] = useState("");

  // Construction ordonnée et dédupliquée des catégories issues de Supabase
  const categories = useMemo<CategoryItem[]>(() => {
    const map = new Map<string, CategoryItem>();
    const tries = [...produits].sort(
      (a, b) => (POLE_ORDER[a.pole] ?? 9) - (POLE_ORDER[b.pole] ?? 9),
    );
    for (const p of tries) {
      const nom = p.categorie || p.pole || "Spécialités";
      const key = `${p.pole}::${nom}`;
      const existant = map.get(key);
      if (existant) {
        existant.count += 1;
      } else {
        map.set(key, { key, nom, pole: p.pole, count: 1 });
      }
    }
    return Array.from(map.values());
  }, [produits]);

  // Met Fast-Food au premier plan par défaut (catégorie la plus recommandée)
  const defaultCategoryKey = useMemo(() => {
    const fast = categories.find(
      (c) =>
        c.pole === "fastfood" ||
        c.nom
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .includes("fast"),
    );
    return fast?.key ?? categories[0]?.key ?? "all";
  }, [categories]);

  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [visibleCategoryKey, setVisibleCategoryKey] = useState<string>(defaultCategoryKey);
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});
  const scrollLockUntilRef = useRef<number>(0);

  function handleSelectCategory(key: string) {
    setActiveCategory("all");
    if (key === "all") {
      const firstKey = categories[0]?.key;
      if (firstKey) {
        setVisibleCategoryKey(firstKey);
        scrollLockUntilRef.current = Date.now() + 650;
        sectionRefs.current[firstKey]?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      return;
    }

    setVisibleCategoryKey(key);
    scrollLockUntilRef.current = Date.now() + 650;
    sectionRefs.current[key]?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // Scroll Spy : suit automatiquement la section visible à l'écran dès le chargement
  useEffect(() => {
    if (activeCategory !== "all" || recherche.trim().length > 0) return;
    if (categories.length === 0) return;

    setVisibleCategoryKey((prev) =>
      categories.some((c) => c.key === prev) ? prev : categories[0].key,
    );

    const observer = new IntersectionObserver(
      (entries) => {
        if (Date.now() < scrollLockUntilRef.current) return;
        const visibles = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visibles[0]) {
          const key = visibles[0].target.getAttribute("data-category-key");
          if (key) setVisibleCategoryKey(key);
        }
      },
      { rootMargin: "-22% 0px -60% 0px", threshold: 0 },
    );

    for (const cat of categories) {
      const el = sectionRefs.current[cat.key];
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [activeCategory, categories, recherche]);

  useEffect(() => {
    const enAttente = lirePaiementEnAttente();
    if (!enAttente) return;
    verifierPaiementEnAttente(enAttente.commandeId).then((res) => {
      if (res.enAttente && res.urlReprise) {
        setUrlPaiementEnAttente(res.urlReprise);
      } else {
        effacerPaiementEnAttente();
      }
    });
  }, []);

  useEffect(() => {
    const info = lireClientInfo();
    if (!info) return;
    setClientNom(info.nom);
    setClientTelephone(info.telephone);
    setAdresseLivraison(info.adresse);
  }, []);

  useEffect(() => {
    const prefill = lirePanierPrefill();
    if (!prefill) return;
    setPanier((prev) => {
      const suivant = { ...prev };
      for (const item of prefill) {
        if (!produits.some((p) => p.id === item.produit_id)) continue;
        suivant[item.produit_id] = { produit_id: item.produit_id, quantite: item.quantite };
      }
      return suivant;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- une seule lecture au montage
  }, []);

  useEffect(() => {
    const numero = clientTelephone.trim();
    if (!numero) {
      setSoldePoints(0);
      return;
    }
    const id = setTimeout(() => {
      obtenirSoldePoints(numero).then(setSoldePoints);
    }, 500);
    return () => clearTimeout(id);
  }, [clientTelephone]);

  const rechercheNorm = recherche.trim().toLowerCase();

  // Filtrage dynamique (recherche globale ou catégorie sélectionnée)
  const sectionsAffichees = useMemo(() => {
    if (rechercheNorm) {
      const matches = produits.filter(
        (p) =>
          p.nom.toLowerCase().includes(rechercheNorm) ||
          p.categorie.toLowerCase().includes(rechercheNorm),
      );
      return matches.length > 0
        ? [
            {
              key: "search",
              nom: `Résultats pour « ${recherche.trim()} »`,
              pole: "patisserie",
              items: matches,
              isSearch: true,
            },
          ]
        : [];
    }

    const catsCibles =
      activeCategory === "all"
        ? categories
        : categories.filter((c) => c.key === activeCategory);

    return catsCibles
      .map((cat) => ({
        key: cat.key,
        nom: cat.nom,
        pole: cat.pole,
        items: produits.filter((p) => `${p.pole}::${p.categorie || p.pole || "Spécialités"}` === cat.key),
        isSearch: false,
      }))
      .filter((s) => s.items.length > 0);
  }, [activeCategory, categories, produits, recherche, rechercheNorm]);

  const lignes = Object.entries(panier).map(([cle, ligne]) => ({ cle, ...ligne }));
  const sousTotal = lignes.reduce((s, l) => {
    if (l.avecPoints) return s;
    const p = produits.find((prod) => prod.id === l.produit_id);
    return s + (p?.prix ?? 0) * l.quantite;
  }, 0);
  const pointsEngages = lignes.reduce((s, l) => {
    if (!l.avecPoints) return s;
    const p = produits.find((prod) => prod.id === l.produit_id);
    return s + (p?.coutPoints ?? 0) * l.quantite;
  }, 0);
  const pointsRestants = soldePoints - pointsEngages;
  const zoneChoisie = zonesLivraison.find((z) => z.id === zoneLivraisonId);
  const fraisLivraison = zoneChoisie?.frais ?? 0;
  const total = sousTotal + fraisLivraison;

  function ajouter(p: ProduitMenu) {
    setMessage(null);
    const cle = cleLigne(p.id);
    setPanier((prev) => {
      const existant = prev[cle];
      return { ...prev, [cle]: { produit_id: p.id, quantite: (existant?.quantite ?? 0) + 1 } };
    });
  }

  function echangerAvecPoints(p: ProduitMenu) {
    if (!p.coutPoints || p.coutPoints > pointsRestants) return;
    setMessage(null);
    const cle = cleLigne(p.id, true);
    setPanier((prev) => {
      const existant = prev[cle];
      return {
        ...prev,
        [cle]: { produit_id: p.id, quantite: (existant?.quantite ?? 0) + 1, avecPoints: true },
      };
    });
  }

  function changerQuantite(cle: string, delta: number) {
    setPanier((prev) => {
      const existant = prev[cle];
      if (!existant) return prev;
      const quantite = existant.quantite + delta;
      if (quantite <= 0) {
        const reste = { ...prev };
        delete reste[cle];
        return reste;
      }
      return { ...prev, [cle]: { ...existant, quantite } };
    });
  }

  function supprimerLigne(cle: string) {
    setPanier((prev) => {
      const reste = { ...prev };
      delete reste[cle];
      return reste;
    });
  }

  function payer() {
    setMessage(null);
    if (!clientNom.trim()) return setMessage("Indiquez votre nom complet.");
    if (!clientTelephone.trim()) return setMessage("Indiquez votre numéro de téléphone.");
    if (!adresseLivraison.trim()) return setMessage("Indiquez votre adresse précise de livraison.");
    if (zonesLivraison.length > 0 && !zoneLivraisonId) {
      return setMessage("Choisissez votre zone de livraison.");
    }
    if (lignes.length === 0) return setMessage("Votre panier est vide.");
    if (pointsEngages > soldePoints) return setMessage("Solde de points insuffisant.");

    startTransition(async () => {
      const res = await creerCommandeEnLigne({
        clientNom,
        clientTelephone,
        adresseLivraison,
        zoneLivraisonId: zoneLivraisonId || null,
        modePaiement,
        panier: lignes.map(({ produit_id, quantite, avecPoints }) => ({
          produit_id,
          quantite,
          avecPoints,
        })),
      });
      if (res.error) {
        setMessage(res.error);
      } else if (res.url) {
        ecrireClientInfo({
          nom: clientNom.trim(),
          telephone: clientTelephone.trim(),
          adresse: adresseLivraison.trim(),
        });
        if (res.commandeId) ecrirePaiementEnAttente(res.commandeId);
        window.location.href = res.url;
      }
    });
  }

  const produitsEchangeables = produits.filter((p) => p.coutPoints);
  const nombreArticles = lignes.reduce((s, l) => s + l.quantite, 0);

  return (
    <div className="min-h-screen pb-24 lg:pb-12">
      <HeaderNav
        recherche={recherche}
        onRechercheChange={setRecherche}
        zonesLivraison={zonesLivraison}
        zoneLivraisonId={zoneLivraisonId}
        onZoneChange={setZoneLivraisonId}
        nombreArticles={nombreArticles}
        hasPaiementEnAttente={Boolean(urlPaiementEnAttente)}
      />

      <main className="mx-auto flex max-w-7xl flex-col gap-6 px-4 pt-5 sm:px-6">
        {/* Bandeau reprise paiement en attente */}
        <AnimatePresence>
          {urlPaiementEnAttente && (
            <motion.a
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              href={urlPaiementEnAttente}
              className="flex items-center justify-between gap-3 rounded-2xl border border-orange/30 bg-gradient-to-r from-orange/15 via-gold/10 to-orange/10 px-5 py-3.5 text-sm font-bold text-orange shadow-warm transition hover:brightness-95"
            >
              <span className="flex items-center gap-2">
                <span className="text-lg">⏳</span>
                <span>Vous avez une commande en attente de paiement</span>
              </span>
              <span className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-orange px-3 py-1.5 text-xs font-extrabold text-white shadow-sm">
                Reprendre <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </motion.a>
          )}
        </AnimatePresence>

        {/* Bannière d'accueil avec carrousel d'images */}
        <HeroBannerCarousel />

        {/* Barre horizontale fixe (sticky) des catégories */}
        {categories.length > 0 && !rechercheNorm && (
          <CategoryBar
            categories={categories}
            selectedFilter={activeCategory}
            highlightedCategoryKey={visibleCategoryKey}
            onSelect={handleSelectCategory}
            totalCount={produits.length}
          />
        )}

        {/* Grille principale : 2/3 produits à gauche, 1/3 panier à droite */}
        <div className="grid min-w-0 grid-cols-1 gap-7 lg:grid-cols-[1fr_390px] xl:grid-cols-[1fr_410px]">
          {/* Colonne gauche : Produits */}
          <div className="flex min-w-0 flex-col gap-6">
            {/* Espace Fidélité si le client a des points */}
            {clientTelephone.trim() && soldePoints > 0 && produitsEchangeables.length > 0 && (
              <section className="rounded-3xl border border-green/30 bg-gradient-to-br from-green/10 via-white to-amber-50/40 p-5 shadow-warm">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="flex items-center gap-2 font-display text-lg font-black text-green">
                      <Sparkles className="h-5 w-5" />
                      Vos points de fidélité : {soldePoints} pts 🎁
                    </h2>
                    <p className="text-xs font-medium text-ink-soft">
                      1 point gagné par commande. Échangez vos points contre un article offert !
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {produitsEchangeables.map((p) => {
                    const accessible = (p.coutPoints ?? 0) <= pointsRestants;
                    const quantiteAjoutee = panier[cleLigne(p.id, true)]?.quantite ?? 0;
                    return (
                      <motion.button
                        key={p.id}
                        type="button"
                        whileTap={accessible ? { scale: 0.96 } : undefined}
                        onClick={() => echangerAvecPoints(p)}
                        disabled={!accessible}
                        className={`relative rounded-2xl border p-3 text-left transition ${
                          accessible
                            ? "border-green/40 bg-white shadow-sm hover:border-green hover:shadow-md"
                            : "cursor-not-allowed border-line bg-paper/60 opacity-55"
                        }`}
                      >
                        {quantiteAjoutee > 0 && (
                          <span className="absolute right-2 top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-green px-1.5 text-[11px] font-extrabold text-white shadow">
                            {quantiteAjoutee}
                          </span>
                        )}
                        <div className="truncate font-display text-sm font-bold text-ink">
                          {p.nom}
                        </div>
                        <div className="mt-1 inline-flex items-center rounded-full bg-green/10 px-2 py-0.5 text-xs font-extrabold text-green">
                          {p.coutPoints} pts • Offert
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </section>
            )}

            {/* État recherche vide */}
            {sectionsAffichees.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-line bg-surface px-6 py-14 text-center shadow-warm">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-orange/10 text-orange">
                  <SearchX className="h-8 w-8" />
                </div>
                <h2 className="font-display text-xl font-extrabold text-ink">
                  Aucun plat trouvé pour « {recherche.trim()} »
                </h2>
                <p className="max-w-md text-sm text-ink-soft">
                  Essayez un autre mot-clé ou parcourez toutes nos catégories gourmandes.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setRecherche("");
                    setActiveCategory("all");
                  }}
                  className="mt-2 rounded-2xl bg-gradient-to-r from-[#FF6B00] to-[#FF8A00] px-5 py-2.5 text-sm font-bold text-white shadow-glow transition hover:brightness-105"
                >
                  Afficher tout le menu
                </button>
              </div>
            ) : (
              sectionsAffichees.map((section) => {
                const meta = section.isSearch
                  ? {
                      emoji: "🔍",
                      displayTitle: section.nom,
                      subtitle: `${section.items.length} délice${section.items.length > 1 ? "s" : ""} trouvé${section.items.length > 1 ? "s" : ""}`,
                      accentBg: "bg-orange/10 text-orange",
                    }
                  : getCategoryMeta(section.nom, section.pole);

                return (
                  <section
                    key={section.key}
                    ref={(el) => {
                      if (!section.isSearch) sectionRefs.current[section.key] = el;
                    }}
                    data-category-key={section.isSearch ? undefined : section.key}
                    className="flex scroll-mt-36 flex-col gap-4"
                  >
                    {/* En-tête de section chaleureux */}
                    <div className="flex flex-wrap items-end justify-between gap-3 rounded-3xl border border-line/80 bg-surface/80 px-5 py-4 shadow-sm">
                      <div className="flex items-center gap-3">
                        <span
                          className={`flex h-12 w-12 items-center justify-center rounded-2xl text-2xl shadow-inner ${meta.accentBg}`}
                        >
                          {meta.emoji}
                        </span>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h2 className="font-display text-xl font-black tracking-tight text-ink sm:text-2xl">
                              {meta.displayTitle}
                            </h2>
                            {!section.isSearch && section.pole === "fastfood" && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#FF6B00] to-[#F59E0B] px-2.5 py-0.5 text-[11px] font-extrabold text-white shadow-sm">
                                ⭐ Recommandé
                              </span>
                            )}
                          </div>
                          <p className="text-xs font-medium text-ink-soft sm:text-sm">
                            {meta.subtitle}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-paper px-3 py-1 text-xs font-extrabold text-ink-soft border border-line">
                          {section.items.length} choix
                        </span>
                        {activeCategory !== "all" && !section.isSearch && categories.length > 1 && (
                          <button
                            type="button"
                            onClick={() => setActiveCategory("all")}
                            className="text-xs font-bold text-orange hover:underline"
                          >
                            Tout voir →
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Grille de cartes produits */}
                    <div className="grid grid-cols-1 gap-3.5 min-[420px]:grid-cols-2 sm:gap-4 md:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
                      {section.items.map((p, idx) => {
                        const cle = cleLigne(p.id);
                        const quantite = panier[cle]?.quantite ?? 0;
                        return (
                          <ProductCard
                            key={p.id}
                            produit={p}
                            index={idx}
                            quantite={quantite}
                            onAdd={() => ajouter(p)}
                            onIncrement={() => changerQuantite(cle, 1)}
                            onDecrement={() => changerQuantite(cle, -1)}
                          />
                        );
                      })}
                    </div>
                  </section>
                );
              })
            )}
          </div>

          {/* Colonne droite : Panier interactif */}
          <CartSidebar
            lignes={lignes}
            produits={produits}
            zonesLivraison={zonesLivraison}
            zoneLivraisonId={zoneLivraisonId}
            onZoneChange={setZoneLivraisonId}
            clientNom={clientNom}
            onNomChange={setClientNom}
            clientTelephone={clientTelephone}
            onTelephoneChange={setClientTelephone}
            adresseLivraison={adresseLivraison}
            onAdresseChange={setAdresseLivraison}
            modePaiement={modePaiement}
            onModePaiementChange={setModePaiement}
            sousTotal={sousTotal}
            fraisLivraison={fraisLivraison}
            total={total}
            pointsEngages={pointsEngages}
            pointsRestants={pointsRestants}
            nombreArticles={nombreArticles}
            onChangerQuantite={changerQuantite}
            onSupprimerLigne={supprimerLigne}
            onPayer={payer}
            isPending={isPending}
            message={message}
          />
        </div>
      </main>

      {/* Barre panier flottante sur mobile */}
      <AnimatePresence>
        {nombreArticles > 0 && (
          <motion.button
            type="button"
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            whileTap={{ scale: 0.97 }}
            onClick={() =>
              document
                .getElementById("panier-panel")
                ?.scrollIntoView({ behavior: "smooth", block: "start" })
            }
            className="fixed inset-x-4 bottom-4 z-30 flex items-center justify-between rounded-2xl bg-gradient-to-r from-[#FF6B00] via-[#FF8A00] to-[#F59E0B] px-4 py-3.5 text-white shadow-glow lg:hidden"
          >
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 min-w-7 items-center justify-center rounded-full bg-white px-2 text-xs font-black text-orange">
                {nombreArticles}
              </span>
              <span className="flex items-center gap-1.5 font-display text-sm font-extrabold">
                <ShoppingBag className="h-4 w-4" />
                Voir mon panier
              </span>
            </div>
            <span className="font-display text-sm font-black">
              {total.toLocaleString("fr-FR")} F CFA
            </span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
