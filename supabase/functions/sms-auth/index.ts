import { Webhook } from "npm:standardwebhooks@1.0.0";
import { createSmsAuthHandler } from "./handler.ts";

const signingSecrets = (Deno.env.get("SEND_SMS_HOOK_SECRET") || "")
  .split("|")
  .map((value) => value.trim())
  .filter(Boolean);
const verifiers = signingSecrets.map((secret) => {
  const webhook = new Webhook(secret.replace(/^v1,whsec_/, ""));
  return (payload: string, headers: Record<string, string>) =>
    webhook.verify(payload, headers);
});

Deno.serve(
  createSmsAuthHandler(
    {
      apiKey: Deno.env.get("SMS_IR_API_KEY") || "",
      templateId: Number(Deno.env.get("SMS_IR_TEMPLATE_ID") || "145219"),
      signingSecrets,
    },
    verifiers,
  ),
);
