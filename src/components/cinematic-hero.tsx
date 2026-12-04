"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { ArrowDown } from "@/components/ui/icons";
import { Brand } from "./ui";
import { heroMedia } from "@/lib/hero-media";

export function CinematicHero() {
  const root = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    let cancelled = false;
    let cleanup = () => {};
    Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
      ([{ gsap }, { ScrollTrigger }]) => {
        if (cancelled || !root.current) return;
        gsap.registerPlugin(ScrollTrigger);
        const mm = gsap.matchMedia();
        mm.add("(prefers-reduced-motion: no-preference)", () => {
          const el = root.current!;
          const v = video.current;
          const playhead = { progress: 0 };
          let raf = 0;
          // Only seek when the previous frame is decoded. Coalesce scroll updates
          // into the latest target instead of flooding the decoder with seeks.
          const seekFrame = () => {
            if (raf || !v || document.visibilityState === "hidden") return;
            raf = requestAnimationFrame(() => {
              raf = 0;
              if (!Number.isFinite(v.duration) || v.readyState < 1 || v.seeking)
                return;
              const lastFrame = Math.max(0, v.duration - 1 / 30);
              const target = Math.min(
                lastFrame,
                Math.max(0, playhead.progress * lastFrame),
              );
              if (Math.abs(v.currentTime - target) > 1 / 120)
                v.currentTime = target;
            });
          };
          if (v) {
            v.pause();
            v.addEventListener("loadedmetadata", seekFrame);
            v.addEventListener("seeked", seekFrame);
            document.addEventListener("visibilitychange", seekFrame);
            v.src = heroMedia.video;
            v.load();
          }
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: el,
              start: "top top",
              end: () => "+=" + window.innerHeight * heroMedia.scrollScreens,
              pin: true,
              scrub: 0.45,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
          });
          tl.to(
            playhead,
            { progress: 1, duration: 0.82, ease: "none", onUpdate: seekFrame },
            0,
          )
            .to(
              el.querySelector(".hero-video-shade"),
              { opacity: 0.48, duration: 0.18, ease: "none" },
              0.82,
            )
            .fromTo(
              el.querySelector(".hero-statement"),
              { autoAlpha: 0, y: 45, clipPath: "inset(100% 0 0 0)" },
              {
                autoAlpha: 1,
                y: 0,
                clipPath: "inset(0% 0 0 0)",
                duration: 0.18,
                ease: "power2.out",
              },
              0.82,
            )
            .to(
              el.querySelector(".hero-scroll"),
              { opacity: 0, duration: 0.1 },
              0.8,
            );
          seekFrame();
          return () => {
            cancelAnimationFrame(raf);
            v?.removeEventListener("loadedmetadata", seekFrame);
            v?.removeEventListener("seeked", seekFrame);
            document.removeEventListener("visibilitychange", seekFrame);
            v?.pause();
          };
        });
        mm.add("(prefers-reduced-motion: reduce)", () => {
          gsap.set(root.current!.querySelector(".hero-statement"), {
            autoAlpha: 1,
          });
          gsap.set(root.current!.querySelector(".hero-video-shade"), {
            opacity: 0.4,
          });
        });
        cleanup = () => mm.revert();
      },
    );
    return () => {
      cancelled = true;
      cleanup();
    };
  }, []);

  return (
    <section
      ref={root}
      className="cinematic-hero cinematic-hero-scrub"
      aria-label="معرفی سینمایی لپ‌تاپ با اسکرول"
    >
      <div className="hero-media hero-media-video">
        <Image
          src={heroMedia.poster}
          alt="فریم نخست ویدیوی لپ‌تاپ منصورتک"
          fill
          priority
          sizes="100vw"
        />
        {heroMedia.available && (
          <video
            ref={video}
            muted
            playsInline
            preload="metadata"
            autoPlay={false}
            loop={false}
            poster={heroMedia.poster}
            aria-label="ویدیوی لپ‌تاپ؛ برای حرکت به جلو یا عقب اسکرول کنید"
            onLoadedData={(e) => e.currentTarget.classList.add("is-ready")}
          />
        )}
      </div>
      <div className="hero-video-shade" aria-hidden="true" />
      <div className="hero-top">
        <Link href="/" aria-label="منصورتک MANSOORTECH، صفحه اصلی">
          <Brand />
        </Link>
        <span dir="ltr" className="hero-edition">
          CURATED TECHNOLOGY
          <br />
          <b>AFGHANISTAN / 01</b>
        </span>
      </div>
      <div className="hero-statement">
        <h1>
          قدرتی که می‌خواهی.
          <br />
          <span>انتخابی که می‌ارزد.</span>
        </h1>
        <Link href="/shop">کشف لپ‌تاپ‌ها</Link>
      </div>
      <div className="hero-bottom">
        <span>لپ‌تاپ‌های منتخب، برای مسیر تو</span>
        <span className="hero-scroll">
          برای کشف، اسکرول کن <ArrowDown size={16} />
        </span>
        <span dir="ltr">01 — THE BEGINNING</span>
      </div>
      <noscript>
        <style>
          {
            ".hero-statement{opacity:1;visibility:visible}.hero-video-shade{opacity:.4}"
          }
        </style>
      </noscript>
    </section>
  );
}
