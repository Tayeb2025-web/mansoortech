"use client";
import { useStore } from "./store-provider";
import Image from "next/image";
import Link from "next/link";
import {
  ShieldCheck,
  BadgeCheck,
  Headphones,
  Wallet,
  Plus,
} from "@/components/ui/icons";
import type { Product } from "@/lib/products";
import { CTA, SectionTitle } from "./ui";
import { ProductGrid } from "./product-card";
import { Reveal } from "./reveal";
import { FlagshipStory } from "./flagship-story";
import { ImageCard } from "./ui/image-card";
import { CardSurface } from "./ui/card-surface";
const categories = [
  {
    title: "برای کار و کدنویسی",
    subtitle: "ابزار ایده‌های بزرگ",
    href: "/shop?use=developer",
    image: "/images/thinkpad-laptop.webp",
    number: "01",
  },
  {
    title: "برای زندگی هر روز",
    subtitle: "هوشمندانه و اقتصادی",
    href: "/shop?use=everyday",
    image: "/images/silver-laptop.webp",
    number: "02",
  },
  {
    title: "برای خلق کردن",
    subtitle: "از تصور تا تصویر",
    href: "/shop?use=creator",
    image: "/images/hero-laptop.webp",
    number: "03",
  },
  {
    title: "همراه‌های کوچک",
    subtitle: "لوازم جانبی، تفاوت‌های بزرگ",
    href: "/shop?category=accessory",
    image: "/images/accessories.webp",
    number: "04",
  },
];
export function CategoryCard({
  title,
  subtitle,
  href,
  image,
  number,
}: (typeof categories)[number]) {
  return (
    <ImageCard
      image={image}
      alt={title}
      className="category-card"
      sizes="(max-width:640px) 88vw, (max-width:1024px) 44vw, 25vw"
    >
      <Link href={href} className="category-card-link">
        <div className="category-label">
          <span className="latin">{number} / COLLECTION</span>
        </div>
        <div className="image-card-content category-content">
          <h3>{title}</h3>
          <p>{subtitle}</p>
          <span className="category-cta">کشف مجموعه</span>
        </div>
      </Link>
    </ImageCard>
  );
}
export function FAQ() {
  return (
    <section className="faq section-shell" data-reveal>
      <div>
        <span className="eyebrow">پیش از انتخاب</span>
        <h2>
          سؤال تو،
          <br />
          <span>پاسخ ما.</span>
        </h2>
        <p>
          هنوز چیزی در ذهن داری؟
          <br />
          برای انتخاب بهتر کنارت هستیم.
        </p>
        <Link href="/contact" className="text-link">
          گفت‌وگو با منصورتک
        </Link>
      </div>
      <div className="faq-list">
        {[
          [
            "لپ‌تاپ‌ها نو هستند یا دست‌دوم؟",
            "بیشتر لپ‌تاپ‌های منصورتک دست‌دوم هستند. وضعیت هر دستگاه در صفحه محصول درج می‌شود. موجودی فعلی این سایت آزمایشی است.",
          ],
          [
            "آیا محصولات گارانتی دارند؟",
            "لپ‌تاپ‌ها با گارانتی عرضه می‌شوند. مدت، پوشش و شرایط دقیق گارانتی باید برای هر محصول پیش از خرید تأیید شود.",
          ],
          [
            "چطور پرداخت کنم؟",
            "روش‌های در نظر گرفته‌شده حساب‌پی و پرداخت حضوری درب منزل هستند. در این نسخه هیچ پرداخت واقعی انجام نمی‌شود.",
          ],
          [
            "ارسال به کدام مناطق انجام می‌شود؟",
            "بازار منصورتک افغانستان است. محدوده ارسال، هزینه و زمان تحویل پیش از راه‌اندازی فروش واقعی اعلام خواهد شد.",
          ],
          [
            "برای انتخاب لپ‌تاپ کمک می‌کنید؟",
            "بله؛ می‌توانی کاربرد، بودجه و نیازهایت را در فرم مشاوره وارد کنی. درخواست در سیستم فروشگاه ثبت می‌شود و مسئول فروش آن را بررسی می‌کند.",
          ],
        ].map(([q, a]) => (
          <details key={q}>
            <summary>
              {q}
              <span>
                <Plus size={20} />
              </span>
            </summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
export function HomeSections() {
  const { products } = useStore();
  return (
    <Reveal>
      <section className="brands-section section-shell" data-reveal>
        <span className="eyebrow">نام‌های آشنا. انتخاب‌های مطمئن.</span>
        <div className="brands-row" dir="ltr">
          <div className="brands-track">
            {[0, 1].map((copy) => (
              <div
                className="brands-group"
                key={copy}
                aria-hidden={copy === 1 ? true : undefined}
              >
                {["Apple", "DELL", "hp", "Lenovo", "ThinkPad"].map((b) => (
                  <Link
                    key={b}
                    href={`/shop?brand=${b === "ThinkPad" ? "Lenovo" : b === "DELL" ? "Dell" : b === "hp" ? "HP" : b}`}
                    className={`brand-name brand-${b.toLowerCase()}`}
                    tabIndex={copy === 1 ? -1 : undefined}
                  >
                    {b}
                  </Link>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="section-shell featured" data-reveal>
        <SectionTitle
          eyebrow="منتخب منصورتک"
          title="انتخاب‌های خوب، همین‌جا."
          description="چند پیشنهاد برای شروع مسیر بعدی تو."
          href="/shop"
        />
        <ProductGrid items={products.slice(0, 3)} />
        <p className="sample-note">
          محصولات، قیمت‌ها و تصاویر این نسخه نمونه‌اند؛ تصاویر با هوش مصنوعی
          تولید شده‌اند.
        </p>
      </section>
      <section className="categories section-shell" data-reveal>
        <SectionTitle
          eyebrow="۰۲ / مسیر خودت را پیدا کن"
          title="برای هر مسیر، یک همراه."
        />
        <div className="category-grid">
          {categories.map((c) => (
            <CategoryCard key={c.number} {...c} />
          ))}
        </div>
      </section>
      <FlagshipStory />
      <section className="section-shell new-arrivals" data-reveal>
        <SectionTitle
          eyebrow="تازه به مجموعه رسیده‌اند"
          title="نگاهی تازه، انتخابی تازه."
          href="/shop?sort=newest"
        />
        <ProductGrid
          items={products
            .filter((p) => p.use === "gaming" || p.category === "accessory")
            .slice(0, 3)}
        />
      </section>
      <section className="gaming-section" data-reveal>
        <div className="gaming-image">
          <Image
            src="/images/gaming-laptop-transparent.webp"
            alt="تصویر مفهومی لپ‌تاپ گیمینگ با نور سبز"
            fill
            sizes="(max-width:800px) 88vw, 58vw"
            data-parallax
          />
        </div>
        <div className="gaming-content">
          <span className="eyebrow">۰۴ / قدرت را تجربه کن</span>
          <h2>
            بازی جدی.
            <br />
            <span>انتخاب جدی‌تر.</span>
          </h2>
          <p>
            گرافیک اختصاصی. تصویر روان. تمرکز بی‌وقفه.
            <br />
            برای لحظه‌ای که عملکرد، همه‌چیز است.
          </p>
          <div className="gaming-specs" dir="ltr">
            <span>RTX GRAPHICS</span>
            <span>165Hz DISPLAY</span>
          </div>
          <CTA href="/shop?use=gaming">وارد دنیای گیمینگ شو</CTA>
        </div>
        <div className="gaming-watermark" dir="ltr" aria-hidden="true">
          PLAY BEYOND.
        </div>
      </section>
      <section className="creator-section section-shell" data-reveal>
        <div>
          <span className="eyebrow">برای ذهن‌های خلاق</span>
          <h2>
            ایده از تو.
            <br />
            <span>ابزار از ما.</span>
          </h2>
          <p>
            از اولین خط کد تا آخرین فریم.
            <br />
            همراهی را انتخاب کن که با ریتم کار تو پیش برود.
          </p>
          <CTA href="/shop?use=creator" secondary>
            انتخاب‌های خلاقانه
          </CTA>
        </div>
        <div className="creator-image">
          <Image
            src="/images/hero-laptop-transparent.webp"
            alt="لپ‌تاپ نمونه برای طراحان و تولیدکنندگان محتوا"
            fill
            sizes="(max-width:768px) 95vw, 55vw"
            data-parallax
          />
          <span className="creator-image-note" dir="ltr">
            CREATE YOUR NEXT.
          </span>
        </div>
      </section>
      <section className="trust-section section-shell" data-reveal>
        <SectionTitle
          eyebrow="۰۵ / اعتماد، از انتخاب شروع می‌شود"
          title="با اطمینان انتخاب کن."
        />
        <div className="trust-grid">
          {[
            {
              icon: BadgeCheck,
              title: "برندهای معتبر",
              text: "Dell، HP، Apple و Lenovo؛ انتخاب از نام‌های شناخته‌شده.",
            },
            {
              icon: ShieldCheck,
              title: "لپ‌تاپ با گارانتی",
              text: "شفافیت در وضعیت دستگاه و تأیید شرایط گارانتی پیش از خرید.",
            },
            {
              icon: Headphones,
              title: "انتخاب با تخصص",
              text: "پیشنهاد بر اساس نیاز واقعی؛ برای کار، درس یا بازی.",
            },
            {
              icon: Wallet,
              title: "ارزش در برابر قیمت",
              text: "تمرکز بر لپ‌تاپ‌های اقتصادی، با کیفیت مطلوب.",
            },
          ].map(({ icon: Icon, title, text }) => (
            <CardSurface key={title} className="trust-card">
              <Icon strokeWidth={1.4} size={31} />
              <h3>{title}</h3>
              <p>{text}</p>
            </CardSurface>
          ))}
        </div>
      </section>
      <section className="offer-section section-shell" data-reveal>
        <div>
          <span className="eyebrow">هوشمندانه شروع کن</span>
          <h2>
            بودجه کمتر.
            <br />
            امکان‌های بیشتر.
          </h2>
          <p>لپ‌تاپ‌های اقتصادی برای شروع دانشگاه، کار و پروژه‌های شخصی.</p>
          <CTA href="/shop?max=25000&sort=price-asc">
            انتخاب‌های زیر ۲۵٬۰۰۰ افغانی
          </CTA>
        </div>
        <span className="offer-number" dir="ltr" aria-hidden="true">
          25<span>K</span>
        </span>
      </section>
      <FAQ />
    </Reveal>
  );
}
