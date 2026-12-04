import { Checkout } from "@/components/cart";
import { pageMetadata, privateRobots } from "@/lib/seo";
export const metadata = {
  ...pageMetadata(
    "ثبت سفارش",
    "تکمیل اطلاعات سفارش و هماهنگی تحویل محصولات منصورتک.",
    "/checkout/",
  ),
  robots: privateRobots,
};
export default function CheckoutPage() {
  return (
    <main id="main-content" className="page-shell">
      <div className="page-heading">
        <span className="eyebrow">DEMO CHECKOUT</span>
        <h1>شروع یک همراهی.</h1>
        <p>روش پرداخت را انتخاب کن و تجربه سفارش را آزمایش کن.</p>
      </div>
      <Checkout />
    </main>
  );
}
