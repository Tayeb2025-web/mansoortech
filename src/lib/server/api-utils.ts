import "server-only";
import { NextResponse } from "next/server";
import { ZodError } from "zod";
export function json(value: unknown, status = 200) {
  return NextResponse.json(value, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}
export function apiError(error: unknown) {
  if (error instanceof ZodError)
    return json(
      {
        error: error.issues
          .map(
            (i) =>
              `${i.path.join(".")}: ${/[\u0600-\u06ff]/.test(i.message) ? i.message : "مقدار معتبر وارد کنید."}`,
          )
          .join(" · "),
      },
      400,
    );
  console.error(
    "Admin operation:",
    error instanceof Error ? error.message : "unknown error",
  );
  return json(
    { error: error instanceof Error ? error.message : "عملیات انجام نشد." },
    400,
  );
}
export async function readBody(request: Request) {
  if (Number(request.headers.get("content-length") || 0) > 100000)
    throw new Error("درخواست بیش از حد بزرگ است.");
  const text = await request.text();
  if (text.length > 100000) throw new Error("درخواست بیش از حد بزرگ است.");
  return JSON.parse(text) as unknown;
}
