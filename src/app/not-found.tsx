import { CTA } from "@/components/ui";
export default function NotFound() {
  return (
    <main id="main-content" className="page-shell">
      <div className="empty-state">
        <span className="eyebrow">404 / مسیر پیدا نشد</span>
        <h1>یک مسیر تازه انتخاب کن.</h1>
        <p>این صفحه یا محصول در مجموعه نیست.</p>
        <CTA href="/shop">بازگشت به محصولات</CTA>
      </div>
    </main>
  );
}
