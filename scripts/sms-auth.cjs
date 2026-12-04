const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const path = require("node:path");
const fs = require("node:fs/promises");
const esbuild = require("esbuild");
const { Webhook } = require("standardwebhooks");

(async () => {
  await fs.mkdir("test-results", { recursive: true });
  for (const [name, entry] of [
    ["sms-handler", "supabase/functions/sms-auth/handler.ts"],
    ["phone-auth", "src/lib/phone-auth.ts"],
  ]) {
    await esbuild.build({
      entryPoints: [entry],
      outfile: `test-results/${name}.cjs`,
      bundle: true,
      platform: "node",
      format: "cjs",
    });
  }
  const { createSmsAuthHandler } = require(
    path.resolve("test-results/sms-handler.cjs"),
  );
  const { normalizePhone, latinDigits } = require(
    path.resolve("test-results/phone-auth.cjs"),
  );
  assert.equal(latinDigits("۱۲۳٤٥٦"), "123456");
  assert.equal(normalizePhone("۰۹۱۲ ۳۴۵ ۶۷۸۹", "IR").phone, "+989123456789");
  assert.equal(normalizePhone("070 123 4567", "AF").phone, "+93701234567");
  assert.equal(normalizePhone("0093701234567", "IR").phone, "+93701234567");
  assert.equal(
    normalizePhone("+98 (912) 345-6789", "AF").phone,
    "+989123456789",
  );
  for (const number of [
    "+15551234567",
    "0912abc3456789",
    "123",
    "+9891234567890",
  ])
    assert.throws(() => normalizePhone(number, "IR"));
  const secret = crypto.randomBytes(32).toString("base64");
  const webhook = new Webhook(secret);
  const calls = [];
  let providerStatus = 1;
  const config = {
    apiKey: "TEST_ONLY_KEY",
    templateId: 145219,
    signingSecrets: [secret],
  };
  const handler = createSmsAuthHandler(
    config,
    [(body, headers) => webhook.verify(body, headers)],
    async (url, options) => {
      calls.push({ url, ...options, body: JSON.parse(options.body) });
      return Response.json({ status: providerStatus });
    },
  );
  function signed(phone = "989123456789", options = {}) {
    const body = JSON.stringify({ user: { phone }, sms: { otp: "123456" } });
    const timestamp = options.old ? new Date(Date.now() - 600000) : new Date();
    const id = options.id || crypto.randomUUID();
    const signature = webhook.sign(id, timestamp, body);
    return new Request("https://example.test/sms-auth", {
      method: "POST",
      headers: {
        "webhook-id": id,
        "webhook-timestamp": String(Math.floor(timestamp.getTime() / 1000)),
        "webhook-signature": signature,
      },
      body: options.tampered ? body.replace("123456", "000000") : body,
    });
  }
  assert.equal(
    (
      await handler(
        new Request("https://example.test", { method: "POST", body: "{}" }),
      )
    ).status,
    401,
  );
  assert.equal((await handler(signed(undefined, { old: true }))).status, 401);
  assert.equal(
    (await handler(signed(undefined, { tampered: true }))).status,
    401,
  );
  assert.equal(
    calls.length,
    0,
    "Unsigned, stale, and modified requests cannot send SMS",
  );
  assert.equal((await handler(signed("15551234567"))).status, 422);
  assert.equal(calls.length, 0);
  const id = crypto.randomUUID();
  const [first, retry] = await Promise.all([
    handler(signed(undefined, { id })),
    handler(signed(undefined, { id })),
  ]);
  assert.equal(first.status, 200);
  assert.equal(retry.status, 200);
  assert.equal(
    calls.length,
    1,
    "Same-worker Auth retries do not duplicate sends",
  );
  assert.equal(calls[0].url, "https://api.sms.ir/v1/send/verify");
  assert.equal(calls[0].headers["X-API-KEY"], "TEST_ONLY_KEY");
  assert.deepEqual(calls[0].body, {
    mobile: "09123456789",
    templateId: 145219,
    parameters: [{ name: "CODE", value: "123456" }],
  });
  assert.deepEqual(
    await first.json(),
    {},
    "Hook never returns an OTP or API key",
  );
  assert.equal((await handler(signed("+93701234567"))).status, 200);
  assert.equal(
    calls[1].body.mobile,
    "+93701234567",
    "Afghan country code is never stripped or changed to Iran",
  );
  providerStatus = 113;
  const failed = await handler(signed());
  assert.equal(failed.status, 502);
  assert.doesNotMatch(await failed.text(), /123456|TEST_ONLY_KEY/);
  const missing = createSmsAuthHandler({ ...config, apiKey: "" }, []);
  assert.equal((await missing(signed())).status, 503);
  const offline = createSmsAuthHandler(
    config,
    [(body, headers) => webhook.verify(body, headers)],
    async () => {
      throw new Error("provider unavailable");
    },
  );
  assert.equal((await offline(signed())).status, 502);
  console.log(
    "PASS: IR/AF normalization, real webhook signatures, stale/tampered/unsigned rejection, template mapping, retry deduplication, and provider/configuration failure handling. No real SMS sent.",
  );
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
