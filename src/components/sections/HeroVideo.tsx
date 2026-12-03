"use client";

/**
 * @module src/components/sections/HeroVideo
 * @purpose Renders an instant-LCP hero poster and upgrades to dual-tier muted video with edge blending and offscreen auto-pause.
 * @deps react, next/image, @/src/lib/cn
 * @invariants Always render static poster underneath; never mount video under reduced motion or Save-Data; pause when offscreen.
 */
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { cn } from "@/src/lib/cn";

type VideoTier = "desktop" | "mobile";

const VIDEO_SOURCES: Record<VideoTier, { webm: string; mp4: string }> = {
  desktop: {
    webm: "/videos/hero-desktop.webm",
    mp4: "/videos/hero-desktop.mp4",
  },
  mobile: {
    webm: "/videos/hero-mobile.webm",
    mp4: "/videos/hero-mobile.mp4",
  },
};

export function HeroVideo() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [tier, setTier] = useState<VideoTier | null>(null);
  const [isVideoReady, setIsVideoReady] = useState(false);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const saveData = (
      navigator as Navigator & { connection?: { saveData?: boolean } }
    ).connection?.saveData;

    if (prefersReducedMotion || saveData) return;

    const isDesktop = window.matchMedia("(min-width: 768px)").matches;
    // Defer state update to avoid synchronous setState-in-effect lint warnings.
    const frameId = window.requestAnimationFrame(() => {
      setTier(isDesktop ? "desktop" : "mobile");
    });

    return () => {
      window.cancelAnimationFrame(frameId);
    };
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    const video = videoRef.current;
    if (!container || !video || !tier) return;

    let readyFrameId: number | undefined;
    // Reveal immediately when video data is already cached before listener attachment.
    if (video.readyState >= 2) {
      readyFrameId = window.requestAnimationFrame(() => {
        setIsVideoReady(true);
      });
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        if (entry.isIntersecting) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { threshold: 0.05 }
    );

    observer.observe(container);
    return () => {
      if (readyFrameId !== undefined) {
        window.cancelAnimationFrame(readyFrameId);
      }
      observer.disconnect();
    };
  }, [tier]);

  const sources = tier ? VIDEO_SOURCES[tier] : null;

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 z-0 flex items-center justify-center overflow-hidden bg-[#07080A]"
    >
      <div className="relative h-full w-full [@media(min-aspect-ratio:16/9)]:w-auto [@media(min-aspect-ratio:16/9)]:aspect-video">
        <Image
          src="/videos/hero-poster.webp"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-[52%_35%] [@media(min-aspect-ratio:16/9)]:object-contain [@media(min-aspect-ratio:16/9)]:object-center"
        />

        {sources && (
          <video
            ref={videoRef}
            autoPlay
            loop
            muted
            playsInline
            preload={tier === "desktop" ? "auto" : "metadata"}
            onLoadedData={() => setIsVideoReady(true)}
            onCanPlay={() => setIsVideoReady(true)}
            className={cn(
              "absolute inset-0 h-full w-full object-cover object-[52%_35%] [@media(min-aspect-ratio:16/9)]:object-contain [@media(min-aspect-ratio:16/9)]:object-center transition-opacity duration-700",
              isVideoReady ? "opacity-100" : "opacity-0"
            )}
          >
            <source src={sources.webm} type="video/webm" />
            <source src={sources.mp4} type="video/mp4" />
          </video>
        )}

        {/* Blend outer 16:9 side seams into #07080A on ultra-wide viewports (RTL: start=right, end=left). */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden [@media(min-aspect-ratio:16/9)]:block absolute inset-y-0 start-0 w-16 bg-gradient-to-r from-transparent to-[#07080A]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none hidden [@media(min-aspect-ratio:16/9)]:block absolute inset-y-0 end-0 w-16 bg-gradient-to-l from-transparent to-[#07080A]"
        />
      </div>
    </div>
  );
}
