import { Cart } from "@/components/cart";
import { pageMetadata, privateRobots } from "@/lib/seo";
export const metadata = {
  ...pageMetadata(
    "سبد خرید",
    "بررسی محصولات انتخاب‌شده در سبد خرید منصورتک.",
    "/cart/",
  ),
  robots: privateRobots,
};
export default function CartPage() {
  return (
    <main id="main-content" className="page-shell">
      <div className="page-heading">
        <span className="eyebrow">YOUR NEXT CHAPTER</span>
        <h1>انتخاب‌های تو.</h1>
        <p>یک قدم نزدیک‌تر به همراه بعدی‌ات.</p>
      </div>
      <Cart />
    </main>
  );
}
