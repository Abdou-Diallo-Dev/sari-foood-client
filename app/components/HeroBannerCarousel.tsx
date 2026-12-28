"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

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
  "/images/gateau1.jpg",
  "/images/gateau2.jpg",
  "/images/gateau3.jpg",
  "/images/gateau4.jpg",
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
    const timer = window.setTimeout(() => {
      setIndex((prev) => (prev + 1) % bannerMedia.length);
    }, delay);
    return () => window.clearTimeout(timer);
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
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") setIsPaused(true);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") setIsPaused(false);
      }}
      aria-label="Présentation Sari Food"
      className="relative h-[265px] overflow-hidden rounded-3xl bg-stone-900 shadow-warm-lg sm:h-[300px] md:h-[330px] lg:h-[360px]"
    >
      {/* Carrousel d'images et de vidéos pleine largeur sans texte */}
      <div className="pointer-events-none absolute inset-0 h-full w-full overflow-hidden">
        {/* Image poster toujours présente sous les vidéos pour éviter tout écran noir */}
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

        {/* Léger dégradé uniquement en bas pour garder les points indicateurs bien visibles */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/35 to-transparent"
        />
      </div>

      {/* Points indicateurs discrets en bas à droite */}
      {bannerMedia.length > 1 && (
        <div
          className="absolute bottom-3.5 right-3.5 z-10 flex items-center gap-1.5 rounded-full bg-black/35 px-2.5 py-1.5 backdrop-blur-md"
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
    </section>
  );
}
