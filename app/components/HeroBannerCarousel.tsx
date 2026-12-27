"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Flame, Gift, Truck } from "lucide-react";

// Remplacez ou ajoutez simplement vos images (/images/...) ou vidéos (/videos/...) ici :
// Formats vidéo supportés : .mp4, .webm, .mov, .m4v
const bannerMedia = [
  "/videos/WhatsApp Video 2026-12-27 at 22.54.37.mp4",
  "/videos/WhatsApp Video 2026-12-27 at 22.54.40.mp4",
  "/videos/WhatsApp Video 2026-12-27 at 22.54.41.mp4",
  "/images/banner-fastfood.jpg",
  "/images/banner-burger.jpg",
  "/images/banner-patisserie.jpg",
  "/images/slide1.jpg",
  "/images/slide2.jpg",
  "/images/slide3.jpg",
  "/images/slide4.jpg",
  "/images/slide5.jpg",
];

const FALLBACK_POSTER = "/images/banner-fastfood.jpg";

function isVideoSrc(src: string): boolean {
  return /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(src);
}

export function HeroBannerCarousel() {
  const [index, setIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const currentSrc = bannerMedia[index];
  const currentIsVideo = isVideoSrc(currentSrc);

  // Défilement automatique : 5s pour les vidéos, 2s pour les images
  useEffect(() => {
    if (isPaused || bannerMedia.length <= 1) return;
    const delay = currentIsVideo ? 5000 : 2000;
    const timer = setTimeout(() => {
      setIndex((prev) => (prev + 1) % bannerMedia.length);
    }, delay);
    return () => clearTimeout(timer);
  }, [index, isPaused, currentIsVideo]);

  // Force la lecture muette sur iOS Safari (contournement du bug React sur l'attribut muted)
  useEffect(() => {
    if (!currentIsVideo) return;
    const video = videoRef.current;
    if (!video) return;
    video.defaultMuted = true;
    video.muted = true;
    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        // Mode économie d'énergie iOS : l'image poster sous-jacente reste affichée proprement
      });
    }
  }, [currentSrc, currentIsVideo]);

  return (
    <section
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative overflow-hidden rounded-3xl bg-stone-900 p-5 text-white shadow-warm-lg sm:p-8"
    >
      {/* Carrousel d'images et de vidéos pleine largeur (100% largeur et hauteur) */}
      <div className="pointer-events-none absolute inset-0 h-full w-full overflow-hidden">
        {/* Image poster toujours présente sous les vidéos pour éviter tout écran noir au chargement */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={FALLBACK_POSTER}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />

        <AnimatePresence initial={false} mode="sync">
          {currentIsVideo ? (
            <motion.video
              ref={videoRef}
              key={currentSrc}
              src={encodeURI(currentSrc)}
              poster={FALLBACK_POSTER}
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              onCanPlay={(e) => {
                const v = e.currentTarget;
                v.muted = true;
                v.play().catch(() => {});
              }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="absolute inset-0 h-full w-full object-cover object-center"
            />
          ) : (
            <motion.img
              key={currentSrc}
              src={currentSrc}
              alt={`Spécialité Sari Food ${index + 1}`}
              initial={{ opacity: 0, scale: 1.03 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="absolute inset-0 h-full w-full object-cover object-center"
            />
          )}
        </AnimatePresence>

        {/* Voile sombre léger et transparent pour assurer la lisibilité du texte blanc */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-black/65 via-black/35 to-black/15"
        />
      </div>

      {/* Contenu texte à gauche + badges */}
      <div className="relative z-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div className="max-w-xl space-y-2">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-extrabold backdrop-blur-md">
            <Flame className="h-3.5 w-3.5 text-amber-300" />
            <span>Préparé frais chaque jour à Mbour</span>
          </div>
          <h1 className="font-display text-2xl font-black tracking-tight drop-shadow-md sm:text-3xl">
            Faites-vous plaisir chez Sari{" "}
            <span className="whitespace-nowrap">Food 😋</span>
          </h1>
          <p className="max-w-lg text-xs font-medium leading-relaxed text-white/95 drop-shadow sm:text-sm">
            Pâtisseries dorées, snacks croustillants, glaces onctueuses et boissons fraîches livrés
            chauds chez vous en 25-40 min.
          </p>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <div className="flex items-center gap-2 rounded-2xl border border-white/15 bg-black/30 px-3.5 py-2 text-xs font-bold backdrop-blur-md">
              <Truck className="h-4 w-4 shrink-0 text-amber-300" />
              <span>Livraison express</span>
            </div>
            <div className="flex items-center gap-2 rounded-2xl border border-white/15 bg-black/30 px-3.5 py-2 text-xs font-bold backdrop-blur-md">
              <Gift className="h-4 w-4 shrink-0 text-amber-300" />
              <span>+1 pt fidélité / commande</span>
            </div>
          </div>
        </div>

        {/* Points indicateurs discrets en bas à droite */}
        {bannerMedia.length > 1 && (
          <div
            className="flex items-center gap-1.5 self-end rounded-full bg-black/35 px-2.5 py-1.5 backdrop-blur-md"
            role="tablist"
            aria-label="Diapositives de la bannière"
          >
            {bannerMedia.map((src, i) => {
              const active = i === index;
              return (
                <button
                  key={src}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Afficher le média ${i + 1}`}
                  onClick={() => setIndex(i)}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    active ? "w-6 bg-white" : "w-2 bg-white/55 hover:bg-white/85"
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
