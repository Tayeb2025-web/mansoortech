"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  X,
  Search,
  ChevronLeft,
  ChevronRight,
  Download,
  SlidersHorizontal,
  ArrowUpDown,
  Inbox,
} from "lucide-react";
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type SortingState,
} from "@tanstack/react-table";
import { statusLabels } from "@/lib/admin-config";
import { useAdmin } from "./provider";
import { number } from "@/lib/admin-format";
export { number, money, date } from "@/lib/admin-format";
export function Badge({ value }: { value: string }) {
  return (
    <span className={`ad-badge ad-status-${value}`}>
      {statusLabels[value] || value}
    </span>
  );
}
export function Heading({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="ad-page-heading">
      <div>
        <p className="ad-eyebrow">MANSOORTECH / فضای مدیریت</p>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      <div className="ad-heading-actions">{children}</div>
    </div>
  );
}
export function Modal({
  title,
  children,
  onClose,
}: {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const previous = document.activeElement as HTMLElement;
    const bodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    ref.current
      ?.querySelector<HTMLElement>("input,select,textarea,button,a")
      ?.focus();
    const listener = (e: KeyboardEvent) => {
      if (e.key === "Escape") close.current();
      if (e.key === "Tab") {
        const nodes = ref.current?.querySelectorAll<HTMLElement>(
          'button:not(:disabled),a,input:not(:disabled),select:not(:disabled),textarea:not(:disabled),[tabindex="0"]',
        );
        if (!nodes?.length) return;
        const first = nodes[0],
          last = nodes[nodes.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", listener);
    return () => {
      window.removeEventListener("keydown", listener);
      document.body.style.overflow = bodyOverflow;
      previous?.focus();
    };
  }, []);
  return (
    <div
      className="ad-modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="ad-modal"
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="ad-modal-header">
          <h2>{title}</h2>
          <button className="ad-icon" onClick={onClose} aria-label="بستن">
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
export function Confirm({
  title,
  onConfirm,
  onClose,
  children,
}: {
  title: string;
  onConfirm: () => void;
  onClose: () => void;
  children?: React.ReactNode;
}) {
  const { busy } = useAdmin();
  return (
    <Modal title={title} onClose={onClose}>
      <p className="ad-confirm-text">
        {children ||
          "این عملیات در اطلاعات فروشگاه ثبت خواهد شد. ادامه می‌دهید؟"}
      </p>
      <div className="ad-form-footer">
        <button className="ad-button secondary" onClick={onClose}>
          انصراف
        </button>
        <button className="ad-button" disabled={busy} onClick={onConfirm}>
          تأیید عملیات
        </button>
      </div>
    </Modal>
  );
}
export function Empty({
  text = "هنوز داده‌ای در این بخش نیست.",
}: {
  text?: string;
}) {
  return (
    <div className="ad-empty">
      <Inbox size={36} />
      <h3>چیزی برای نمایش نیست</h3>
      <p>{text}</p>
    </div>
  );
}
export function Skeleton() {
  return (
    <div className="ad-loading" role="status" aria-label="در حال دریافت داده">
      <div />
      <div />
      <div />
      <div />
    </div>
  );
}
export function csv(filename: string, columns: string[], rows: unknown[][]) {
  const escape = (v: unknown) => {
    let s = String(v ?? "");
    if (/^[\s]*[=+@-]/.test(s)) s = `'${s}`;
    return `"${s.replace(/"/g, '""')}"`;
  };
  const blob = new Blob(
    [
      "\uFEFF",
      [columns, ...rows].map((row) => row.map(escape).join(",")).join("\r\n"),
    ],
    { type: "text/csv;charset=utf-8" },
  );
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${filename}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
export function DataTable<T extends { id: string }>({
  data,
  columns,
  filename = "mansoortech",
  onBulk,
  bulkLabel = "آرشیو انتخاب‌شده‌ها",
  children,
}: {
  data: T[];
  columns: ColumnDef<T, unknown>[];
  filename?: string;
  onBulk?: (ids: string[]) => void;
  bulkLabel?: string;
  children?: React.ReactNode;
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("");
  const [sorting, setSorting] = useState<SortingState>([]);
  const [status, setStatus] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [selection, setSelection] = useState({});
  useEffect(() => {
    const t = setTimeout(() => setFilter(query), 200);
    return () => clearTimeout(t);
  }, [query]);
  const rows = useMemo(
    () =>
      data.filter((row) => {
        const record = row as unknown as Record<string, unknown>;
        const dateValue = String(
          record.createdAt || record.updatedAt || record.at || "",
        ).slice(0, 10);
        return (
          (!status || record.status === status) &&
          (!from || dateValue >= from) &&
          (!to || dateValue <= to)
        );
      }),
    [data, status, from, to],
  );
  const statuses = Array.from(
    new Set(
      data
        .map((row) =>
          String((row as unknown as Record<string, unknown>).status || ""),
        )
        .filter(Boolean),
    ),
  );
  const cols: ColumnDef<T, unknown>[] = onBulk
    ? [
        {
          id: "select",
          header: ({ table }) => (
            <input
              type="checkbox"
              aria-label="انتخاب همه ردیف‌ها"
              checked={table.getIsAllPageRowsSelected()}
              onChange={table.getToggleAllPageRowsSelectedHandler()}
            />
          ),
          cell: ({ row }) => (
            <input
              type="checkbox"
              aria-label={`انتخاب ${row.original.id}`}
              checked={row.getIsSelected()}
              onChange={row.getToggleSelectedHandler()}
            />
          ),
          enableSorting: false,
        },
        ...columns,
      ]
    : columns;
  const table = useReactTable({
    data: rows,
    columns: cols,
    getRowId: (r) => r.id,
    state: { globalFilter: filter, sorting, rowSelection: selection },
    onRowSelectionChange: setSelection,
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 8 } },
    globalFilterFn: "includesString",
  });
  const exportRows = () => {
    const selected = table.getFilteredSelectedRowModel().rows;
    const exportData = selected.length
      ? selected
      : table.getFilteredRowModel().rows;
    const visible = table
      .getVisibleLeafColumns()
      .filter((c) => c.accessorFn && c.id !== "select" && c.id !== "actions");
    csv(
      filename,
      visible.map((c) =>
        typeof c.columnDef.header === "string" ? c.columnDef.header : c.id,
      ),
      exportData.map((r) => visible.map((c) => r.getValue(c.id))),
    );
  };
  return (
    <div className="ad-table-card">
      <div className="ad-table-toolbar">
        <label className="ad-search-field">
          <Search size={18} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جست‌وجو در جدول…"
            aria-label="جست‌وجو در جدول"
          />
        </label>
        {statuses.length > 0 && (
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            aria-label="فیلتر وضعیت"
          >
            <option value="">همه وضعیت‌ها</option>
            {statuses.map((s) => (
              <option key={s} value={s}>
                {statusLabels[s] || s}
              </option>
            ))}
          </select>
        )}
        {children}
        <details className="ad-column-picker">
          <summary>
            <SlidersHorizontal size={17} />
            <span>ستون‌ها</span>
          </summary>
          <div>
            {table
              .getAllLeafColumns()
              .filter((c) => c.id !== "select" && c.id !== "actions")
              .map((c) => (
                <label key={c.id}>
                  <input
                    type="checkbox"
                    checked={c.getIsVisible()}
                    onChange={c.getToggleVisibilityHandler()}
                  />
                  {typeof c.columnDef.header === "string"
                    ? c.columnDef.header
                    : c.id}
                </label>
              ))}
          </div>
        </details>
        <button className="ad-button secondary compact" onClick={exportRows}>
          <Download size={16} />
          CSV
        </button>
      </div>
      <div className="ad-table-subtoolbar">
        <span>{number(table.getFilteredRowModel().rows.length)} رکورد</span>
        <label>
          از تاریخ
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            aria-label="از تاریخ"
          />
        </label>
        <label>
          تا تاریخ
          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            aria-label="تا تاریخ"
          />
        </label>
        {onBulk && table.getSelectedRowModel().rows.length > 0 && (
          <button
            className={`ad-text-button ${bulkLabel.startsWith("آرشیو") ? "danger" : ""}`}
            onClick={() =>
              onBulk(table.getSelectedRowModel().rows.map((r) => r.original.id))
            }
          >
            {bulkLabel} ({number(table.getSelectedRowModel().rows.length)})
          </button>
        )}
      </div>
      {table.getRowModel().rows.length ? (
        <div className="ad-table-scroll">
          <table>
            <thead>
              {table.getHeaderGroups().map((group) => (
                <tr key={group.id}>
                  {group.headers.map((header) => (
                    <th key={header.id}>
                      {header.column.getCanSort() ? (
                        <button
                          onClick={header.column.getToggleSortingHandler()}
                        >
                          {flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                          )}
                          <ArrowUpDown size={12} />
                        </button>
                      ) : (
                        flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )
                      )}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody>
              {table.getRowModel().rows.map((row) => (
                <tr key={row.id} data-selected={row.getIsSelected()}>
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <Empty text="فیلترها را تغییر دهید یا رکورد تازه‌ای اضافه کنید." />
      )}
      <div className="ad-pagination">
        <span>
          صفحه {number(table.getState().pagination.pageIndex + 1)} از{" "}
          {number(Math.max(1, table.getPageCount()))}
        </span>
        <div>
          <button
            className="ad-icon"
            disabled={!table.getCanPreviousPage()}
            onClick={() => table.previousPage()}
            aria-label="صفحه قبل"
          >
            <ChevronRight size={18} />
          </button>
          <button
            className="ad-icon"
            disabled={!table.getCanNextPage()}
            onClick={() => table.nextPage()}
            aria-label="صفحه بعد"
          >
            <ChevronLeft size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
