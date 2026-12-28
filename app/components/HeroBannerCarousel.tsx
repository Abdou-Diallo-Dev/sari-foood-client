"use client";

import { useCallback, useEffect, useRef, useState } from "react";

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

function forcePlayMuted(video: HTMLVideoElement | null) {
  if (!video) return;
  video.defaultMuted = true;
  video.muted = true;
  video.playsInline = true;
  video.setAttribute("muted", "");
  video.setAttribute("playsinline", "");
  const p = video.play();
  if (p !== undefined) {
    p.catch(() => {});
  }
}

export function HeroBannerCarousel() {
  const [index, setIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});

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

  // Lance immédiatement la vidéo active et met en pause les vidéos inactives
  useEffect(() => {
    for (const src of bannerMedia) {
      if (!isVideoSrc(src)) continue;
      const vid = videoRefs.current[src];
      if (!vid) continue;
      if (src === currentSrc) {
        if (vid.readyState >= 2) {
          try {
            vid.currentTime = 0;
          } catch {
            // ignore si non seekable
          }
        }
        forcePlayMuted(vid);
      } else {
        vid.pause();
      }
    }

    if (!currentIsVideo) return;
    const activeVideo = videoRefs.current[currentSrc];
    if (!activeVideo) return;

    const onReady = () => forcePlayMuted(activeVideo);
    activeVideo.addEventListener("loadedmetadata", onReady);
    activeVideo.addEventListener("loadeddata", onReady);
    activeVideo.addEventListener("canplay", onReady);
    activeVideo.addEventListener("canplaythrough", onReady);

    // Filet de sécurité : si iOS diffère l'autoplay avant le premier geste, lance dès le 1er toucher/scroll
    const onFirstGesture = () => {
      if (activeVideo.paused) forcePlayMuted(activeVideo);
    };
    window.addEventListener("touchstart", onFirstGesture, { passive: true, once: true });
    window.addEventListener("pointerdown", onFirstGesture, { passive: true, once: true });

    return () => {
      activeVideo.removeEventListener("loadedmetadata", onReady);
      activeVideo.removeEventListener("loadeddata", onReady);
      activeVideo.removeEventListener("canplay", onReady);
      activeVideo.removeEventListener("canplaythrough", onReady);
      window.removeEventListener("touchstart", onFirstGesture);
      window.removeEventListener("pointerdown", onFirstGesture);
    };
  }, [currentSrc, currentIsVideo]);

  const setVideoRef = useCallback(
    (src: string) => (el: HTMLVideoElement | null) => {
      videoRefs.current[src] = el;
      if (el) {
        el.defaultMuted = true;
        el.muted = true;
        el.playsInline = true;
        el.setAttribute("muted", "");
        el.setAttribute("playsinline", "");
      }
    },
    [],
  );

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
      {/* Tous les médias restent montés pour éviter le blocage d'autoplay lors des transitions */}
      <div className="pointer-events-none absolute inset-0 h-full w-full overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={FALLBACK_POSTER}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />

        {bannerMedia.map((src, i) => {
          const isActive = i === index;
          if (isVideoSrc(src)) {
            return (
              <video
                key={src}
                ref={setVideoRef(src)}
                src={encodeURI(src)}
                poster={FALLBACK_POSTER}
                autoPlay
                muted
                loop
                playsInline
                preload="auto"
                className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-500 ease-out ${
                  isActive ? "z-[1] opacity-100" : "z-0 opacity-0"
                }`}
              />
            );
          }

          return (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={src}
              src={src}
              alt={`Spécialité Sari Food ${i + 1}`}
              loading={i <= 5 ? "eager" : "lazy"}
              decoding="async"
              className={`absolute inset-0 h-full w-full object-cover object-center transition-all duration-500 ease-out ${
                isActive ? "z-[1] scale-100 opacity-100" : "z-0 scale-[1.03] opacity-0"
              }`}
            />
          );
        })}

        {/* Léger dégradé en bas pour garder les points indicateurs bien visibles */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 z-[2] h-20 bg-gradient-to-t from-black/35 to-transparent"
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
