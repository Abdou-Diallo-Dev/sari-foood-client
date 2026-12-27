"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Flame, Gift, Truck } from "lucide-react";

// Remplacez ou ajoutez simplement vos propres chemins d'images dans ce tableau :
const bannerImages = [
  "/images/slide1.jpg",
  "/images/slide2.jpg",
  "/images/slide3.jpg",
  "/images/slide4.jpg",
];

export function HeroBannerCarousel() {
  const [index, setIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused || bannerImages.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % bannerImages.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [isPaused]);

  return (
    <section
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative overflow-hidden rounded-3xl bg-[#FF6B00] p-5 text-white shadow-warm-lg sm:p-7"
    >
      {/* Carrousel d'images pleine largeur en arrière-plan (côté droit mis en valeur) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <AnimatePresence mode="sync">
          <motion.img
            key={bannerImages[index]}
            src={bannerImages[index]}
            alt={`Spécialité Sari Food ${index + 1}`}
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.75, ease: "easeOut" }}
            className="absolute inset-y-0 right-0 h-full w-full object-cover object-center sm:w-[68%] lg:w-[62%]"
          />
        </AnimatePresence>

        {/* Dégradé orange fluide de gauche vers droite pour une lisibilité parfaite du texte */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#FF6B00] via-[#FF6B00]/95 via-45% to-[#FF8A00]/15 sm:via-42% lg:via-40%"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#FF6B00]/65 via-transparent to-transparent sm:hidden"
        />
      </div>

      {/* Contenu texte conservé à gauche + badges */}
      <div className="relative z-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div className="max-w-xl space-y-2">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-extrabold backdrop-blur-sm">
            <Flame className="h-3.5 w-3.5" />
            <span>Préparé frais chaque jour à Mbour</span>
          </div>
          <h1 className="font-display text-2xl font-black tracking-tight drop-shadow-sm sm:text-3xl">
            Faites-vous plaisir chez Sari Food 😋
          </h1>
          <p className="max-w-lg text-xs font-medium leading-relaxed text-white/95 drop-shadow-sm sm:text-sm">
            Pâtisseries dorées, snacks croustillants, glaces onctueuses et boissons fraîches livrés
            chauds chez vous en 25-40 min.
          </p>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <div className="flex items-center gap-2 rounded-2xl bg-white/20 px-3.5 py-2 text-xs font-bold backdrop-blur-md">
              <Truck className="h-4 w-4 shrink-0" />
              <span>Livraison express</span>
            </div>
            <div className="flex items-center gap-2 rounded-2xl bg-white/20 px-3.5 py-2 text-xs font-bold backdrop-blur-md">
              <Gift className="h-4 w-4 shrink-0" />
              <span>+1 pt fidélité / commande</span>
            </div>
          </div>
        </div>

        {/* Points indicateurs discrets pour navigation manuelle */}
        {bannerImages.length > 1 && (
          <div
            className="flex items-center gap-1.5 self-start rounded-full bg-black/20 px-2.5 py-1.5 backdrop-blur-sm md:self-end"
            role="tablist"
            aria-label="Diapositives de la bannière"
          >
            {bannerImages.map((src, i) => {
              const active = i === index;
              return (
                <button
                  key={src}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Afficher la photo ${i + 1}`}
                  onClick={() => setIndex(i)}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    active ? "w-6 bg-white" : "w-2 bg-white/50 hover:bg-white/80"
                  }`}
                />
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
