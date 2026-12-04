"use client";
import { useEffect, useRef } from "react";
import Image from "next/image";
import { CTA } from "./ui";
export function FlagshipStory() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let cancelled = false;
    let cleanup = () => {};
    Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
      ([{ gsap }, { ScrollTrigger }]) => {
        if (cancelled) return;
        gsap.registerPlugin(ScrollTrigger);
        const ctx = gsap.context(() => {
          const panels = gsap.utils.toArray<HTMLElement>(".story-panel");
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: root.current,
              start: () => (window.innerWidth < 800 ? "top 88px" : "top 104px"),
              end: () =>
                `+=${window.innerHeight * (window.innerWidth < 768 ? 1.3 : 1.8)}`,
              pin: true,
              scrub: 1,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
          });
          tl.to(".story-device", { scale: 1.04, y: -12, duration: 1 }, 0);
          panels.slice(1).forEach((panel, i) => {
            tl.to(
              panels[i],
              { autoAlpha: 0, y: -20, duration: 0.3 },
              i + 0.6,
            ).fromTo(
              panel,
              { autoAlpha: 0, y: 30 },
              { autoAlpha: 1, y: 0, duration: 0.4 },
              i + 0.8,
            );
          });
          tl.to(
            ".story-device > img:first-child",
            { opacity: 0, duration: 0.7 },
            0.9,
          );
          tl.to(".story-hardware", { opacity: 1, duration: 0.7 }, 0.9).to(
            ".story-progress-fill",
            { scaleX: 1, ease: "none", duration: 2.6 },
            0,
          );
        }, root);
        cleanup = () => ctx.revert();
      },
    );
    return () => {
      cancelled = true;
      cleanup();
    };
  }, []);
  return (
    <section ref={root} className="flagship-story">
      <div className="story-head">
        <span className="eyebrow">۰۳ / فراتر از ظاهر</span>
        <span dir="ltr">ENGINEERED FOR YOUR EVERYDAY.</span>
      </div>
      <div className="story-visual">
        <div className="story-ring" />
        <div className="story-device">
          <Image
            src="/images/thinkpad-laptop-transparent.webp"
            alt="تصویر مفهومی لپ‌تاپ حرفه‌ای"
            fill
            sizes="(max-width:800px) 88vw, 52vw"
          />
          <Image
            className="story-hardware"
            src="/images/hardware-transparent.webp"
            alt="نمای مفهومی لایه‌های سخت‌افزار داخلی لپ‌تاپ"
            fill
            sizes="(max-width:800px) 88vw, 52vw"
          />
        </div>
      </div>
      <div className="story-content">
        <div className="story-panel">
          <span className="eyebrow">ThinkPad T14</span>
          <h2>
            پشت هر ایده،
            <br />
            یک قدرت واقعی.
          </h2>
          <p>
            برای کدهایی که آینده را می‌سازند. برای کارهایی که باید بی‌وقفه پیش
            بروند.
          </p>
          <div className="story-stat">
            <strong dir="ltr">Core i5</strong>
            <span>پردازش مطمئن، برای کار هر روز</span>
          </div>
        </div>
        <div className="story-panel">
          <span className="eyebrow">فضای بیشتر، سرعت بیشتر</span>
          <h2>
            روان کار کن.
            <br />
            بیشتر بساز.
          </h2>
          <div className="story-stat">
            <strong dir="ltr">16 GB</strong>
            <span>رم برای اجرای هم‌زمان ابزارها</span>
          </div>
          <div className="story-stat">
            <strong dir="ltr">512 GB SSD</strong>
            <span>فضای سریع برای ایده‌ها و پروژه‌ها</span>
          </div>
        </div>
        <div className="story-panel">
          <span className="eyebrow">انتخابی برای ماندن</span>
          <h2>
            کیفیت حرفه‌ای.
            <br />
            قیمت منطقی.
          </h2>
          <p>
            دست‌دوم منتخب، با گارانتی. جزئیات وضعیت و شرایط گارانتی هر دستگاه،
            پیش از خرید مشخص می‌شود.
          </p>
          <CTA href="/products/thinkpad-t14">این انتخاب را بشناس</CTA>
          <small className="sample-note">
            نمای سخت‌افزار مفهومی است و ساختار دقیق این مدل را نشان نمی‌دهد.
          </small>
        </div>
      </div>
      <div className="story-progress">
        <span className="story-progress-fill" />
      </div>
    </section>
  );
}
