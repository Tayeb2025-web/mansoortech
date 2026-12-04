"use client";
import { AdminLink as Link } from "./routing";
import Image from "next/image";
import { useAdminRouter as useRouter } from "./routing";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Plus,
  Pencil,
  Eye,
  Archive,
  ArrowRight,
  Upload,
  Copy,
} from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import { canWrite } from "@/lib/admin-config";
import { useLabels } from "@/lib/products";
import { imageSchema, productSchema } from "@/schemas/admin";
import type { AdminProduct } from "@/types/admin";
import { useAdmin } from "./provider";
import { uploadProductImage } from "@/services/media.service";
import {
  Badge,
  Confirm,
  DataTable,
  Empty,
  Heading,
  date,
  money,
  number,
} from "./shared";
type Values = z.infer<typeof productSchema>;
export function ProductsList() {
  const { state, session, mutate } = useAdmin();
  const [category, setCategory] = useState("");
  const [brand, setBrand] = useState("");
  const [archive, setArchive] = useState<string[] | null>(null);
  if (!state) return null;
  const writable = canWrite(session.role, "products");
  const rows = state.products.filter(
    (p) =>
      (!category || p.category === category) && (!brand || p.brand === brand),
  );
  const columns: ColumnDef<AdminProduct, unknown>[] = [
    {
      accessorKey: "name",
      header: "محصول",
      cell: ({ row }) => (
        <div className="ad-product-cell">
          <Image src={row.original.image} width={49} height={43} alt="" />
          <div>
            <Link
              href={`/adminpanel/products/${row.original.id}`}
              className="ad-cell-title"
              dir="ltr"
            >
              {row.original.name}
            </Link>
            <small className="ad-cell-sub" dir="ltr">
              {row.original.sku}
            </small>
          </div>
        </div>
      ),
    },
    { accessorKey: "brand", header: "برند" },
    {
      accessorKey: "cpu",
      header: "مشخصات",
      cell: ({ row }) => (
        <div dir="ltr">
          <span>{row.original.cpu}</span>
          <small className="ad-cell-sub">
            {row.original.ram}GB RAM · {row.original.storage}GB SSD
          </small>
        </div>
      ),
    },
    {
      accessorKey: "price",
      header: "قیمت فروش",
      cell: ({ row }) => (
        <>
          <span>{money(row.original.price)}</span>
          {row.original.oldPrice && (
            <small className="ad-old-price">
              {money(row.original.oldPrice)}
            </small>
          )}
        </>
      ),
    },
    {
      accessorKey: "availableCount",
      header: "موجودی",
      cell: ({ row }) => (
        <span>
          {number(row.original.availableCount || 0)}{" "}
          <small className="ad-cell-sub">
            {(row.original.availableCount || 0) <= row.original.minStock
              ? "نیازمند توجه"
              : "آماده فروش"}
          </small>
        </span>
      ),
    },
    {
      accessorKey: "status",
      header: "وضعیت",
      cell: ({ row }) => <Badge value={row.original.status} />,
    },
    {
      id: "actions",
      header: "عملیات",
      enableSorting: false,
      cell: ({ row }) => (
        <div className="ad-row-actions">
          <Link
            className="ad-icon"
            href={`/adminpanel/products/${row.original.id}`}
            aria-label={`مشاهده ${row.original.name}`}
          >
            <Eye size={16} />
          </Link>
          {writable && (
            <>
              <Link
                className="ad-icon"
                href={`/adminpanel/products/${row.original.id}/edit`}
                aria-label={`ویرایش ${row.original.name}`}
              >
                <Pencil size={15} />
              </Link>
              <button
                className="ad-icon"
                onClick={() => setArchive([row.original.id])}
                aria-label={`آرشیو ${row.original.name}`}
              >
                <Archive size={15} />
              </button>
            </>
          )}
        </div>
      ),
    },
  ];
  return (
    <>
      <Heading
        title="محصولات، برای هر انتخاب."
        description="لپ‌تاپ‌ها و همراه‌های کوچک؛ مشخصات دقیق، قیمت و موجودی روشن."
      >
        {writable && (
          <Link className="ad-button" href="/adminpanel/products/create">
            <Plus size={17} />
            افزودن محصول
          </Link>
        )}
      </Heading>
      <div className="ad-summary-strip">
        <div>
          <span>همه پیکربندی‌ها</span>
          <strong>{number(state.products.length)}</strong>
        </div>
        <div>
          <span>محصولات منتشرشده</span>
          <strong>
            {number(
              state.products.filter((p) => p.status === "published").length,
            )}
          </strong>
        </div>
        <div>
          <span>کم‌موجود و ناموجود</span>
          <strong>
            {number(
              state.products.filter(
                (p) => (p.availableCount || 0) <= p.minStock,
              ).length,
            )}
          </strong>
        </div>
      </div>
      <DataTable
        data={rows}
        columns={columns}
        filename="mansoortech-products"
        onBulk={writable ? setArchive : undefined}
      >
        <select
          aria-label="فیلتر دسته محصولات"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="">همه دسته‌ها</option>
          <option value="laptop">لپ‌تاپ</option>
          <option value="accessory">لوازم جانبی</option>
        </select>
        <select
          aria-label="فیلتر برند محصولات"
          value={brand}
          onChange={(e) => setBrand(e.target.value)}
        >
          <option value="">همه برندها</option>
          {state.entities.brands?.map((b) => (
            <option key={b.id}>{String(b.name)}</option>
          ))}
        </select>
      </DataTable>
      {archive && (
        <Confirm
          title="آرشیو محصولات انتخاب‌شده"
          onClose={() => setArchive(null)}
          onConfirm={async () => {
            if (
              await mutate({
                action: "bulkArchive",
                module: "products",
                data: { ids: archive },
              })
            )
              setArchive(null);
          }}
        >
          محصول از فروشگاه خارج می‌شود؛ سفارش‌ها و سوابق آن حفظ خواهند شد.
        </Confirm>
      )}
    </>
  );
}
export function ProductForm({
  product,
  clone = false,
}: {
  product?: AdminProduct;
  clone?: boolean;
}) {
  const { state, session, mutate, busy, error } = useAdmin();
  const router = useRouter();
  const [tab, setTab] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [localError, setLocalError] = useState("");
  const defaults: Values = product
    ? {
        ...product,
        id: clone ? "" : product.id,
        sku: clone ? "" : product.sku,
        modelId: product.modelId || product.id,
        stock: clone ? 0 : product.stock,
        oldPrice: product.oldPrice || 0,
      }
    : {
        id: "",
        modelId: "",
        name: "",
        sku: "",
        brand: "Lenovo",
        category: "laptop",
        use: "developer",
        price: 0,
        cost: 0,
        oldPrice: 0,
        stock: 0,
        minStock: 2,
        cpu: "",
        gpu: "",
        ram: 16,
        storage: 512,
        screen: 14,
        resolution: "Full HD · 60Hz",
        condition: "دست‌دوم · درجه A",
        image: "/images/thinkpad-laptop.webp",
        gallery: ["/images/thinkpad-laptop.webp"],
        description: "",
        badge: "",
        warrantyId: "warranty-demo",
        status: "draft",
      };
  const form = useForm<Values>({
    resolver: zodResolver(productSchema),
    defaultValues: defaults,
  });
  const values = form.watch();
  const dirty = form.formState.isDirty;
  useEffect(() => {
    if (!dirty) return;
    const listener = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", listener);
    return () => window.removeEventListener("beforeunload", listener);
  }, [dirty]);
  if (!state) return null;
  if (!canWrite(session.role, "products"))
    return <Empty text="اجازه ویرایش محصول ندارید." />;
  const field = (
    key: keyof Values,
    label: string,
    type = "text",
    disabled = false,
  ) => (
    <label>
      {label}
      <input
        type={type}
        {...form.register(
          key,
          type === "number" ? { valueAsNumber: true } : {},
        )}
        disabled={disabled}
        dir={
          type === "number" ||
          ["id", "sku", "cpu", "gpu", "resolution", "modelId"].includes(key)
            ? "ltr"
            : undefined
        }
      />
      {form.formState.errors[key] && (
        <small className="ad-field-error">
          {String(form.formState.errors[key]?.message).match(/[\u0600-\u06ff]/)
            ? String(form.formState.errors[key]?.message)
            : "مقدار معتبر وارد کنید."}
        </small>
      )}
    </label>
  );
  const select = (
    key: keyof Values,
    label: string,
    options: [string, string][],
    disabled = false,
  ) => (
    <label>
      {label}
      <select {...form.register(key)} disabled={disabled} aria-label={label}>
        {options.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
    </label>
  );
  const cancel = () => {
    if (!dirty || window.confirm("تغییرات ذخیره‌نشده کنار گذاشته شوند؟"))
      router.push("/adminpanel/products");
  };
  const upload = async (file: File) => {
    setUploading(true);
    setLocalError("");
    try {
      const result = await uploadProductImage(file);
      form.setValue("gallery", [...values.gallery, result.url].slice(0, 12), {
        shouldDirty: true,
      });
      form.setValue("image", result.url, { shouldDirty: true });
    } catch (e) {
      setLocalError(e instanceof Error ? e.message : "بارگذاری انجام نشد.");
    } finally {
      setUploading(false);
    }
  };
  return (
    <>
      <Heading
        title={
          clone
            ? "پیکربندی جدید از این مدل"
            : product
              ? "ویرایش محصول"
              : "یک انتخاب تازه اضافه کنید."
        }
        description="هر پیکربندی، SKU و موجودی مستقل دارد؛ دستگاه‌ها بین پیکربندی‌ها مشترک شمرده نمی‌شوند."
      >
        <button className="ad-button secondary" onClick={cancel}>
          <ArrowRight size={16} />
          بازگشت
        </button>
      </Heading>
      <form
        onSubmit={form.handleSubmit(
          async (data) => {
            if (
              await mutate({
                action: "product",
                id: product && !clone ? product.id : undefined,
                data: { ...data, modelId: data.modelId || data.id },
              })
            ) {
              form.reset(data);
              router.push(`/adminpanel/products/${data.id}`);
            }
          },
          () => {
            setTab(0);
            setLocalError(
              "فیلدهای مشخص‌شده را بررسی کنید؛ بخش‌های دیگر فرم را نیز ببینید.",
            );
          },
        )}
      >
        <div className="ad-edit-layout">
          <div className="ad-card">
            <div className="ad-form-tabs">
              {[
                "اطلاعات محصول",
                "مشخصات سخت‌افزاری",
                "قیمت و فروش",
                "تصاویر",
              ].map((t, i) => (
                <button
                  type="button"
                  key={t}
                  className={tab === i ? "active" : ""}
                  onClick={() => setTab(i)}
                >
                  {t}
                </button>
              ))}
            </div>
            <div className="ad-form-section" hidden={tab !== 0}>
              <h2>اطلاعات عمومی</h2>
              <p>عنوان و مشخصات پایه در فروشگاه عمومی نمایش داده می‌شوند.</p>
              <div className="ad-form-grid">
                {field("name", "نام محصول *")}
                {field(
                  "id",
                  "شناسه و آدرس انگلیسی *",
                  "text",
                  Boolean(product && !clone),
                )}
                {field("sku", "SKU یکتا *")}
                {select(
                  "brand",
                  "برند",
                  state.entities.brands
                    .filter((b) => b.status === "active")
                    .map((b) => [String(b.name), String(b.name)]),
                )}
                {select(
                  "category",
                  "نوع محصول",
                  [
                    ["laptop", "لپ‌تاپ"],
                    ["accessory", "لوازم جانبی"],
                  ],
                  Boolean(product && !clone),
                )}
                {select("use", "کاربرد اصلی", Object.entries(useLabels))}
                {field("modelId", "شناسه گروه مدل / پیکربندی")}
                {field("condition", "وضعیت و درجه دستگاه *")}
                {field("badge", "برچسب محصول")}
                {select("status", "وضعیت انتشار", [
                  ["draft", "پیش‌نویس"],
                  ["published", "منتشرشده"],
                  ["archived", "آرشیو"],
                ])}
                <label className="ad-span-2">
                  توضیح محصول *
                  <textarea rows={5} {...form.register("description")} />
                  {form.formState.errors.description && (
                    <small className="ad-field-error">
                      حداقل ۱۰ کاراکتر توضیح وارد کنید.
                    </small>
                  )}
                </label>
              </div>
            </div>
            <div className="ad-form-section" hidden={tab !== 1}>
              <h2>مشخصات، روشن و دقیق</h2>
              <p>
                {values.category === "laptop"
                  ? "مشخصات این پیکربندی؛ گزارش سلامت هر دستگاه در بخش انبار ثبت می‌شود."
                  : "در اطلاعات CPU نوع اتصال و سازگاری لوازم جانبی را بنویسید؛ فیلدهای غیرمرتبط صفر باقی می‌مانند."}
              </p>
              <div className="ad-form-grid">
                {field(
                  "cpu",
                  values.category === "laptop"
                    ? "پردازنده و نسل"
                    : "اتصال و سازگاری",
                )}
                {field("gpu", "گرافیک")}
                {values.category === "laptop" && (
                  <>
                    {field("ram", "رم (GB)", "number")}
                    {field("storage", "حافظه (GB)", "number")}
                    {field("screen", "نمایشگر (اینچ)", "number")}
                    {field("resolution", "وضوح و نرخ نوسازی")}
                  </>
                )}
              </div>
            </div>
            <div className="ad-form-section" hidden={tab !== 2}>
              <h2>قیمت‌گذاری و موجودی</h2>
              <p>
                تمام مبالغ به افغانی هستند. موجودی محصول موجود از بخش انبار
                تغییر می‌کند.
              </p>
              <div className="ad-form-grid">
                {field("cost", "بهای خرید *", "number")}
                {field("price", "قیمت فروش *", "number")}
                {field(
                  "oldPrice",
                  "قیمت پیش از تخفیف (۰ = بدون تخفیف)",
                  "number",
                )}
                {field(
                  "stock",
                  "تعداد اولیه دستگاه / کالا",
                  "number",
                  Boolean(product && !clone),
                )}
                {field("minStock", "آستانه موجودی کم", "number")}
                {select("warrantyId", "سیاست گارانتی", [
                  ["", "نیازمند تأیید"],
                  ...state.entities.warranties.map(
                    (w) => [w.id, String(w.name)] as [string, string],
                  ),
                ])}
              </div>
            </div>
            <div className="ad-form-section" hidden={tab !== 3}>
              <h2>تصاویر و رسانه</h2>
              <p>
                برای فروش واقعی، تصویر همان دستگاه را جایگزین تصاویر مفهومی
                کنید.
              </p>
              <label
                className="ad-media-upload"
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const file = e.dataTransfer.files[0];
                  if (file) void upload(file);
                }}
              >
                <Upload size={22} />
                {uploading
                  ? "در حال بهینه‌سازی تصویر…"
                  : "انتخاب یا رهاکردن تصویر · تا ۵ مگابایت"}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  hidden
                  disabled={uploading}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) void upload(file);
                  }}
                />
              </label>
              <div className="ad-gallery-editor">
                {values.gallery.map((src, i) => (
                  <div
                    className={src === values.image ? "selected" : ""}
                    key={`${src}-${i}`}
                  >
                    <Image
                      src={src}
                      width={90}
                      height={70}
                      alt={`تصویر ${i + 1}`}
                    />
                    <div>
                      <button
                        type="button"
                        onClick={() =>
                          form.setValue("image", src, { shouldDirty: true })
                        }
                      >
                        {src === values.image ? "تصویر اصلی" : "انتخاب اصلی"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const gallery = values.gallery.filter(
                            (_, n) => n !== i,
                          );
                          if (!gallery.length) return;
                          form.setValue("gallery", gallery, {
                            shouldDirty: true,
                          });
                          if (values.image === src)
                            form.setValue("image", gallery[0], {
                              shouldDirty: true,
                            });
                        }}
                      >
                        حذف
                      </button>
                      {i > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            const gallery = [...values.gallery];
                            [gallery[i - 1], gallery[i]] = [
                              gallery[i],
                              gallery[i - 1],
                            ];
                            form.setValue("gallery", gallery, {
                              shouldDirty: true,
                            });
                          }}
                        >
                          جابه‌جایی
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              <div className="ad-form-grid">
                {field("image", "مسیر تصویر اصلی")}
              </div>
            </div>
            {(error || localError) && (
              <div className="ad-error" role="alert">
                {localError || error}
              </div>
            )}
            <div className="ad-form-footer">
              <span>تغییرات پس از ذخیره در فروشگاه نیز قابل مشاهده‌اند.</span>
              <button
                type="button"
                className="ad-button secondary"
                onClick={cancel}
              >
                انصراف
              </button>
              <button className="ad-button" disabled={busy || uploading}>
                {busy ? "در حال ذخیره…" : "ذخیره محصول"}
              </button>
            </div>
          </div>
          <aside className="ad-card">
            <div className="ad-preview">
              <Image
                src={
                  imageSchema.safeParse(values.image).success
                    ? values.image
                    : "/images/thinkpad-laptop.webp"
                }
                width={220}
                height={155}
                alt="پیش‌نمایش"
              />
              <Badge value={values.status} />
              <h3 dir="ltr">{values.name || "نام محصول"}</h3>
              <p dir="ltr">{values.cpu || "مشخصات سخت‌افزاری"}</p>
              <strong>{money(values.price || 0)}</strong>
            </div>
            <div className="ad-price-breakdown">
              <div>
                <span>بهای خرید</span>
                <b>{money(values.cost || 0)}</b>
              </div>
              <div>
                <span>سود ناخالص هر واحد</span>
                <b>{money((values.price || 0) - (values.cost || 0))}</b>
              </div>
              <div>
                <span>درصد سود روی خرید</span>
                <b>
                  {values.cost
                    ? number(
                        Math.round(
                          ((values.price - values.cost) / values.cost) * 100,
                        ),
                      )
                    : "—"}
                  %
                </b>
              </div>
            </div>
          </aside>
        </div>
      </form>
    </>
  );
}
export function ProductDetailAdmin({ id }: { id: string }) {
  const { state, session } = useAdmin();
  if (!state) return null;
  const p = state.products.find((p) => p.id === id);
  if (!p) return <Empty text="محصول پیدا نشد." />;
  return (
    <>
      <Heading
        title={p.name}
        description={`${p.sku} · آخرین ویرایش ${date(p.updatedAt)}`}
      >
        {canWrite(session.role, "products") && (
          <>
            <Link
              className="ad-button secondary"
              href={`/adminpanel/products/create?clone=${p.id}`}
            >
              <Copy size={16} />
              پیکربندی جدید
            </Link>
            <Link
              className="ad-button"
              href={`/adminpanel/products/${id}/edit`}
            >
              <Pencil size={16} />
              ویرایش محصول
            </Link>
          </>
        )}
      </Heading>
      <div className="ad-detail-grid">
        <section className="ad-card">
          <div className="ad-section-header">
            <h2>مشخصات پیکربندی</h2>
            <Badge value={p.status} />
          </div>
          <div className="ad-details">
            {[
              ["برند", p.brand],
              ["شناسه", p.id],
              ["پردازنده", p.cpu],
              ["گرافیک", p.gpu],
              ["رم", `${p.ram} GB`],
              ["حافظه", `${p.storage} GB`],
              ["نمایشگر", `${p.screen} / ${p.resolution}`],
              ["وضعیت دستگاه", p.condition],
              ["کاربرد", useLabels[p.use]],
              ["گروه مدل", p.modelId || p.id],
            ].map(([label, v]) => (
              <div key={label}>
                <small>{label}</small>
                <strong>{v}</strong>
              </div>
            ))}
            <div className="ad-span-2">
              <small>توضیح</small>
              <strong>{p.description}</strong>
            </div>
          </div>
        </section>
        <section className="ad-card">
          <div className="ad-preview">
            <Image src={p.image} width={250} height={190} alt={p.name} />
            <strong>{money(p.price)}</strong>
            <p>{number(p.availableCount || 0)} واحد آماده فروش</p>
            <Link
              href={"/product/?id=" + encodeURIComponent(id)}
              target="_blank"
              className="ad-button secondary"
            >
              مشاهده در فروشگاه
            </Link>
          </div>
          <div className="ad-price-breakdown">
            <div>
              <span>بهای خرید پیش‌فرض</span>
              <b>{money(p.cost)}</b>
            </div>
            <div>
              <span>سود ناخالص پیشنهادی</span>
              <b>{money(p.price - p.cost)}</b>
            </div>
          </div>
        </section>
      </div>
      <section className="ad-card">
        <div className="ad-section-header">
          <h2>دستگاه‌های مرتبط</h2>
          {canWrite(session.role, "inventory") && (
            <Link className="ad-text-button" href="/adminpanel/inventory">
              مدیریت انبار
            </Link>
          )}
        </div>
        <div className="ad-table-scroll">
          <table>
            <thead>
              <tr>
                <th>سریال</th>
                <th>سلامت باتری</th>
                <th>وضعیت</th>
                <th>گزارش</th>
              </tr>
            </thead>
            <tbody>
              {state.devices
                .filter((d) => d.productId === id)
                .map((d) => (
                  <tr key={d.id}>
                    <td dir="ltr">{d.serial}</td>
                    <td>{number(d.battery)}%</td>
                    <td>
                      <Badge value={d.status} />
                    </td>
                    <td>
                      <Link
                        className="ad-text-button"
                        href={`/adminpanel/inventory/devices/${d.id}`}
                      >
                        جزئیات دستگاه
                      </Link>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
