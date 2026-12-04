type HookConfig = {
  apiKey: string;
  templateId: number;
  signingSecrets: string[];
};
type VerifyWebhook = (
  payload: string,
  headers: Record<string, string>,
) => unknown;
type Outcome = { status: number; message?: string };
type HookEvent = { user?: { phone?: unknown }; sms?: { otp?: unknown } };

const json = (outcome: Outcome) =>
  new Response(
    JSON.stringify(
      outcome.status === 200
        ? {}
        : { error: { http_code: outcome.status, message: outcome.message } },
    ),
    {
      status: outcome.status,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
      },
    },
  );

/** This endpoint is called by Supabase Auth, never directly by the browser. */
export function createSmsAuthHandler(
  config: HookConfig,
  verifiers: VerifyWebhook[],
  sendRequest: typeof fetch = fetch,
) {
  // Best-effort deduplication of Auth retries on this worker. No OTPs or numbers
  // are stored; native Supabase Auth remains responsible for OTP/rate limits.
  const deliveries = new Map<
    string,
    { until: number; result: Promise<Outcome> }
  >();
  return async (request: Request): Promise<Response> => {
    if (request.method !== "POST")
      return json({ status: 405, message: "Method not allowed" });
    if (
      !config.apiKey ||
      !Number.isSafeInteger(config.templateId) ||
      config.templateId < 1 ||
      !config.signingSecrets.length ||
      !verifiers.length
    ) {
      return json({
        status: 503,
        message: "سرویس ارسال پیامک پیکربندی نشده است.",
      });
    }
    if (Number(request.headers.get("content-length")) > 262144)
      return json({ status: 413, message: "Payload too large" });
    const payload = await request.text();
    if (new TextEncoder().encode(payload).length > 262144)
      return json({ status: 413, message: "Payload too large" });
    const headers = Object.fromEntries(request.headers);
    let event: HookEvent | undefined;
    for (const verify of verifiers) {
      try {
        event = verify(payload, headers) as HookEvent;
        break;
      } catch {
        /* Try a rotated signing secret. */
      }
    }
    if (!event)
      return json({ status: 401, message: "Invalid webhook signature" });
    const phone =
      typeof event.user?.phone === "string"
        ? event.user.phone.replace(/^\+/, "")
        : "";
    const otp = typeof event.sms?.otp === "string" ? event.sms.otp : "";
    if (!/^(989\d{9}|937\d{8})$/.test(phone) || !/^\d{6}$/.test(otp)) {
      return json({ status: 422, message: "شماره یا کد تأیید معتبر نیست." });
    }
    const webhookId = request.headers.get("webhook-id");
    if (!webhookId || webhookId.length > 256)
      return json({ status: 401, message: "Invalid webhook identifier" });
    const now = Date.now();
    for (const [id, delivery] of deliveries)
      if (delivery.until <= now) deliveries.delete(id);
    const existing = deliveries.get(webhookId);
    if (existing) return json(await existing.result);
    if (deliveries.size >= 1024)
      deliveries.delete(deliveries.keys().next().value!);

    async function deliver(): Promise<Outcome> {
      try {
        const response = await sendRequest(
          "https://api.sms.ir/v1/send/verify",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
              "X-API-KEY": config.apiKey,
            },
            body: JSON.stringify({
              // Iran's provider format is national. Afghan numbers must retain +93;
              // never reinterpret an Afghan mobile as an Iranian recipient.
              mobile: phone.startsWith("98")
                ? "0" + phone.slice(2)
                : "+" + phone,
              templateId: config.templateId,
              parameters: [{ name: "CODE", value: otp }],
            }),
            signal: AbortSignal.timeout(3500),
            redirect: "error",
          },
        );
        const data = (await response.json().catch(() => null)) as {
          status?: unknown;
        } | null;
        if (!response.ok || data?.status !== 1) {
          // Provider responses can contain personal data. Log status codes only.
          console.warn(
            "SMS.ir delivery rejected",
            response.status,
            typeof data?.status === "number" ? data.status : "invalid_response",
          );
          return {
            status: 502,
            message: phone.startsWith("93")
              ? "ارسال پیامک به افغانستان از این مسیر انجام نشد؛ با ایمیل وارد شوید یا با پشتیبانی تماس بگیرید."
              : "ارسال پیامک انجام نشد؛ کمی بعد دوباره تلاش کنید یا با ایمیل وارد شوید.",
          };
        }
        return { status: 200 };
      } catch {
        return {
          status: 502,
          message: "ارتباط با سرویس پیامک برقرار نشد؛ دوباره تلاش کنید.",
        };
      }
    }
    const result = deliver();
    deliveries.set(webhookId, { until: now + 300000, result });
    const outcome = await result;
    if (outcome.status !== 200) deliveries.delete(webhookId);
    return json(outcome);
  };
}
