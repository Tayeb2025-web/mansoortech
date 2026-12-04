// supabase/functions/mansoortech-api/source.ts
import { createClient } from "npm:@supabase/supabase-js@2.117.3";
import { createHash as createHash2, randomUUID as randomUUID3 } from "node:crypto";
import { z as z3 } from "npm:zod@4.6.5";

// src/lib/server/admin-engine.ts
import { createHash, randomUUID as randomUUID2 } from "node:crypto";
import { z as z2 } from "npm:zod@4.6.5";

// src/lib/admin-config.ts
var roleLabels = {
  admin: "\u0645\u062F\u06CC\u0631 \u06A9\u0644",
  manager: "\u0645\u062F\u06CC\u0631 \u0641\u0631\u0648\u0634\u06AF\u0627\u0647",
  inventory: "\u0645\u0633\u0626\u0648\u0644 \u0627\u0646\u0628\u0627\u0631",
  accountant: "\u0645\u0633\u0626\u0648\u0644 \u0645\u0627\u0644\u06CC",
  support: "\u067E\u0634\u062A\u06CC\u0628\u0627\u0646\u06CC",
  content: "\u0645\u062F\u06CC\u0631 \u0645\u062D\u062A\u0648\u0627",
  analyst: "\u062A\u062D\u0644\u06CC\u0644\u06AF\u0631 \u0641\u0642\u0637\u200C\u062E\u0648\u0627\u0646\u062F\u0646\u06CC"
};
var statusLabels = {
  published: "\u0645\u0646\u062A\u0634\u0631\u0634\u062F\u0647",
  draft: "\u067E\u06CC\u0634\u200C\u0646\u0648\u06CC\u0633",
  archived: "\u0622\u0631\u0634\u06CC\u0648",
  new: "\u062C\u062F\u06CC\u062F",
  confirmed: "\u062A\u0623\u06CC\u06CC\u062F\u0634\u062F\u0647",
  preparing: "\u062F\u0631 \u0622\u0645\u0627\u062F\u0647\u200C\u0633\u0627\u0632\u06CC",
  ready: "\u0622\u0645\u0627\u062F\u0647",
  shipped: "\u0627\u0631\u0633\u0627\u0644\u200C\u0634\u062F\u0647",
  delivered: "\u062A\u062D\u0648\u06CC\u0644\u200C\u0634\u062F\u0647",
  completed: "\u062A\u06A9\u0645\u06CC\u0644\u200C\u0634\u062F\u0647",
  cancelled: "\u0644\u063A\u0648\u0634\u062F\u0647",
  pending: "\u062F\u0631 \u0627\u0646\u062A\u0638\u0627\u0631",
  success: "\u0645\u0648\u0641\u0642",
  failed: "\u0646\u0627\u0645\u0648\u0641\u0642",
  testing: "\u062F\u0631 \u0627\u0646\u062A\u0638\u0627\u0631 \u062A\u0633\u062A",
  repair: "\u062F\u0631 \u062A\u0639\u0645\u06CC\u0631",
  reserved: "\u0631\u0632\u0631\u0648\u0634\u062F\u0647",
  sold: "\u0641\u0631\u0648\u062E\u062A\u0647\u200C\u0634\u062F\u0647",
  damaged: "\u0622\u0633\u06CC\u0628\u200C\u062F\u06CC\u062F\u0647",
  active: "\u0641\u0639\u0627\u0644",
  inactive: "\u063A\u06CC\u0631\u0641\u0639\u0627\u0644",
  reviewing: "\u062F\u0631 \u0628\u0631\u0631\u0633\u06CC",
  quoted: "\u067E\u06CC\u0634\u0646\u0647\u0627\u062F \u0622\u0645\u0627\u062F\u0647",
  accepted: "\u067E\u0630\u06CC\u0631\u0641\u062A\u0647",
  rejected: "\u0631\u062F\u0634\u062F\u0647",
  closed: "\u0628\u0633\u062A\u0647\u200C\u0634\u062F\u0647",
  received: "\u062F\u0631\u06CC\u0627\u0641\u062A\u200C\u0634\u062F\u0647",
  approved: "\u062A\u0623\u06CC\u06CC\u062F\u0634\u062F\u0647",
  returned: "\u0628\u0627\u0632\u06AF\u0634\u062A\u0647",
  unread: "\u062E\u0648\u0627\u0646\u062F\u0647\u200C\u0646\u0634\u062F\u0647",
  read: "\u062E\u0648\u0627\u0646\u062F\u0647\u200C\u0634\u062F\u0647",
  income: "\u062F\u0631\u0622\u0645\u062F",
  expense: "\u0647\u0632\u06CC\u0646\u0647",
  receivable: "\u062F\u0631\u06CC\u0627\u0641\u062A\u0646\u06CC",
  payable: "\u067E\u0631\u062F\u0627\u062E\u062A\u0646\u06CC",
  cash: "\u067E\u0631\u062F\u0627\u062E\u062A \u0647\u0646\u06AF\u0627\u0645 \u062A\u062D\u0648\u06CC\u0644",
  hesabpay: "\u062D\u0633\u0627\u0628\u200C\u067E\u06CC \u0646\u0645\u0627\u06CC\u0634\u06CC"
};
var status = (values) => ({
  key: "status",
  label: "\u0648\u0636\u0639\u06CC\u062A",
  type: "select",
  options: values.map((v) => [v, statusLabels[v] || v]),
  required: true
});
var text = (key2, label, required = true) => ({
  key: key2,
  label,
  required
});
var num = (key2, label, max = 1e8) => ({
  key: key2,
  label,
  type: "number",
  min: 0,
  max,
  required: true
});
var modules = {
  categories: {
    label: "\u062F\u0633\u062A\u0647\u200C\u0628\u0646\u062F\u06CC\u200C\u0647\u0627",
    description: "\u0633\u0627\u062E\u062A\u0627\u0631 \u06A9\u0627\u062A\u0627\u0644\u0648\u06AF \u0648 \u062A\u0631\u062A\u06CC\u0628 \u0646\u0645\u0627\u06CC\u0634 \u062F\u0633\u062A\u0647\u200C\u0647\u0627\u06CC \u0641\u0631\u0648\u0634\u06AF\u0627\u0647",
    create: false,
    columns: ["name", "code", "status"],
    fields: [
      text("name", "\u0646\u0627\u0645 \u062F\u0633\u062A\u0647"),
      { ...text("code", "\u06A9\u062F \u062F\u0633\u062A\u0647"), readonly: true },
      text("description", "\u062A\u0648\u0636\u06CC\u062D", false),
      num("position", "\u062A\u0631\u062A\u06CC\u0628 \u0646\u0645\u0627\u06CC\u0634"),
      status(["active", "inactive"])
    ]
  },
  brands: {
    label: "\u0628\u0631\u0646\u062F\u0647\u0627",
    description: "\u0628\u0631\u0646\u062F\u0647\u0627\u06CC \u0622\u0634\u0646\u0627\u061B \u0627\u0637\u0644\u0627\u0639\u0627\u062A \u0645\u0634\u062A\u0631\u06A9 \u067E\u0646\u0644 \u0648 \u0641\u0631\u0648\u0634\u06AF\u0627\u0647",
    create: true,
    columns: ["name", "description", "status"],
    fields: [
      text("name", "\u0646\u0627\u0645 \u0628\u0631\u0646\u062F"),
      text("image", "\u0645\u0633\u06CC\u0631 \u062A\u0635\u0648\u06CC\u0631"),
      text("description", "\u062A\u0648\u0636\u06CC\u062D"),
      num("position", "\u062A\u0631\u062A\u06CC\u0628 \u0646\u0645\u0627\u06CC\u0634"),
      status(["active", "inactive"])
    ]
  },
  warehouses: {
    label: "\u0627\u0646\u0628\u0627\u0631\u0647\u0627",
    description: "\u0645\u062D\u0644 \u0646\u06AF\u0647\u062F\u0627\u0631\u06CC\u060C \u0645\u0633\u0626\u0648\u0644 \u0648 \u0627\u0637\u0644\u0627\u0639\u0627\u062A \u062A\u0645\u0627\u0633",
    create: true,
    columns: ["name", "code", "manager", "status"],
    fields: [
      text("name", "\u0646\u0627\u0645 \u0627\u0646\u0628\u0627\u0631"),
      text("code", "\u06A9\u062F \u0627\u0646\u0628\u0627\u0631"),
      text("manager", "\u0645\u0633\u0626\u0648\u0644"),
      text("address", "\u0646\u0634\u0627\u0646\u06CC", false),
      status(["active", "inactive"])
    ]
  },
  customers: {
    label: "\u0645\u0634\u062A\u0631\u06CC\u0627\u0646",
    description: "\u067E\u0631\u0648\u0646\u062F\u0647 \u0645\u0634\u062A\u0631\u06CC \u0648 \u0627\u0631\u062A\u0628\u0627\u0637 \u0628\u0627 \u0633\u0641\u0627\u0631\u0634\u200C\u0647\u0627 \u0648 \u062F\u0631\u062E\u0648\u0627\u0633\u062A\u200C\u0647\u0627",
    create: true,
    columns: ["name", "phone", "city", "status"],
    fields: [
      text("name", "\u0646\u0627\u0645 \u0645\u0634\u062A\u0631\u06CC"),
      text("phone", "\u0634\u0645\u0627\u0631\u0647 \u062A\u0645\u0627\u0633"),
      text("city", "\u0634\u0647\u0631 / \u0648\u0644\u0627\u06CC\u062A"),
      text("address", "\u0646\u0634\u0627\u0646\u06CC", false),
      text("notes", "\u06CC\u0627\u062F\u062F\u0627\u0634\u062A \u062F\u0627\u062E\u0644\u06CC", false),
      status(["active", "inactive"])
    ]
  },
  requests: {
    label: "\u0645\u0634\u0627\u0648\u0631\u0647 \u0648 \u067E\u06CC\u06A9\u0631\u0628\u0646\u062F\u06CC",
    description: "\u0627\u0632 \u0628\u0648\u062F\u062C\u0647 \u0648 \u0646\u06CC\u0627\u0632 \u0645\u0634\u062A\u0631\u06CC\u060C \u062A\u0627 \u06CC\u06A9 \u0627\u0646\u062A\u062E\u0627\u0628 \u062F\u0631\u0633\u062A",
    create: true,
    columns: ["name", "type", "budget", "use", "status"],
    fields: [
      text("name", "\u0646\u0627\u0645 \u062F\u0631\u062E\u0648\u0627\u0633\u062A\u200C\u06A9\u0646\u0646\u062F\u0647"),
      text("phone", "\u0634\u0645\u0627\u0631\u0647 \u062A\u0645\u0627\u0633"),
      {
        key: "type",
        label: "\u0646\u0648\u0639 \u062F\u0631\u062E\u0648\u0627\u0633\u062A",
        type: "select",
        options: [
          ["consultation", "\u0645\u0634\u0627\u0648\u0631\u0647 \u062E\u0631\u06CC\u062F"],
          ["configuration", "\u067E\u06CC\u06A9\u0631\u0628\u0646\u062F\u06CC \u062F\u0644\u062E\u0648\u0627\u0647"]
        ],
        required: true
      },
      text("use", "\u06A9\u0627\u0631\u0628\u0631\u062F \u0627\u0635\u0644\u06CC"),
      num("budget", "\u0628\u0648\u062F\u062C\u0647 (\u0627\u0641\u063A\u0627\u0646\u06CC)"),
      {
        key: "message",
        label: "\u0645\u0634\u062E\u0635\u0627\u062A \u062F\u0631\u062E\u0648\u0627\u0633\u062A\u06CC",
        type: "textarea",
        required: true
      },
      text("assignee", "\u06A9\u0627\u0631\u0634\u0646\u0627\u0633", false),
      num("quote", "\u0645\u0628\u0644\u063A \u067E\u06CC\u0634\u0646\u0647\u0627\u062F (\u0627\u0641\u063A\u0627\u0646\u06CC)"),
      text("notes", "\u0646\u062A\u06CC\u062C\u0647 \u0628\u0631\u0631\u0633\u06CC \u0633\u0627\u0632\u06AF\u0627\u0631\u06CC", false),
      status(["new", "reviewing", "quoted", "accepted", "rejected", "closed"])
    ]
  },
  warranties: {
    label: "\u0633\u06CC\u0627\u0633\u062A\u200C\u0647\u0627\u06CC \u06AF\u0627\u0631\u0627\u0646\u062A\u06CC",
    description: "\u0634\u0631\u0627\u06CC\u0637 \u062A\u0623\u06CC\u06CC\u062F\u0634\u062F\u0647\u061B \u0646\u0633\u062E\u0647 \u0633\u06CC\u0627\u0633\u062A \u062F\u0631 \u0633\u0641\u0627\u0631\u0634 \u062D\u0641\u0638 \u0645\u06CC\u200C\u0634\u0648\u062F",
    create: true,
    columns: ["name", "days", "coverage", "status"],
    fields: [
      text("name", "\u0639\u0646\u0648\u0627\u0646 \u0633\u06CC\u0627\u0633\u062A"),
      num("days", "\u0645\u062F\u062A (\u0631\u0648\u0632)", 3650),
      {
        key: "coverage",
        label: "\u067E\u0648\u0634\u0634 \u0648 \u0634\u0631\u0627\u06CC\u0637",
        type: "textarea",
        required: true
      },
      text("exclusions", "\u0627\u0633\u062A\u062B\u0646\u0627\u0647\u0627", false),
      status(["draft", "active", "inactive"])
    ]
  },
  "service-cases": {
    label: "\u062E\u062F\u0645\u0627\u062A \u0648 \u06AF\u0627\u0631\u0627\u0646\u062A\u06CC",
    description: "\u062F\u0631\u06CC\u0627\u0641\u062A \u062F\u0633\u062A\u06AF\u0627\u0647\u060C \u0628\u0631\u0631\u0633\u06CC \u0641\u0646\u06CC \u0648 \u067E\u06CC\u06AF\u06CC\u0631\u06CC \u062A\u0639\u0645\u06CC\u0631",
    create: true,
    columns: ["name", "orderId", "serial", "cost", "status"],
    fields: [
      text("name", "\u0639\u0646\u0648\u0627\u0646 \u067E\u0631\u0648\u0646\u062F\u0647"),
      text("orderId", "\u0634\u0645\u0627\u0631\u0647 \u0633\u0641\u0627\u0631\u0634"),
      text("serial", "\u0633\u0631\u06CC\u0627\u0644 \u062F\u0633\u062A\u06AF\u0627\u0647"),
      text("issue", "\u0634\u0631\u062D \u0645\u0634\u06A9\u0644"),
      text("condition", "\u0648\u0636\u0639\u06CC\u062A \u0648 \u0627\u0642\u0644\u0627\u0645 \u062A\u062D\u0648\u06CC\u0644\u06CC"),
      text("technician", "\u06A9\u0627\u0631\u0634\u0646\u0627\u0633", false),
      text("notes", "\u0646\u062A\u06CC\u062C\u0647 \u0628\u0631\u0631\u0633\u06CC \u0648 \u0642\u0637\u0639\u0627\u062A", false),
      num("cost", "\u0647\u0632\u06CC\u0646\u0647 (\u0627\u0641\u063A\u0627\u0646\u06CC)"),
      status([
        "new",
        "received",
        "reviewing",
        "repair",
        "ready",
        "delivered",
        "closed"
      ])
    ]
  },
  returns: {
    label: "\u0645\u0631\u062C\u0648\u0639\u06CC\u200C\u0647\u0627",
    description: "\u0628\u0631\u0631\u0633\u06CC \u0633\u0631\u06CC\u0627\u0644\u060C \u0648\u0636\u0639\u06CC\u062A \u062F\u0633\u062A\u06AF\u0627\u0647 \u0648 \u062A\u0635\u0645\u06CC\u0645 \u0645\u0631\u062C\u0648\u0639\u06CC",
    create: true,
    columns: ["name", "orderId", "reason", "status"],
    fields: [
      text("name", "\u0639\u0646\u0648\u0627\u0646 \u062F\u0631\u062E\u0648\u0627\u0633\u062A"),
      text("orderId", "\u0634\u0645\u0627\u0631\u0647 \u0633\u0641\u0627\u0631\u0634"),
      text("reason", "\u062F\u0644\u06CC\u0644 \u062F\u0631\u062E\u0648\u0627\u0633\u062A"),
      text("notes", "\u0646\u062A\u06CC\u062C\u0647 \u0628\u0631\u0631\u0633\u06CC \u0648 \u062A\u0637\u0628\u06CC\u0642 \u0633\u0631\u06CC\u0627\u0644", false),
      status([
        "new",
        "reviewing",
        "approved",
        "rejected",
        "received",
        "closed"
      ])
    ]
  },
  discounts: {
    label: "\u062A\u062E\u0641\u06CC\u0641\u200C\u0647\u0627",
    description: "\u06A9\u062F \u062A\u062E\u0641\u06CC\u0641\u060C \u0645\u062D\u062F\u0648\u062F\u06CC\u062A \u0645\u0635\u0631\u0641 \u0648 \u062A\u0627\u0631\u06CC\u062E \u0627\u0639\u062A\u0628\u0627\u0631",
    create: true,
    columns: ["name", "code", "percent", "status"],
    fields: [
      text("name", "\u0639\u0646\u0648\u0627\u0646 \u062A\u062E\u0641\u06CC\u0641"),
      text("code", "\u06A9\u062F \u062A\u062E\u0641\u06CC\u0641"),
      num("percent", "\u062F\u0631\u0635\u062F", 100),
      num("maxAmount", "\u062D\u062F\u0627\u06A9\u062B\u0631 \u062A\u062E\u0641\u06CC\u0641 (\u0627\u0641\u063A\u0627\u0646\u06CC)"),
      num("minimum", "\u062D\u062F\u0627\u0642\u0644 \u0633\u0641\u0627\u0631\u0634"),
      num("limit", "\u0633\u0642\u0641 \u062F\u0641\u0639\u0627\u062A \u0627\u0633\u062A\u0641\u0627\u062F\u0647", 1e5),
      { key: "endDate", label: "\u067E\u0627\u06CC\u0627\u0646 \u0627\u0639\u062A\u0628\u0627\u0631", type: "date", required: true },
      status(["active", "inactive"])
    ]
  },
  suppliers: {
    label: "\u062A\u0623\u0645\u06CC\u0646\u200C\u06A9\u0646\u0646\u062F\u06AF\u0627\u0646",
    description: "\u0627\u0637\u0644\u0627\u0639\u0627\u062A \u062A\u0645\u0627\u0633\u060C \u062E\u0631\u06CC\u062F\u0647\u0627 \u0648 \u062D\u0633\u0627\u0628 \u062A\u0623\u0645\u06CC\u0646\u200C\u06A9\u0646\u0646\u062F\u0647",
    create: true,
    columns: ["name", "company", "phone", "status"],
    fields: [
      text("name", "\u0646\u0627\u0645 \u062A\u0623\u0645\u06CC\u0646\u200C\u06A9\u0646\u0646\u062F\u0647"),
      text("company", "\u0634\u0631\u06A9\u062A"),
      text("phone", "\u0634\u0645\u0627\u0631\u0647 \u062A\u0645\u0627\u0633"),
      text("address", "\u0646\u0634\u0627\u0646\u06CC", false),
      text("notes", "\u06CC\u0627\u062F\u062F\u0627\u0634\u062A", false),
      status(["active", "inactive"])
    ]
  },
  purchases: {
    label: "\u062E\u0631\u06CC\u062F\u0647\u0627",
    description: "\u062B\u0628\u062A \u062E\u0631\u06CC\u062F\u061B \u062F\u0631\u06CC\u0627\u0641\u062A \u06A9\u0627\u0644\u0627 \u0628\u0627 \u06AF\u0631\u062F\u0634 \u0627\u0646\u0628\u0627\u0631 \u0627\u0646\u062C\u0627\u0645 \u0645\u06CC\u200C\u0634\u0648\u062F",
    create: true,
    columns: [
      "name",
      "supplierId",
      "productId",
      "quantity",
      "amount",
      "status"
    ],
    fields: [
      text("name", "\u0639\u0646\u0648\u0627\u0646 \u062E\u0631\u06CC\u062F"),
      text("supplierId", "\u0634\u0646\u0627\u0633\u0647 \u062A\u0623\u0645\u06CC\u0646\u200C\u06A9\u0646\u0646\u062F\u0647"),
      text("productId", "\u0634\u0646\u0627\u0633\u0647 \u0645\u062D\u0635\u0648\u0644"),
      num("quantity", "\u062A\u0639\u062F\u0627\u062F", 1e3),
      num("amount", "\u0645\u0628\u0644\u063A \u06A9\u0644 (\u0627\u0641\u063A\u0627\u0646\u06CC)"),
      num("paid", "\u0645\u0628\u0644\u063A \u067E\u0631\u062F\u0627\u062E\u062A\u200C\u0634\u062F\u0647"),
      text("notes", "\u06CC\u0627\u062F\u062F\u0627\u0634\u062A", false),
      status(["new", "received", "cancelled"])
    ]
  },
  accounting: {
    label: "\u0627\u0633\u0646\u0627\u062F \u0645\u0627\u0644\u06CC",
    description: "\u062B\u0628\u062A \u0647\u0632\u06CC\u0646\u0647\u200C\u0647\u0627 \u0648 \u062F\u0631\u06CC\u0627\u0641\u062A\u0646\u06CC\u200C\u0647\u0627 \u062F\u0631 \u06A9\u0646\u0627\u0631 \u06AF\u0632\u0627\u0631\u0634 \u0641\u0631\u0648\u0634",
    create: true,
    columns: ["name", "type", "amount", "reference"],
    fields: [
      text("name", "\u0634\u0631\u062D \u0633\u0646\u062F"),
      {
        key: "type",
        label: "\u0646\u0648\u0639",
        type: "select",
        options: ["expense", "receivable", "payable"].map((v) => [
          v,
          statusLabels[v]
        ]),
        required: true
      },
      num("amount", "\u0645\u0628\u0644\u063A (\u0627\u0641\u063A\u0627\u0646\u06CC)"),
      text("reference", "\u0645\u0631\u062C\u0639", false),
      { key: "date", label: "\u062A\u0627\u0631\u06CC\u062E", type: "date", required: true },
      text("notes", "\u06CC\u0627\u062F\u062F\u0627\u0634\u062A", false)
    ]
  },
  content: {
    label: "\u0645\u062D\u062A\u0648\u0627\u06CC \u0641\u0631\u0648\u0634\u06AF\u0627\u0647",
    description: "\u0645\u062A\u0646 \u0642\u0627\u0628\u0644 \u0627\u0646\u062A\u0634\u0627\u0631 \u0628\u0631\u0627\u06CC \u0635\u0641\u062D\u0627\u062A \u0641\u0639\u0644\u06CC \u0645\u0646\u0635\u0648\u0631\u062A\u06A9",
    create: true,
    columns: ["name", "page", "status"],
    fields: [
      text("name", "\u0639\u0646\u0648\u0627\u0646 \u0628\u062E\u0634"),
      {
        key: "page",
        label: "\u0635\u0641\u062D\u0647",
        type: "select",
        required: true,
        options: [
          ["/", "\u0635\u0641\u062D\u0647 \u0627\u0635\u0644\u06CC"],
          ["/about", "\u062F\u0631\u0628\u0627\u0631\u0647 \u0645\u0627"],
          ["/support", "\u067E\u0634\u062A\u06CC\u0628\u0627\u0646\u06CC"],
          ["/contact", "\u062A\u0645\u0627\u0633"],
          ["/custom-build", "\u067E\u06CC\u06A9\u0631\u0628\u0646\u062F\u06CC"]
        ]
      },
      { key: "body", label: "\u0645\u062A\u0646", type: "textarea", required: true },
      status(["draft", "published", "archived"])
    ]
  },
  notifications: {
    label: "\u0627\u0639\u0644\u0627\u0646\u200C\u0647\u0627",
    description: "\u0631\u0648\u06CC\u062F\u0627\u062F\u0647\u0627\u06CC \u0642\u0627\u0628\u0644 \u067E\u06CC\u06AF\u06CC\u0631\u06CC \u0641\u0631\u0648\u0634\u06AF\u0627\u0647",
    create: false,
    columns: ["name", "body", "status"],
    fields: [
      text("name", "\u0639\u0646\u0648\u0627\u0646"),
      text("body", "\u0645\u062A\u0646"),
      status(["unread", "read"])
    ]
  },
  administrators: {
    label: "\u0645\u062F\u06CC\u0631\u0627\u0646 \u0648 \u062F\u0633\u062A\u0631\u0633\u06CC\u200C\u0647\u0627",
    description: "\u062D\u0633\u0627\u0628\u200C\u0647\u0627\u06CC \u0648\u0627\u0642\u0639\u06CC \u0648 \u0646\u0642\u0634\u200C\u0647\u0627\u06CC \u0645\u062F\u06CC\u0631\u06CC\u062A \u0641\u0631\u0648\u0634\u06AF\u0627\u0647",
    create: false,
    columns: ["name", "role", "status"],
    fields: [
      text("name", "\u0646\u0627\u0645 \u0645\u062F\u06CC\u0631"),
      {
        key: "role",
        label: "\u0646\u0642\u0634",
        type: "select",
        options: Object.entries(roleLabels),
        required: true
      },
      status(["active", "inactive"])
    ]
  }
};
function canRead(role, module) {
  if (["admin", "manager", "analyst"].includes(role))
    return module !== "administrators" || role !== "analyst";
  const allowed = {
    inventory: [
      "dashboard",
      "products",
      "categories",
      "brands",
      "inventory",
      "warehouses",
      "purchases",
      "suppliers"
    ],
    accountant: [
      "dashboard",
      "products",
      "brands",
      "categories",
      "orders",
      "payments",
      "invoices",
      "accounting",
      "suppliers",
      "purchases",
      "returns"
    ],
    support: [
      "dashboard",
      "products",
      "brands",
      "categories",
      "orders",
      "customers",
      "requests",
      "warranties",
      "service-cases",
      "returns"
    ],
    content: ["dashboard", "content", "brands", "categories"]
  };
  return (allowed[role] || []).includes(module) || module === "notifications";
}
function canWrite(role, module) {
  if (role === "accountant" && ["products", "brands", "categories", "orders"].includes(module))
    return false;
  if (role === "support" && ["products", "brands", "categories", "warranties"].includes(module))
    return false;
  return role !== "analyst" && canRead(role, module) && (module !== "administrators" || role === "admin") && (module !== "settings" || role === "admin");
}

// src/lib/public-products.ts
function availableStock(db, p) {
  if (p.category === "laptop")
    return db.devices.filter(
      (d) => d.productId === p.id && d.status === "ready"
    ).length;
  const reserved = db.orders.filter(
    (o) => !["cancelled", "shipped", "delivered", "completed"].includes(o.status)
  ).reduce(
    (sum, o) => sum + o.items.filter((i) => i.productId === p.id).reduce((n, i) => n + i.quantity, 0),
    0
  );
  return Math.max(0, p.stock - reserved);
}
function publicProducts(db) {
  return db.products.filter(
    (p) => p.status === "published" && db.entities.categories.some(
      (c) => c.code === p.category && c.status === "active"
    ) && db.entities.brands.some(
      (b) => b.name === p.brand && b.status === "active"
    )
  ).map((p) => ({
    id: p.id,
    brand: p.brand,
    name: p.name,
    category: p.category,
    use: p.use,
    price: p.price,
    oldPrice: p.oldPrice,
    cpu: p.cpu,
    gpu: p.gpu,
    ram: p.ram,
    storage: p.storage,
    screen: p.screen,
    resolution: p.resolution,
    condition: p.condition,
    image: p.image,
    badge: p.badge,
    description: p.description,
    gallery: p.gallery,
    modelId: p.modelId || p.id,
    available: availableStock(db, p) > 0,
    warranty: (() => {
      const w = db.entities.warranties.find(
        (w2) => w2.id === p.warrantyId && w2.status === "active"
      );
      return w ? `${w.name} \xB7 ${w.days} \u0631\u0648\u0632 \xB7 ${w.coverage} \xB7 ${w.exclusions}` : "\u0634\u0631\u0627\u06CC\u0637 \u06AF\u0627\u0631\u0627\u0646\u062A\u06CC \u0631\u0627 \u067E\u06CC\u0634 \u0627\u0632 \u062E\u0631\u06CC\u062F \u0628\u0627 \u0641\u0631\u0648\u0634\u06AF\u0627\u0647 \u062A\u0623\u06CC\u06CC\u062F \u06A9\u0646\u06CC\u062F.";
    })()
  }));
}

// src/schemas/admin.ts
import { z } from "npm:zod@4.6.5";
var normalizeDigits = (value) => value.replace(/[۰-۹]/g, (n) => String(n.charCodeAt(0) - 1776)).replace(/[٠-٩]/g, (n) => String(n.charCodeAt(0) - 1632));
var phoneSchema = z.string().transform((v) => normalizeDigits(v).replace(/[\s()-]/g, "")).refine(
  (v) => /^(07\d{8}|\+?937\d{8})$/.test(v),
  "\u0634\u0645\u0627\u0631\u0647 \u0645\u0639\u062A\u0628\u0631 \u0627\u0641\u063A\u0627\u0646\u0633\u062A\u0627\u0646 \u0648\u0627\u0631\u062F \u06A9\u0646\u06CC\u062F."
);
var imageSchema = z.string().regex(
  /^(\/(images\/[a-zA-Z0-9_.-]+\.(webp|png|jpg|jpeg)|api\/store\/media\/[a-zA-Z0-9-]+\.webp)|https:\/\/qpigjfjixaqjuusotabj\.supabase\.co\/storage\/v1\/object\/public\/product-media\/[a-zA-Z0-9-]+\.webp)$/,
  "\u0645\u0633\u06CC\u0631 \u062A\u0635\u0648\u06CC\u0631 \u0641\u0631\u0648\u0634\u06AF\u0627\u0647 \u06CC\u0627 Supabase \u0645\u0639\u062A\u0628\u0631 \u0646\u06CC\u0633\u062A."
);
var productSchema = z.object({
  id: z.string().min(2).max(80).regex(/^[a-z0-9-]+$/, "\u0634\u0646\u0627\u0633\u0647 \u0627\u0646\u06AF\u0644\u06CC\u0633\u06CC \u0628\u0627 \u062E\u0637 \u062A\u06CC\u0631\u0647 \u0648\u0627\u0631\u062F \u06A9\u0646\u06CC\u062F."),
  modelId: z.string().max(80).optional(),
  name: z.string().trim().min(2).max(120),
  brand: z.string().trim().min(1).max(80),
  sku: z.string().trim().min(2).max(80),
  category: z.enum(["laptop", "accessory"]),
  use: z.enum(["everyday", "developer", "gaming", "creator"]),
  price: z.number().int().min(1).max(1e8),
  oldPrice: z.number().int().min(0).max(1e8).optional(),
  cost: z.number().int().min(0).max(1e8),
  stock: z.number().int().min(0).max(1e3),
  minStock: z.number().int().min(0).max(1e3),
  cpu: z.string().max(150),
  gpu: z.string().max(150),
  ram: z.number().int().min(0).max(1024),
  storage: z.number().int().min(0).max(1e5),
  screen: z.number().min(0).max(100),
  resolution: z.string().max(100),
  condition: z.string().min(1).max(100),
  image: imageSchema,
  gallery: z.array(imageSchema).max(12),
  badge: z.string().max(80).optional(),
  description: z.string().min(10).max(5e3),
  warrantyId: z.string().max(80),
  status: z.enum(["published", "draft", "archived"])
}).refine((p) => p.price >= p.cost, {
  message: "\u0642\u06CC\u0645\u062A \u0641\u0631\u0648\u0634 \u0646\u0628\u0627\u06CC\u062F \u06A9\u0645\u062A\u0631 \u0627\u0632 \u0628\u0647\u0627\u06CC \u062E\u0631\u06CC\u062F \u0628\u0627\u0634\u062F.",
  path: ["price"]
}).refine((p) => !p.oldPrice || p.oldPrice > p.price, {
  message: "\u0642\u06CC\u0645\u062A \u0642\u0628\u0644 \u0627\u0632 \u062A\u062E\u0641\u06CC\u0641 \u0628\u0627\u06CC\u062F \u0628\u06CC\u0634\u062A\u0631 \u0627\u0632 \u0642\u06CC\u0645\u062A \u0641\u0639\u0644\u06CC \u0628\u0627\u0634\u062F.",
  path: ["oldPrice"]
});
var deviceSchema = z.object({
  productId: z.string().min(1),
  serial: z.string().trim().min(3).max(100),
  status: z.enum(["testing", "ready", "repair", "damaged"]),
  grade: z.enum(["A", "B", "C", "new"]),
  battery: z.number().int().min(0).max(100),
  cycles: z.number().int().min(0).max(1e5),
  warehouse: z.string().min(1),
  checks: z.string().max(2e3),
  notes: z.string().max(2e3),
  cost: z.number().int().min(0).max(1e8)
});
function entitySchema(module) {
  const config = modules[module];
  if (!config) throw new Error("\u0628\u062E\u0634 \u0645\u0639\u062A\u0628\u0631 \u0646\u06CC\u0633\u062A.");
  const shape = {};
  config.fields.forEach((f) => {
    if (f.type === "number")
      shape[f.key] = z.number().int().min(f.min || 0).max(f.max || 1e8);
    else if (f.type === "select")
      shape[f.key] = z.string().refine(
        (v) => f.options?.some((o) => o[0] === v),
        "\u06AF\u0632\u06CC\u0646\u0647 \u0645\u0639\u062A\u0628\u0631 \u0627\u0646\u062A\u062E\u0627\u0628 \u06A9\u0646\u06CC\u062F."
      );
    else
      shape[f.key] = z.string().trim().min(f.required ? 1 : 0).max(f.type === "textarea" ? 5e3 : 1e3);
  });
  if (shape.phone) shape.phone = phoneSchema;
  if (shape.image) shape.image = imageSchema;
  if (shape.endDate) shape.endDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
  if (shape.date) shape.date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
  return z.object(shape);
}
var checkoutSchema = z.object({
  name: z.string().trim().min(2).max(100),
  phone: phoneSchema,
  city: z.string().trim().min(2).max(100),
  address: z.string().trim().min(3).max(500),
  method: z.enum(["cash", "hesabpay"]),
  items: z.array(
    z.object({
      id: z.string().min(1),
      quantity: z.number().int().min(1).max(5)
    })
  ).min(1).max(30),
  code: z.string().max(80).optional(),
  key: z.string().min(16).max(100)
});
var requestSchema = z.object({
  name: z.string().trim().min(2).max(100),
  phone: phoneSchema,
  type: z.enum(["consultation", "configuration"]),
  use: z.string().min(1).max(100),
  budget: z.number().int().min(1e3).max(5e5),
  message: z.string().trim().min(3).max(1500),
  key: z.string().min(16).max(100)
});
var settingsSchema = z.object({
  storeName: z.string().min(2).max(100),
  tagline: z.string().max(200),
  contact: z.string().max(200),
  address: z.string().max(500),
  timezone: z.literal("Asia/Kabul"),
  currency: z.literal("AFN"),
  shipping: z.number().int().min(0).max(1e6),
  lowStock: z.number().int().min(0).max(1e3),
  reservationHours: z.number().int().min(1).max(168),
  darkMode: z.boolean(),
  numerals: z.enum(["fa", "en"])
});

// src/lib/server/reservation-expiry.ts
import { randomUUID } from "node:crypto";
function expireReservations(db) {
  const now2 = (/* @__PURE__ */ new Date()).toISOString();
  db.orders.filter(
    (o) => o.status === "new" && !db.payments.some(
      (p) => p.orderId === o.id && p.status === "success"
    ) && Date.now() - Date.parse(o.createdAt) > db.settings.reservationHours * 36e5
  ).forEach((o) => {
    o.status = "cancelled";
    o.history.push({ status: "cancelled", at: now2, actor: "\u0627\u0646\u0642\u0636\u0627\u06CC \u0631\u0632\u0631\u0648" });
    o.items.forEach((i) => {
      db.devices.filter((d) => i.deviceIds.includes(d.id) && d.status === "reserved").forEach((d) => {
        d.status = "ready";
        d.orderId = "";
      });
      db.movements.unshift({
        id: `expire-${randomUUID()}`,
        productId: i.productId,
        type: "\u0622\u0632\u0627\u062F\u0633\u0627\u0632\u06CC \u0631\u0632\u0631\u0648 \u0645\u0646\u0642\u0636\u06CC",
        quantity: i.quantity,
        reference: o.id,
        actor: "\u0633\u06CC\u0633\u062A\u0645",
        notes: "",
        at: now2
      });
    });
    db.payments.filter((p) => p.orderId === o.id && p.status === "pending").forEach((p) => p.status = "failed");
    db.audit.unshift({
      id: `expire-${randomUUID()}`,
      actor: "\u0633\u06CC\u0633\u062A\u0645",
      role: "system",
      action: "\u0627\u0646\u0642\u0636\u0627\u06CC \u0631\u0632\u0631\u0648",
      module: "orders",
      record: o.id,
      before: JSON.stringify({ status: "new" }),
      after: JSON.stringify({ status: "cancelled" }),
      at: now2
    });
  });
}

// src/lib/server/admin-engine.ts
var now = () => (/* @__PURE__ */ new Date()).toISOString();
var id = (prefix) => `${prefix}-${randomUUID2().slice(0, 8)}`;
function need(v, message = "\u0631\u06A9\u0648\u0631\u062F \u067E\u06CC\u062F\u0627 \u0646\u0634\u062F.") {
  if (v === void 0 || v === null) throw new Error(message);
  return v;
}
function audit(db, s, action, module, record, before, after) {
  db.audit.unshift({
    id: id("log"),
    actor: s.name,
    role: s.role,
    action,
    module,
    record,
    before: before === void 0 ? "" : JSON.stringify(before),
    after: after === void 0 ? "" : JSON.stringify(after),
    at: now()
  });
}
function notice(db, name, body, link) {
  db.entities.notifications.unshift({
    id: id("notice"),
    name,
    body,
    link,
    status: "unread",
    updatedAt: now()
  });
}
function move(db, s, productId, type, quantity, reference, notes = "") {
  db.movements.unshift({
    id: id("stock"),
    productId,
    type,
    quantity,
    reference,
    notes,
    actor: s.name,
    at: now()
  });
}
function addStock(db, p, quantity, cost = p.cost) {
  if (p.category === "accessory") p.stock += quantity;
  else
    for (let n = 0; n < quantity; n++)
      db.devices.push({
        id: id("device"),
        productId: p.id,
        serial: `DEMO-${randomUUID2().slice(0, 12).toUpperCase()}`,
        status: "testing",
        grade: "A",
        battery: 0,
        cycles: 0,
        warehouse: "warehouse-main",
        checks: "",
        notes: "\u067E\u0633 \u0627\u0632 \u0648\u0631\u0648\u062F\u060C \u0633\u0631\u06CC\u0627\u0644 \u0648 \u06AF\u0632\u0627\u0631\u0634 \u062A\u0633\u062A \u0648\u0627\u0642\u0639\u06CC \u062F\u0633\u062A\u06AF\u0627\u0647 \u0646\u0645\u0648\u0646\u0647 \u0631\u0627 \u062A\u06A9\u0645\u06CC\u0644 \u06A9\u0646\u06CC\u062F.",
        cost,
        orderId: "",
        updatedAt: now()
      });
}
function createOrder(db, input, actor2) {
  const data = checkoutSchema.parse(input);
  const existing = db.orders.find((o) => o.key === data.key);
  const requestHash = createHash("sha256").update(JSON.stringify(data)).digest("hex");
  if (existing) {
    if (existing.requestHash && existing.requestHash !== requestHash)
      throw new Error("\u06A9\u0644\u06CC\u062F \u062F\u0631\u062E\u0648\u0627\u0633\u062A \u0642\u0628\u0644\u0627\u064B \u0628\u0631\u0627\u06CC \u0627\u0637\u0644\u0627\u0639\u0627\u062A \u062F\u06CC\u06AF\u0631\u06CC \u0627\u0633\u062A\u0641\u0627\u062F\u0647 \u0634\u062F\u0647 \u0627\u0633\u062A.");
    return existing;
  }
  if (new Set(data.items.map((i) => i.id)).size !== data.items.length)
    throw new Error("\u0631\u062F\u06CC\u0641 \u0645\u062D\u0635\u0648\u0644 \u062A\u06A9\u0631\u0627\u0631\u06CC \u0627\u0633\u062A.");
  const orderId = `MT-${Date.now().toString().slice(-8)}-${randomUUID2().slice(0, 4)}`;
  const items = data.items.map((i) => {
    const p = need(
      db.products.find((p2) => p2.id === i.id && p2.status === "published"),
      "\u0645\u062D\u0635\u0648\u0644 \u0642\u0627\u0628\u0644 \u062E\u0631\u06CC\u062F \u0646\u06CC\u0633\u062A."
    );
    if (!db.entities.categories.some(
      (c) => c.code === p.category && c.status === "active"
    ))
      throw new Error("\u062F\u0633\u062A\u0647 \u0645\u062D\u0635\u0648\u0644 \u063A\u06CC\u0631\u0641\u0639\u0627\u0644 \u0627\u0633\u062A.");
    if (availableStock(db, p) < i.quantity)
      throw new Error(`\u0645\u0648\u062C\u0648\u062F\u06CC ${p.name} \u06A9\u0627\u0641\u06CC \u0646\u06CC\u0633\u062A.`);
    const devices = db.devices.filter((d) => d.productId === p.id && d.status === "ready").slice(0, p.category === "laptop" ? i.quantity : 0);
    const policy = db.entities.warranties.find((w) => w.id === p.warrantyId);
    return {
      productId: p.id,
      name: p.name,
      sku: p.sku,
      quantity: i.quantity,
      price: p.price,
      cost: devices.length ? Math.round(
        devices.reduce((sum, d) => sum + d.cost, 0) / devices.length
      ) : p.cost,
      condition: p.condition,
      specs: `${p.cpu} / ${p.gpu} / ${p.ram}GB RAM / ${p.storage}GB SSD`,
      image: p.image,
      deviceIds: devices.map((d) => d.id),
      serials: devices.map((d) => d.serial),
      costTotal: devices.length ? devices.reduce((sum, d) => sum + d.cost, 0) : p.cost * i.quantity,
      warranty: policy?.status === "active" ? `${policy.name} \xB7 ${policy.days} \u0631\u0648\u0632 \xB7 ${policy.coverage} \xB7 ${policy.exclusions}` : "\u0634\u0631\u0627\u06CC\u0637 \u0648 \u0645\u062F\u062A \u06AF\u0627\u0631\u0627\u0646\u062A\u06CC \u0646\u06CC\u0627\u0632\u0645\u0646\u062F \u062A\u0623\u06CC\u06CC\u062F \u0627\u0633\u062A."
    };
  });
  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  let discount = 0;
  const offer = data.code ? db.entities.discounts.find(
    (d) => String(d.code).toLowerCase() === data.code?.toLowerCase() && d.status === "active"
  ) : void 0;
  if (data.code) {
    if (!offer || (/* @__PURE__ */ new Date(`${offer.endDate}T23:59:59+04:30`)).getTime() < Date.now() || Number(offer.used || 0) >= Number(offer.limit) || subtotal < Number(offer.minimum))
      throw new Error("\u06A9\u062F \u062A\u062E\u0641\u06CC\u0641 \u0645\u0639\u062A\u0628\u0631 \u06CC\u0627 \u0642\u0627\u0628\u0644 \u0627\u0633\u062A\u0641\u0627\u062F\u0647 \u0646\u06CC\u0633\u062A.");
    discount = Math.min(
      Math.round(subtotal * Number(offer.percent) / 100),
      Number(offer.maxAmount)
    );
    if (subtotal - discount < items.reduce((s, i) => s + (i.costTotal ?? i.cost * i.quantity), 0))
      throw new Error("\u0627\u06CC\u0646 \u062A\u062E\u0641\u06CC\u0641 \u0627\u0632 \u062D\u062F \u0645\u062C\u0627\u0632 \u0642\u06CC\u0645\u062A \u0639\u0628\u0648\u0631 \u0645\u06CC\u200C\u06A9\u0646\u062F.");
  }
  let customer = db.entities.customers.find((c) => c.phone === data.phone);
  if (!customer) {
    customer = {
      id: id("customer"),
      name: data.name,
      phone: data.phone,
      city: data.city,
      address: data.address,
      status: "active",
      notes: "\u062B\u0628\u062A \u0627\u0632 \u0633\u0641\u0627\u0631\u0634 \u0646\u0645\u0627\u06CC\u0634\u06CC",
      updatedAt: now()
    };
    db.entities.customers.push(customer);
  }
  const order = {
    id: orderId,
    customerId: customer.id,
    name: data.name,
    phone: data.phone,
    city: data.city,
    address: data.address,
    method: data.method,
    items,
    subtotal,
    shipping: db.settings.shipping,
    discount,
    total: subtotal + db.settings.shipping - discount,
    status: "new",
    notes: "\u0633\u0641\u0627\u0631\u0634 \u0622\u0632\u0645\u0627\u06CC\u0634\u06CC\u061B \u067E\u0631\u062F\u0627\u062E\u062A \u0648\u0627\u0642\u0639\u06CC \u0627\u0646\u062C\u0627\u0645 \u0646\u0634\u062F\u0647 \u0627\u0633\u062A.",
    createdAt: now(),
    key: data.key,
    requestHash,
    history: [{ status: "new", at: now(), actor: actor2.name }]
  };
  items.forEach((i) => {
    db.devices.filter((d) => i.deviceIds.includes(d.id)).forEach((d) => {
      d.status = "reserved";
      d.orderId = orderId;
    });
    move(db, actor2, i.productId, "\u0631\u0632\u0631\u0648 \u0633\u0641\u0627\u0631\u0634", i.quantity, orderId);
  });
  if (offer) offer.used = Number(offer.used || 0) + 1;
  db.orders.unshift(order);
  db.payments.unshift({
    id: id("payment"),
    orderId,
    amount: order.total,
    method: data.method,
    status: "pending",
    reference: "",
    createdAt: now()
  });
  db.invoices.unshift({
    id: id("INV"),
    orderId,
    order: structuredClone(order),
    storeName: db.settings.storeName,
    contact: db.settings.contact,
    createdAt: now()
  });
  audit(db, actor2, "\u062B\u0628\u062A \u0633\u0641\u0627\u0631\u0634 \u0648 \u0631\u0632\u0631\u0648", "orders", orderId, void 0, {
    total: order.total,
    items: items.map((i) => ({ productId: i.productId, quantity: i.quantity }))
  });
  notice(
    db,
    "\u0633\u0641\u0627\u0631\u0634 \u062C\u062F\u06CC\u062F",
    `${orderId} \xB7 ${order.total} \u0627\u0641\u063A\u0627\u0646\u06CC`,
    `/adminpanel/orders/${orderId}`
  );
  return order;
}
function createRequest(db, input, actor2) {
  const data = requestSchema.parse(input);
  const existing = db.entities.requests.find((r) => r.key === data.key);
  if (existing) return existing;
  const request = {
    ...data,
    id: id("request"),
    status: "new",
    assignee: "",
    quote: 0,
    notes: "",
    updatedAt: now()
  };
  db.entities.requests.unshift(request);
  notice(
    db,
    "\u062F\u0631\u062E\u0648\u0627\u0633\u062A \u062C\u062F\u06CC\u062F \u0645\u0634\u0627\u0648\u0631\u0647",
    `${data.use} \xB7 \u0628\u0648\u062F\u062C\u0647 ${data.budget} \u0627\u0641\u063A\u0627\u0646\u06CC`,
    `/adminpanel/requests/${request.id}`
  );
  audit(db, actor2, "\u062B\u0628\u062A \u062F\u0631\u062E\u0648\u0627\u0633\u062A", "requests", request.id, void 0, {
    type: request.type,
    budget: request.budget
  });
  return request;
}
var transitions = {
  new: ["confirmed", "cancelled"],
  confirmed: ["preparing", "cancelled"],
  preparing: ["ready", "cancelled"],
  ready: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: ["completed"],
  completed: [],
  cancelled: []
};
function execute(db, command, actor2) {
  const { action, id: recordId, data = {} } = command;
  const actions = {
    supplierPayment: "purchases",
    stocktake: "inventory",
    createOrder: "orders",
    convertRequest: "requests",
    product: "products",
    device: "inventory",
    stock: "inventory",
    order: "orders",
    orderNotes: "orders",
    payment: "payments",
    refund: "payments",
    receiveReturn: "returns",
    receivePurchase: "purchases",
    settings: "settings",
    entity: command.module || "",
    archive: command.module || "",
    bulkArchive: command.module || "",
    markRead: "notifications"
  };
  const moduleKey = actions[action];
  if (!moduleKey || !canWrite(actor2.role, moduleKey))
    throw new Error("\u062F\u0633\u062A\u0631\u0633\u06CC \u0644\u0627\u0632\u0645 \u0628\u0631\u0627\u06CC \u0627\u06CC\u0646 \u0639\u0645\u0644\u06CC\u0627\u062A \u0631\u0627 \u0646\u062F\u0627\u0631\u06CC\u062F.");
  if (action === "supplierPayment") {
    const input = z2.object({
      purchaseId: z2.string(),
      amount: z2.number().int().min(1),
      reference: z2.string().min(3).max(150),
      key: z2.string().min(16).max(100)
    }).parse(data);
    const purchase = need(
      db.entities.purchases.find(
        (p) => p.id === input.purchaseId && p.status !== "cancelled"
      )
    );
    if (!db.entities["supplier-payments"])
      db.entities["supplier-payments"] = [];
    if (db.entities["supplier-payments"].some((p) => p.key === input.key))
      return true;
    const paid = Number(purchase.paid);
    if (paid + input.amount > Number(purchase.amount))
      throw new Error("\u067E\u0631\u062F\u0627\u062E\u062A \u0627\u0632 \u0645\u0627\u0646\u062F\u0647 \u062E\u0631\u06CC\u062F \u0628\u06CC\u0634\u062A\u0631 \u0627\u0633\u062A.");
    purchase.paid = paid + input.amount;
    purchase.updatedAt = now();
    const payment = {
      id: id("supplier-payment"),
      purchaseId: purchase.id,
      supplierId: String(purchase.supplierId),
      amount: input.amount,
      reference: input.reference,
      key: input.key,
      updatedAt: now()
    };
    db.entities["supplier-payments"].unshift(payment);
    audit(
      db,
      actor2,
      "\u067E\u0631\u062F\u0627\u062E\u062A \u062A\u0623\u0645\u06CC\u0646\u200C\u06A9\u0646\u0646\u062F\u0647",
      "purchases",
      purchase.id,
      { paid },
      { paid: purchase.paid, reference: input.reference }
    );
    return payment;
  }
  if (action === "stocktake") {
    const input = z2.object({
      productId: z2.string(),
      expected: z2.number().int().min(0),
      counted: z2.number().int().min(0).max(1e3),
      notes: z2.string().min(3).max(1e3),
      key: z2.string().min(16)
    }).parse(data);
    const p = need(
      db.products.find(
        (p2) => p2.id === input.productId && p2.category === "accessory"
      ),
      "\u0628\u0631\u0627\u06CC \u0644\u067E\u200C\u062A\u0627\u067E\u060C \u0633\u0631\u06CC\u0627\u0644\u200C\u0647\u0627 \u0631\u0627 \u062A\u0637\u0628\u06CC\u0642 \u062F\u0647\u06CC\u062F."
    );
    if (db.movements.some((m) => m.reference === input.key)) return true;
    const expected = availableStock(db, p);
    if (input.expected !== expected)
      throw new Error(
        "\u0645\u0648\u062C\u0648\u062F\u06CC \u0627\u0632 \u0632\u0645\u0627\u0646 \u0634\u0645\u0627\u0631\u0634 \u062A\u063A\u06CC\u06CC\u0631 \u06A9\u0631\u062F\u0647 \u0627\u0633\u062A\u061B \u062F\u0648\u0628\u0627\u0631\u0647 \u0628\u0631\u0631\u0633\u06CC \u06A9\u0646\u06CC\u062F."
      );
    const delta = input.counted - expected;
    p.stock += delta;
    move(db, actor2, p.id, "\u0627\u0646\u0628\u0627\u0631\u06AF\u0631\u062F\u0627\u0646\u06CC", delta, input.key, input.notes);
    audit(
      db,
      actor2,
      "\u0627\u0635\u0644\u0627\u062D \u0627\u0646\u0628\u0627\u0631\u06AF\u0631\u062F\u0627\u0646\u06CC",
      "inventory",
      p.id,
      { expected },
      { counted: input.counted, notes: input.notes }
    );
    return p;
  }
  if (action === "createOrder") return createOrder(db, data, actor2);
  if (action === "convertRequest") {
    const input = z2.object({
      requestId: z2.string(),
      productId: z2.string(),
      city: z2.string(),
      address: z2.string(),
      key: z2.string().min(16)
    }).parse(data);
    const r = need(db.entities.requests.find((r2) => r2.id === input.requestId));
    if (r.orderId) return need(db.orders.find((o2) => o2.id === r.orderId));
    if (!["quoted", "accepted"].includes(String(r.status)))
      throw new Error("\u0627\u0628\u062A\u062F\u0627 \u0646\u062A\u06CC\u062C\u0647 \u0628\u0631\u0631\u0633\u06CC \u0648 \u067E\u06CC\u0634\u0646\u0647\u0627\u062F \u0631\u0627 \u062B\u0628\u062A \u06A9\u0646\u06CC\u062F.");
    const o = createOrder(
      db,
      {
        name: r.name,
        phone: r.phone,
        city: input.city,
        address: input.address,
        method: "cash",
        items: [{ id: input.productId, quantity: 1 }],
        key: input.key
      },
      actor2
    );
    r.orderId = o.id;
    r.status = "accepted";
    audit(db, actor2, "\u062A\u0628\u062F\u06CC\u0644 \u062F\u0631\u062E\u0648\u0627\u0633\u062A \u0628\u0647 \u0633\u0641\u0627\u0631\u0634", "requests", r.id, void 0, {
      orderId: o.id
    });
    return o;
  }
  if (action === "bulkArchive") {
    const ids = z2.array(z2.string()).min(1).max(100).parse(data.ids);
    ids.forEach(
      (record) => execute(db, { action: "archive", module: moduleKey, id: record }, actor2)
    );
    return true;
  }
  if (action === "product") {
    const input = productSchema.parse(data);
    const old = db.products.find((p2) => p2.id === recordId);
    if (recordId && !old) throw new Error("\u0645\u062D\u0635\u0648\u0644 \u067E\u06CC\u062F\u0627 \u0646\u0634\u062F.");
    if (old && input.id !== old.id)
      throw new Error("\u0634\u0646\u0627\u0633\u0647 \u0645\u062D\u0635\u0648\u0644 \u0642\u0627\u0628\u0644 \u062A\u063A\u06CC\u06CC\u0631 \u0646\u06CC\u0633\u062A.");
    if (db.products.some(
      (p2) => p2.id !== old?.id && (p2.id === input.id || p2.sku.toLowerCase() === input.sku.toLowerCase())
    ))
      throw new Error("\u0634\u0646\u0627\u0633\u0647 \u06CC\u0627 SKU \u062A\u06A9\u0631\u0627\u0631\u06CC \u0627\u0633\u062A.");
    if (old && input.category !== old.category)
      throw new Error("\u0646\u0648\u0639 \u06A9\u0627\u0644\u0627 \u067E\u0633 \u0627\u0632 \u0627\u06CC\u062C\u0627\u062F \u0642\u0627\u0628\u0644 \u062A\u063A\u06CC\u06CC\u0631 \u0646\u06CC\u0633\u062A.");
    if (!db.entities.brands.some(
      (b) => b.name === input.brand && b.status === "active"
    ))
      throw new Error("\u0628\u0631\u0646\u062F \u0641\u0639\u0627\u0644 \u0627\u0646\u062A\u062E\u0627\u0628 \u06A9\u0646\u06CC\u062F.");
    if (input.warrantyId && !db.entities.warranties.some((w) => w.id === input.warrantyId))
      throw new Error("\u0633\u06CC\u0627\u0633\u062A \u06AF\u0627\u0631\u0627\u0646\u062A\u06CC \u0645\u0639\u062A\u0628\u0631 \u0646\u06CC\u0633\u062A.");
    const p = {
      ...input,
      oldPrice: input.oldPrice || void 0,
      available: false,
      stock: old ? old.stock : 0,
      updatedAt: now()
    };
    if (old) db.products[db.products.indexOf(old)] = p;
    else {
      db.products.unshift(p);
      addStock(db, p, input.stock);
    }
    audit(
      db,
      actor2,
      old ? "\u0648\u06CC\u0631\u0627\u06CC\u0634 \u0645\u062D\u0635\u0648\u0644" : "\u0627\u06CC\u062C\u0627\u062F \u0645\u062D\u0635\u0648\u0644",
      moduleKey,
      p.id,
      old,
      p
    );
    return p;
  }
  if (action === "device") {
    const input = deviceSchema.parse(data);
    if (input.status === "ready" && input.checks.trim().length < 3)
      throw new Error("\u06AF\u0632\u0627\u0631\u0634 \u062A\u0633\u062A \u0631\u0627 \u0642\u0628\u0644 \u0627\u0632 \u0622\u0645\u0627\u062F\u0647 \u0641\u0631\u0648\u0634 \u0634\u062F\u0646 \u062B\u0628\u062A \u06A9\u0646\u06CC\u062F.");
    const old = db.devices.find((d) => d.id === recordId);
    if (recordId && !old) throw new Error("\u062F\u0633\u062A\u06AF\u0627\u0647 \u067E\u06CC\u062F\u0627 \u0646\u0634\u062F.");
    if (old && ["reserved", "sold"].includes(old.status))
      throw new Error(
        "\u062F\u0633\u062A\u06AF\u0627\u0647 \u062A\u062E\u0635\u06CC\u0635\u200C\u06CC\u0627\u0641\u062A\u0647 \u0631\u0627 \u0627\u0632 \u062C\u0631\u06CC\u0627\u0646 \u0633\u0641\u0627\u0631\u0634 \u06CC\u0627 \u0645\u0631\u062C\u0648\u0639\u06CC \u062A\u063A\u06CC\u06CC\u0631 \u062F\u0647\u06CC\u062F."
      );
    if (old && input.productId !== old.productId)
      throw new Error("\u0645\u062D\u0635\u0648\u0644 \u062F\u0633\u062A\u06AF\u0627\u0647 \u0642\u0627\u0628\u0644 \u062A\u063A\u06CC\u06CC\u0631 \u0646\u06CC\u0633\u062A.");
    need(
      db.products.find(
        (p) => p.id === input.productId && p.category === "laptop"
      ),
      "\u0644\u067E\u200C\u062A\u0627\u067E \u0645\u0639\u062A\u0628\u0631 \u0627\u0646\u062A\u062E\u0627\u0628 \u06A9\u0646\u06CC\u062F."
    );
    need(
      db.entities.warehouses.find(
        (w) => w.id === input.warehouse && w.status === "active"
      ),
      "\u0627\u0646\u0628\u0627\u0631 \u0641\u0639\u0627\u0644 \u0627\u0646\u062A\u062E\u0627\u0628 \u06A9\u0646\u06CC\u062F."
    );
    if (db.devices.some(
      (d) => d.id !== old?.id && d.serial.toLowerCase() === input.serial.toLowerCase()
    ))
      throw new Error("\u0633\u0631\u06CC\u0627\u0644 \u062A\u06A9\u0631\u0627\u0631\u06CC \u0627\u0633\u062A.");
    const device = {
      ...input,
      id: old?.id || id("device"),
      orderId: "",
      updatedAt: now()
    };
    if (old) {
      db.devices[db.devices.indexOf(old)] = device;
      if (old.warehouse !== device.warehouse)
        move(
          db,
          actor2,
          device.productId,
          "\u0627\u0646\u062A\u0642\u0627\u0644 \u0627\u0646\u0628\u0627\u0631",
          1,
          device.id,
          `${old.warehouse} \u2192 ${device.warehouse}`
        );
    } else {
      db.devices.unshift(device);
      move(db, actor2, input.productId, "\u0648\u0631\u0648\u062F \u062F\u0633\u062A\u06AF\u0627\u0647", 1, device.id);
    }
    audit(db, actor2, "\u062B\u0628\u062A \u0628\u0631\u0631\u0633\u06CC \u062F\u0633\u062A\u06AF\u0627\u0647", moduleKey, device.id, old, device);
    return device;
  }
  if (action === "stock") {
    const input = z2.object({
      productId: z2.string(),
      quantity: z2.number().int().min(-1e3).max(1e3).refine((v) => v !== 0),
      notes: z2.string().min(3).max(1e3)
    }).parse(data);
    const p = need(db.products.find((p2) => p2.id === input.productId));
    const before = availableStock(db, p);
    if (input.quantity < 0 && before < -input.quantity)
      throw new Error("\u0645\u0648\u062C\u0648\u062F\u06CC \u06A9\u0627\u0641\u06CC \u0646\u06CC\u0633\u062A.");
    if (input.quantity > 0) addStock(db, p, input.quantity);
    else if (p.category === "accessory") p.stock += input.quantity;
    else
      db.devices.filter((d) => d.productId === p.id && d.status === "ready").slice(0, -input.quantity).forEach((d) => d.status = "damaged");
    move(db, actor2, p.id, "\u062A\u0639\u062F\u06CC\u0644 \u0645\u0648\u062C\u0648\u062F\u06CC", input.quantity, p.id, input.notes);
    audit(
      db,
      actor2,
      "\u062A\u0639\u062F\u06CC\u0644 \u0645\u0648\u062C\u0648\u062F\u06CC",
      moduleKey,
      p.id,
      { stock: before },
      { delta: input.quantity, notes: input.notes }
    );
    return p;
  }
  if (action === "order" || action === "orderNotes") {
    const order = need(db.orders.find((o) => o.id === recordId));
    const before = structuredClone(order);
    if (action === "orderNotes")
      order.notes = z2.string().max(3e3).parse(data.notes);
    else {
      const next = z2.enum([
        "new",
        "confirmed",
        "preparing",
        "ready",
        "shipped",
        "delivered",
        "completed",
        "cancelled"
      ]).parse(data.status);
      if (!transitions[order.status].includes(next))
        throw new Error("\u0627\u06CC\u0646 \u0627\u0646\u062A\u0642\u0627\u0644 \u0648\u0636\u0639\u06CC\u062A \u0645\u062C\u0627\u0632 \u0646\u06CC\u0633\u062A.");
      if (next === "completed" && db.payments.filter((p) => p.orderId === order.id && p.status === "success").reduce((s, p) => s + p.amount, 0) < order.total)
        throw new Error("\u0628\u0631\u0627\u06CC \u062A\u06A9\u0645\u06CC\u0644 \u0633\u0641\u0627\u0631\u0634\u060C \u0648\u0635\u0648\u0644 \u06A9\u0627\u0645\u0644 \u0648\u062C\u0647 \u0631\u0627 \u062B\u0628\u062A \u06A9\u0646\u06CC\u062F.");
      if (next === "cancelled" && db.payments.some(
        (p) => p.orderId === order.id && p.status === "success"
      ))
        throw new Error(
          "\u0633\u0641\u0627\u0631\u0634 \u067E\u0631\u062F\u0627\u062E\u062A\u200C\u0634\u062F\u0647 \u0646\u06CC\u0627\u0632\u0645\u0646\u062F \u067E\u0631\u0648\u0646\u062F\u0647 \u0645\u0631\u062C\u0648\u0639\u06CC \u0648 \u0628\u0627\u0632\u067E\u0631\u062F\u0627\u062E\u062A \u0627\u0633\u062A."
        );
      if (next === "shipped" && order.method === "hesabpay" && !db.payments.some(
        (p) => p.orderId === order.id && p.status === "success"
      ))
        throw new Error("\u0642\u0628\u0644 \u0627\u0632 \u0627\u0631\u0633\u0627\u0644\u060C \u067E\u0631\u062F\u0627\u062E\u062A \u062D\u0633\u0627\u0628\u200C\u067E\u06CC \u0646\u0645\u0627\u06CC\u0634\u06CC \u0631\u0627 \u062A\u0623\u06CC\u06CC\u062F \u06A9\u0646\u06CC\u062F.");
      if (next === "cancelled" || next === "shipped")
        order.items.forEach((i) => {
          const p = need(db.products.find((p2) => p2.id === i.productId));
          if (next === "shipped" && p.category === "accessory") {
            if (p.stock < i.quantity) throw new Error("\u0645\u0648\u062C\u0648\u062F\u06CC \u06A9\u0627\u0641\u06CC \u0646\u06CC\u0633\u062A.");
            p.stock -= i.quantity;
          }
          db.devices.filter((d) => i.deviceIds.includes(d.id)).forEach((d) => {
            d.status = next === "cancelled" ? "ready" : "sold";
            if (next === "cancelled") d.orderId = "";
          });
          move(
            db,
            actor2,
            p.id,
            next === "cancelled" ? "\u0622\u0632\u0627\u062F\u0633\u0627\u0632\u06CC \u0631\u0632\u0631\u0648" : "\u062E\u0631\u0648\u062C \u0641\u0631\u0648\u0634",
            i.quantity,
            order.id
          );
        });
      if (next === "cancelled")
        db.payments.filter((p) => p.orderId === order.id && p.status === "pending").forEach((p) => p.status = "failed");
      order.status = next;
      order.history.push({ status: next, at: now(), actor: actor2.name });
    }
    audit(
      db,
      actor2,
      "\u062A\u063A\u06CC\u06CC\u0631 \u0633\u0641\u0627\u0631\u0634",
      moduleKey,
      order.id,
      { status: before.status, notes: before.notes },
      { status: order.status, notes: order.notes }
    );
    return order;
  }
  if (action === "payment") {
    const payment = need(db.payments.find((p) => p.id === recordId));
    if (payment.status !== "pending")
      throw new Error("\u0627\u06CC\u0646 \u067E\u0631\u062F\u0627\u062E\u062A \u0642\u0628\u0644\u0627\u064B \u0628\u0631\u0631\u0633\u06CC \u0634\u062F\u0647 \u0627\u0633\u062A.");
    const order = need(db.orders.find((o) => o.id === payment.orderId));
    if (order.status === "cancelled") throw new Error("\u0633\u0641\u0627\u0631\u0634 \u0644\u063A\u0648 \u0634\u062F\u0647 \u0627\u0633\u062A.");
    const input = z2.object({
      status: z2.enum(["success", "failed"]),
      reference: z2.string().min(3).max(150)
    }).parse(data);
    const before = structuredClone(payment);
    payment.status = input.status;
    payment.reference = input.reference;
    audit(
      db,
      actor2,
      "\u0628\u0631\u0631\u0633\u06CC \u067E\u0631\u062F\u0627\u062E\u062A \u0646\u0645\u0627\u06CC\u0634\u06CC",
      moduleKey,
      payment.id,
      before,
      payment
    );
    return payment;
  }
  if (action === "refund") {
    const input = z2.object({
      paymentId: z2.string(),
      returnId: z2.string(),
      amount: z2.number().int().min(1),
      reason: z2.string().min(3).max(1e3),
      key: z2.string().min(16).max(100)
    }).parse(data);
    const keyId = `refund-${input.key}`;
    if (db.refunds.some((r) => r.id === keyId))
      return db.refunds.find((r) => r.id === keyId);
    const p = need(
      db.payments.find(
        (p2) => p2.id === input.paymentId && p2.status === "success"
      )
    );
    const ret = need(
      db.entities.returns.find(
        (r) => r.id === input.returnId && r.orderId === p.orderId && ["received", "closed"].includes(String(r.status))
      ),
      "\u0645\u0631\u062C\u0648\u0639\u06CC \u062F\u0631\u06CC\u0627\u0641\u062A\u200C\u0634\u062F\u0647 \u0645\u0631\u062A\u0628\u0637 \u0627\u0646\u062A\u062E\u0627\u0628 \u06A9\u0646\u06CC\u062F."
    );
    const spent = db.refunds.filter((r) => r.paymentId === p.id).reduce((s, r) => s + r.amount, 0);
    if (spent + input.amount > p.amount)
      throw new Error("\u0628\u0627\u0632\u067E\u0631\u062F\u0627\u062E\u062A \u0627\u0632 \u0648\u062C\u0647 \u0648\u0635\u0648\u0644\u200C\u0634\u062F\u0647 \u0628\u06CC\u0634\u062A\u0631 \u0627\u0633\u062A.");
    const refund = {
      id: keyId,
      paymentId: p.id,
      orderId: p.orderId,
      returnId: ret.id,
      amount: input.amount,
      reason: input.reason,
      createdAt: now()
    };
    db.refunds.unshift(refund);
    audit(
      db,
      actor2,
      "\u0628\u0627\u0632\u067E\u0631\u062F\u0627\u062E\u062A \u0646\u0645\u0627\u06CC\u0634\u06CC",
      moduleKey,
      refund.id,
      void 0,
      refund
    );
    return refund;
  }
  if (action === "receiveReturn") {
    const ret = need(db.entities.returns.find((r) => r.id === recordId));
    if (ret.status !== "approved")
      throw new Error("\u0627\u0628\u062A\u062F\u0627 \u0645\u0631\u062C\u0648\u0639\u06CC \u0631\u0627 \u062A\u0623\u06CC\u06CC\u062F \u06A9\u0646\u06CC\u062F.");
    if (String(ret.notes).trim().length < 3)
      throw new Error("\u0646\u062A\u06CC\u062C\u0647 \u0628\u0631\u0631\u0633\u06CC \u0648 \u062A\u0637\u0628\u06CC\u0642 \u0633\u0631\u06CC\u0627\u0644 \u0631\u0627 \u062B\u0628\u062A \u06A9\u0646\u06CC\u062F.");
    const o = need(db.orders.find((o2) => o2.id === ret.orderId));
    if (!["shipped", "delivered", "completed"].includes(o.status))
      throw new Error("\u0633\u0641\u0627\u0631\u0634 \u0647\u0646\u0648\u0632 \u062A\u062D\u0648\u06CC\u0644 \u062C\u0631\u06CC\u0627\u0646 \u0627\u0631\u0633\u0627\u0644 \u0646\u0634\u062F\u0647 \u0627\u0633\u062A.");
    if (db.entities.returns.some(
      (r) => r.id !== ret.id && r.orderId === o.id && ["received", "closed"].includes(String(r.status))
    ))
      throw new Error("\u06A9\u0627\u0644\u0627\u06CC \u0627\u06CC\u0646 \u0633\u0641\u0627\u0631\u0634 \u0642\u0628\u0644\u0627\u064B \u062F\u0631\u06CC\u0627\u0641\u062A \u0634\u062F\u0647 \u0627\u0633\u062A.");
    o.items.forEach((i) => {
      const p = need(db.products.find((p2) => p2.id === i.productId));
      if (p.category === "accessory") p.stock += i.quantity;
      db.devices.filter((d) => i.deviceIds.includes(d.id)).forEach((d) => {
        if (d.status !== "sold")
          throw new Error("\u0648\u0636\u0639\u06CC\u062A \u062F\u0633\u062A\u06AF\u0627\u0647 \u0628\u0627 \u0645\u0631\u062C\u0648\u0639\u06CC \u0633\u0627\u0632\u06AF\u0627\u0631 \u0646\u06CC\u0633\u062A.");
        d.status = "testing";
        d.orderId = "";
      });
      move(
        db,
        actor2,
        p.id,
        "\u0648\u0631\u0648\u062F \u0645\u0631\u062C\u0648\u0639\u06CC\u061B \u0646\u06CC\u0627\u0632\u0645\u0646\u062F \u062A\u0633\u062A",
        i.quantity,
        o.id,
        String(ret.notes)
      );
    });
    ret.status = "received";
    ret.updatedAt = now();
    audit(db, actor2, "\u062F\u0631\u06CC\u0627\u0641\u062A \u0645\u0631\u062C\u0648\u0639\u06CC", moduleKey, ret.id, void 0, {
      orderId: o.id
    });
    return ret;
  }
  if (action === "receivePurchase") {
    const purchase = need(db.entities.purchases.find((p2) => p2.id === recordId));
    if (purchase.status !== "new")
      throw new Error("\u062E\u0631\u06CC\u062F \u0642\u0628\u0644\u0627\u064B \u062F\u0631\u06CC\u0627\u0641\u062A \u06CC\u0627 \u0644\u063A\u0648 \u0634\u062F\u0647 \u0627\u0633\u062A.");
    const p = need(db.products.find((p2) => p2.id === purchase.productId));
    addStock(
      db,
      p,
      Number(purchase.quantity),
      Math.round(Number(purchase.amount) / Number(purchase.quantity))
    );
    purchase.status = "received";
    purchase.updatedAt = now();
    move(db, actor2, p.id, "\u0648\u0631\u0648\u062F \u062E\u0631\u06CC\u062F", Number(purchase.quantity), purchase.id);
    audit(
      db,
      actor2,
      "\u062F\u0631\u06CC\u0627\u0641\u062A \u062E\u0631\u06CC\u062F",
      moduleKey,
      purchase.id,
      void 0,
      purchase
    );
    return purchase;
  }
  if (action === "settings") {
    const next = settingsSchema.parse(data);
    const old = db.settings;
    db.settings = next;
    audit(db, actor2, "\u062A\u063A\u06CC\u06CC\u0631 \u062A\u0646\u0638\u06CC\u0645\u0627\u062A", moduleKey, "settings", old, next);
    return next;
  }
  if (action === "markRead") {
    db.entities.notifications.forEach((n) => n.status = "read");
    audit(db, actor2, "\u062E\u0648\u0627\u0646\u062F\u0646 \u0627\u0639\u0644\u0627\u0646\u200C\u0647\u0627", moduleKey, "all", void 0, void 0);
    return true;
  }
  if (action === "entity") {
    const config = need(modules[moduleKey]);
    const old = db.entities[moduleKey]?.find((e) => e.id === recordId);
    if (recordId && !old) throw new Error("\u0631\u06A9\u0648\u0631\u062F \u067E\u06CC\u062F\u0627 \u0646\u0634\u062F.");
    if (!old && !config.create) throw new Error("\u0627\u06CC\u062C\u0627\u062F \u062F\u0631 \u0627\u06CC\u0646 \u0628\u062E\u0634 \u0645\u062C\u0627\u0632 \u0646\u06CC\u0633\u062A.");
    const value = entitySchema(moduleKey).parse(data);
    if (moduleKey === "administrators") {
      if (old?.role === "admin" && (value.status !== "active" || value.role !== "admin") && db.entities.administrators.filter(
        (p) => p.role === "admin" && p.status === "active"
      ).length <= 1)
        throw new Error("\u062D\u062F\u0627\u0642\u0644 \u06CC\u06A9 \u0645\u062F\u06CC\u0631 \u06A9\u0644 \u0641\u0639\u0627\u0644 \u0628\u0627\u06CC\u062F \u0628\u0627\u0642\u06CC \u0628\u0645\u0627\u0646\u062F.");
    }
    if (old && ["returns", "service-cases"].includes(moduleKey) && old.orderId !== value.orderId)
      throw new Error("\u0633\u0641\u0627\u0631\u0634 \u067E\u0631\u0648\u0646\u062F\u0647 \u067E\u0633 \u0627\u0632 \u062B\u0628\u062A \u0642\u0627\u0628\u0644 \u062A\u063A\u06CC\u06CC\u0631 \u0646\u06CC\u0633\u062A.");
    config.fields.filter((f) => f.readonly).forEach((f) => {
      if (old && value[f.key] !== old[f.key])
        throw new Error("\u06A9\u062F \u062B\u0627\u0628\u062A \u0642\u0627\u0628\u0644 \u062A\u063A\u06CC\u06CC\u0631 \u0646\u06CC\u0633\u062A.");
    });
    if (moduleKey === "brands" && db.entities.brands.some(
      (b) => b.id !== old?.id && String(b.name).toLowerCase() === String(value.name).toLowerCase()
    ))
      throw new Error("\u0646\u0627\u0645 \u0628\u0631\u0646\u062F \u062A\u06A9\u0631\u0627\u0631\u06CC \u0627\u0633\u062A.");
    if (moduleKey === "discounts" && db.entities.discounts.some(
      (d) => d.id !== old?.id && String(d.code).toLowerCase() === String(value.code).toLowerCase()
    ))
      throw new Error("\u06A9\u062F \u062A\u062E\u0641\u06CC\u0641 \u062A\u06A9\u0631\u0627\u0631\u06CC \u0627\u0633\u062A.");
    if (moduleKey === "customers" && db.entities.customers.some(
      (c) => c.id !== old?.id && c.phone === value.phone
    ))
      throw new Error("\u0634\u0645\u0627\u0631\u0647 \u062A\u0645\u0627\u0633 \u0645\u0634\u062A\u0631\u06CC \u062A\u06A9\u0631\u0627\u0631\u06CC \u0627\u0633\u062A.");
    if (moduleKey === "purchases") {
      need(
        db.entities.suppliers.find((s) => s.id === value.supplierId),
        "\u062A\u0623\u0645\u06CC\u0646\u200C\u06A9\u0646\u0646\u062F\u0647 \u0645\u0639\u062A\u0628\u0631 \u0627\u0646\u062A\u062E\u0627\u0628 \u06A9\u0646\u06CC\u062F."
      );
      need(
        db.products.find((p) => p.id === value.productId),
        "\u0645\u062D\u0635\u0648\u0644 \u0645\u0639\u062A\u0628\u0631 \u0627\u0646\u062A\u062E\u0627\u0628 \u06A9\u0646\u06CC\u062F."
      );
      if (Number(value.quantity) < 1 || Number(value.amount) < 1 || Number(value.paid) > Number(value.amount))
        throw new Error("\u062A\u0639\u062F\u0627\u062F \u0648 \u0645\u0628\u0627\u0644\u063A \u062E\u0631\u06CC\u062F \u0645\u0639\u062A\u0628\u0631 \u0646\u06CC\u0633\u062A\u0646\u062F.");
      if (old?.status === "received")
        throw new Error("\u062E\u0631\u06CC\u062F \u062F\u0631\u06CC\u0627\u0641\u062A\u200C\u0634\u062F\u0647 \u0642\u0627\u0628\u0644 \u0648\u06CC\u0631\u0627\u06CC\u0634 \u0646\u06CC\u0633\u062A.");
      if (value.status === "received")
        throw new Error("\u0627\u0632 \u062F\u06A9\u0645\u0647 \u062F\u0631\u06CC\u0627\u0641\u062A \u06A9\u0627\u0644\u0627 \u0627\u0633\u062A\u0641\u0627\u062F\u0647 \u06A9\u0646\u06CC\u062F.");
    }
    if (["returns", "service-cases"].includes(moduleKey))
      need(
        db.orders.find((o) => o.id === value.orderId),
        "\u0633\u0641\u0627\u0631\u0634 \u0645\u0631\u062A\u0628\u0637 \u0645\u0639\u062A\u0628\u0631 \u0646\u06CC\u0633\u062A."
      );
    if (moduleKey === "service-cases") {
      const o = need(db.orders.find((o2) => o2.id === value.orderId));
      if (!o.items.some(
        (i) => i.deviceIds.some(
          (deviceId) => db.devices.some(
            (d) => d.id === deviceId && d.serial === value.serial
          )
        )
      ))
        throw new Error("\u0633\u0631\u06CC\u0627\u0644 \u0645\u062A\u0639\u0644\u0642 \u0628\u0647 \u0633\u0641\u0627\u0631\u0634 \u0646\u06CC\u0633\u062A.");
    }
    if (moduleKey === "returns") {
      if (old && (old.status === "closed" && value.status !== "closed" || old.status === "received" && !["received", "closed"].includes(String(value.status))))
        throw new Error("\u0645\u0631\u062C\u0648\u0639\u06CC \u062F\u0631\u06CC\u0627\u0641\u062A\u200C\u0634\u062F\u0647 \u0642\u0627\u0628\u0644 \u0628\u0631\u06AF\u0634\u062A \u0628\u0647 \u0645\u0631\u062D\u0644\u0647 \u0642\u0628\u0644 \u0646\u06CC\u0633\u062A.");
      if (value.status === "received" && old?.status !== "received")
        throw new Error("\u0627\u0632 \u062F\u06A9\u0645\u0647 \u062F\u0631\u06CC\u0627\u0641\u062A \u0648 \u0628\u0631\u0631\u0633\u06CC \u06A9\u0627\u0644\u0627 \u0627\u0633\u062A\u0641\u0627\u062F\u0647 \u06A9\u0646\u06CC\u062F.");
      if (!old && value.status !== "new")
        throw new Error("\u0645\u0631\u062C\u0648\u0639\u06CC \u062C\u062F\u06CC\u062F \u0628\u0627\u06CC\u062F \u062F\u0631 \u0648\u0636\u0639\u06CC\u062A \u062C\u062F\u06CC\u062F \u062B\u0628\u062A \u0634\u0648\u062F.");
      if (value.status === "closed" && !["received", "closed"].includes(String(old?.status)))
        throw new Error("\u067E\u0631\u0648\u0646\u062F\u0647 \u0631\u0627 \u067E\u0633 \u0627\u0632 \u062F\u0631\u06CC\u0627\u0641\u062A \u06A9\u0627\u0644\u0627 \u0628\u0628\u0646\u062F\u06CC\u062F.");
      if (value.status === "rejected" && !String(value.notes).trim())
        throw new Error("\u062F\u0644\u06CC\u0644 \u0631\u062F \u0631\u0627 \u0648\u0627\u0631\u062F \u06A9\u0646\u06CC\u062F.");
    }
    const row = {
      ...old,
      ...value,
      id: old?.id || id(moduleKey),
      updatedAt: now()
    };
    if (!db.entities[moduleKey]) db.entities[moduleKey] = [];
    if (old) db.entities[moduleKey][db.entities[moduleKey].indexOf(old)] = row;
    else db.entities[moduleKey].unshift(row);
    if (moduleKey === "brands" && old && old.name !== row.name)
      db.products.filter((p) => p.brand === old.name).forEach((p) => p.brand = String(row.name));
    audit(
      db,
      actor2,
      old ? "\u0648\u06CC\u0631\u0627\u06CC\u0634 \u0631\u06A9\u0648\u0631\u062F" : "\u0627\u06CC\u062C\u0627\u062F \u0631\u06A9\u0648\u0631\u062F",
      moduleKey,
      row.id,
      old,
      row
    );
    return row;
  }
  if (action === "archive") {
    if (!["products", "content", "brands", "suppliers", "discounts"].includes(
      moduleKey
    ))
      throw new Error("\u0622\u0631\u0634\u06CC\u0648 \u0627\u06CC\u0646 \u0631\u06A9\u0648\u0631\u062F \u0645\u062C\u0627\u0632 \u0646\u06CC\u0633\u062A.");
    const row = moduleKey === "products" ? need(db.products.find((p) => p.id === recordId)) : need(db.entities[moduleKey]?.find((e) => e.id === recordId));
    const before = structuredClone(row);
    row.status = moduleKey === "products" || moduleKey === "content" ? "archived" : "inactive";
    row.updatedAt = now();
    audit(db, actor2, "\u0622\u0631\u0634\u06CC\u0648", moduleKey, row.id, before, row);
    return row;
  }
  throw new Error("\u0639\u0645\u0644\u06CC\u0627\u062A \u0634\u0646\u0627\u062E\u062A\u0647\u200C\u0634\u062F\u0647 \u0646\u06CC\u0633\u062A.");
}
function stateFor(db, session) {
  const state = structuredClone(db);
  state.session = session;
  state.products.forEach((p) => {
    p.availableCount = availableStock(db, p);
    p.available = p.availableCount > 0;
  });
  state.products = canRead(session.role, "products") ? state.products : [];
  state.devices = canRead(session.role, "inventory") ? state.devices : [];
  state.orders = canRead(session.role, "orders") ? state.orders : [];
  state.payments = canRead(session.role, "payments") ? state.payments : [];
  state.refunds = canRead(session.role, "payments") ? state.refunds : [];
  state.invoices = canRead(session.role, "invoices") ? state.invoices : [];
  state.movements = canRead(session.role, "inventory") ? state.movements : [];
  state.audit = ["admin", "manager", "analyst"].includes(session.role) ? state.audit : [];
  Object.keys(state.entities).forEach((module) => {
    if (!canRead(
      session.role,
      module === "supplier-payments" ? "purchases" : module
    ))
      state.entities[module] = [];
  });
  if (session.role === "analyst") {
    state.orders.forEach((o) => {
      o.phone = "\u2022\u2022\u2022\u2022\u2022\u2022";
      o.address = "\u067E\u0646\u0647\u0627\u0646";
    });
    state.entities.customers?.forEach((c) => {
      c.phone = "\u2022\u2022\u2022\u2022\u2022\u2022";
      c.address = "\u067E\u0646\u0647\u0627\u0646";
    });
    state.entities.requests?.forEach((c) => c.phone = "\u2022\u2022\u2022\u2022\u2022\u2022");
    state.invoices.forEach((i) => {
      i.order.phone = "\u2022\u2022\u2022\u2022\u2022\u2022";
      i.order.address = "\u067E\u0646\u0647\u0627\u0646";
    });
    state.audit.forEach((a) => {
      a.before = "";
      a.after = "";
    });
  }
  return state;
}

// supabase/functions/mansoortech-api/source.ts
var url = Deno.env.get("SUPABASE_URL");
var secrets = Deno.env.get("SUPABASE_SECRET_KEYS");
var key = secrets ? JSON.parse(secrets).default : Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
var sb = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false }
});
var origins = /* @__PURE__ */ new Set(["https://higgsrad.ir", "https://www.higgsrad.ir"]);
var ApiError = class extends Error {
  constructor(status2, message) {
    super(message);
    this.status = status2;
  }
};
async function rpc(name, args) {
  const { data, error } = await sb.rpc(name, args);
  if (error) {
    console.error("Database operation", name, error.code);
    throw new ApiError(
      503,
      "\u062F\u0631\u06CC\u0627\u0641\u062A \u06CC\u0627 \u0630\u062E\u06CC\u0631\u0647 \u062F\u0627\u062F\u0647 \u0627\u0646\u062C\u0627\u0645 \u0646\u0634\u062F. \u062F\u0648\u0628\u0627\u0631\u0647 \u062A\u0644\u0627\u0634 \u06A9\u0646\u06CC\u062F."
    );
  }
  return data;
}
function actor(db, userId) {
  const profile = db.entities.administrators.find(
    (p) => p.id === userId && p.status === "active"
  );
  if (!profile)
    throw new ApiError(403, "\u062D\u0633\u0627\u0628 \u0634\u0645\u0627 \u062F\u0633\u062A\u0631\u0633\u06CC \u0641\u0639\u0627\u0644 \u0628\u0647 \u0645\u062F\u06CC\u0631\u06CC\u062A \u0646\u062F\u0627\u0631\u062F.");
  return {
    name: String(profile.name),
    role: profile.role,
    expires: Date.now() + 36e5
  };
}
async function transact(operation) {
  for (let attempt = 0; attempt < 12; attempt++) {
    const db = await rpc("mt_read_state");
    const revision = db.revision;
    expireReservations(db);
    const result = operation(db);
    const committed = await rpc("mt_commit_state", {
      p_revision: revision,
      p_state: db
    });
    if (committed) return result;
    await new Promise(
      (r) => setTimeout(r, 30 + Math.random() * 80 * (attempt + 1))
    );
  }
  throw new ApiError(409, "\u062F\u0627\u062F\u0647 \u0647\u0645\u200C\u0632\u0645\u0627\u0646 \u062A\u063A\u06CC\u06CC\u0631 \u06A9\u0631\u062F\u061B \u062F\u0648\u0628\u0627\u0631\u0647 \u062A\u0644\u0627\u0634 \u06A9\u0646\u06CC\u062F.");
}
async function snapshot() {
  const db = await rpc("mt_read_state");
  const count = db.audit.length;
  expireReservations(db);
  if (db.audit.length === count) return db;
  return transact((state) => state);
}
async function user(request, required = false) {
  const header = request.headers.get("authorization");
  if (!header) {
    if (required) throw new ApiError(401, "\u0628\u0631\u0627\u06CC \u0627\u062F\u0627\u0645\u0647 \u0648\u0627\u0631\u062F \u062D\u0633\u0627\u0628 \u0634\u0648\u06CC\u062F.");
    return null;
  }
  if (!header.startsWith("Bearer "))
    throw new ApiError(401, "\u0646\u0634\u0633\u062A \u0645\u0639\u062A\u0628\u0631 \u0646\u06CC\u0633\u062A.");
  const { data, error } = await sb.auth.getUser(header.slice(7));
  if (error || !data.user)
    throw new ApiError(401, "\u0646\u0634\u0633\u062A \u0645\u0646\u0642\u0636\u06CC \u0634\u062F\u0647 \u0627\u0633\u062A\u061B \u062F\u0648\u0628\u0627\u0631\u0647 \u0648\u0627\u0631\u062F \u0634\u0648\u06CC\u062F.");
  return data.user;
}
var hash = (value) => createHash2("sha256").update(value).digest("hex");
async function limit(request, operation) {
  const ip = request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() || request.headers.get("cf-connecting-ip") || "unknown";
  if (!await rpc("mt_limit", {
    p_key: hash(`${operation}:${ip}`),
    p_limit: operation === "checkout" ? 10 : 30
  }))
    throw new ApiError(
      429,
      "\u062A\u0639\u062F\u0627\u062F \u062F\u0631\u062E\u0648\u0627\u0633\u062A\u200C\u0647\u0627 \u0632\u06CC\u0627\u062F \u0627\u0633\u062A\u061B \u0686\u0646\u062F \u062F\u0642\u06CC\u0642\u0647 \u062F\u06CC\u06AF\u0631 \u062A\u0644\u0627\u0634 \u06A9\u0646\u06CC\u062F."
    );
}
var commandSchema = z3.object({
  action: z3.string().max(50),
  module: z3.string().max(50).optional(),
  id: z3.string().max(150).optional(),
  data: z3.record(z3.string(), z3.unknown()).optional(),
  key: z3.string().optional()
});
function safeOrder(order) {
  return {
    id: order.id,
    total: order.total,
    status: order.status,
    createdAt: order.createdAt,
    items: order.items.map((i) => ({
      productId: i.productId,
      name: i.name,
      quantity: i.quantity,
      price: i.price,
      image: i.image
    }))
  };
}
Deno.serve(async (request) => {
  const origin = request.headers.get("origin");
  const local = origin && /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(origin);
  const allowed = !origin || origins.has(origin) || local;
  const headers = {
    "Access-Control-Allow-Origin": allowed ? origin || "https://higgsrad.ir" : "https://higgsrad.ir",
    "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    Vary: "Origin",
    "Content-Type": "application/json",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff"
  };
  const respond = (data, status2 = 200) => new Response(JSON.stringify(data), { status: status2, headers });
  if (!allowed) return respond({ error: "\u062F\u0627\u0645\u0646\u0647 \u062F\u0631\u062E\u0648\u0627\u0633\u062A \u0645\u062C\u0627\u0632 \u0646\u06CC\u0633\u062A." }, 403);
  if (request.method === "OPTIONS")
    return new Response(null, { status: 204, headers });
  if (request.method !== "POST")
    return respond({ error: "\u0631\u0648\u0634 \u062F\u0631\u062E\u0648\u0627\u0633\u062A \u0645\u0639\u062A\u0628\u0631 \u0646\u06CC\u0633\u062A." }, 405);
  try {
    if (new URL(request.url).searchParams.get("operation") === "upload") {
      const auth2 = await user(request, true);
      const db = await snapshot();
      const s = actor(db, auth2.id);
      if (!canWrite(s.role, "products") && !canWrite(s.role, "content"))
        throw new ApiError(403, "\u0645\u062C\u0648\u0632 \u0628\u0627\u0631\u06AF\u0630\u0627\u0631\u06CC \u062A\u0635\u0648\u06CC\u0631 \u0646\u062F\u0627\u0631\u06CC\u062F.");
      if (Number(request.headers.get("content-length") || 0) > 55e5)
        throw new ApiError(413, "\u062A\u0635\u0648\u06CC\u0631 \u0628\u0627\u06CC\u062F \u06A9\u0645\u062A\u0631 \u0627\u0632 \u06F5 \u0645\u06AF\u0627\u0628\u0627\u06CC\u062A \u0628\u0627\u0634\u062F.");
      const file = (await request.formData()).get("file");
      if (!(file instanceof File) || file.size > 5242880 || file.type !== "image/webp")
        throw new ApiError(
          400,
          "\u062A\u0635\u0648\u06CC\u0631 WebP \u0645\u0639\u062A\u0628\u0631 \u0648 \u06A9\u0645\u062A\u0631 \u0627\u0632 \u06F5 \u0645\u06AF\u0627\u0628\u0627\u06CC\u062A \u0644\u0627\u0632\u0645 \u0627\u0633\u062A."
        );
      const bytes = new Uint8Array(await file.arrayBuffer());
      const magic = new TextDecoder().decode(bytes.slice(0, 12));
      if (!magic.startsWith("RIFF") || magic.slice(8) !== "WEBP")
        throw new ApiError(400, "\u0645\u062D\u062A\u0648\u0627\u06CC \u062A\u0635\u0648\u06CC\u0631 \u0645\u0639\u062A\u0628\u0631 \u0646\u06CC\u0633\u062A.");
      const name = `${randomUUID3()}.webp`;
      const { error } = await sb.storage.from("product-media").upload(name, bytes, {
        contentType: "image/webp",
        upsert: false,
        cacheControl: "31536000"
      });
      if (error) throw new ApiError(503, "\u0630\u062E\u06CC\u0631\u0647 \u062A\u0635\u0648\u06CC\u0631 \u0627\u0646\u062C\u0627\u0645 \u0646\u0634\u062F.");
      return respond({
        url: sb.storage.from("product-media").getPublicUrl(name).data.publicUrl
      });
    }
    if (Number(request.headers.get("content-length") || 0) > 262144)
      throw new ApiError(413, "\u062F\u0631\u062E\u0648\u0627\u0633\u062A \u0628\u06CC\u0634 \u0627\u0632 \u0627\u0646\u062F\u0627\u0632\u0647 \u0628\u0632\u0631\u06AF \u0627\u0633\u062A.");
    const raw = await request.text();
    if (raw.length > 262144) throw new ApiError(413, "\u062F\u0631\u062E\u0648\u0627\u0633\u062A \u0628\u0632\u0631\u06AF \u0627\u0633\u062A.");
    const { operation, data } = z3.object({ operation: z3.string().max(30), data: z3.unknown().optional() }).parse(JSON.parse(raw));
    if (operation === "deleteUnusedMedia") {
      const auth2 = await user(request, true);
      const db = await snapshot();
      if (actor(db, auth2.id).role !== "admin")
        throw new ApiError(403, "\u0645\u062C\u0648\u0632 \u062D\u0630\u0641 \u062A\u0635\u0648\u06CC\u0631 \u0646\u062F\u0627\u0631\u06CC\u062F.");
      const { name } = z3.object({ name: z3.string().regex(/^[0-9a-f-]{36}\.webp$/) }).parse(data);
      if (JSON.stringify(db).includes(name))
        throw new ApiError(409, "\u0627\u06CC\u0646 \u062A\u0635\u0648\u06CC\u0631 \u062F\u0631 \u0627\u0637\u0644\u0627\u0639\u0627\u062A \u0641\u0631\u0648\u0634\u06AF\u0627\u0647 \u0627\u0633\u062A\u0641\u0627\u062F\u0647 \u0645\u06CC\u200C\u0634\u0648\u062F.");
      const { error } = await sb.storage.from("product-media").remove([name]);
      if (error) throw new ApiError(503, "\u062D\u0630\u0641 \u062A\u0635\u0648\u06CC\u0631 \u0627\u0646\u062C\u0627\u0645 \u0646\u0634\u062F.");
      return respond({ ok: true });
    }
    if (operation === "catalog") {
      const db = await snapshot();
      return respond({
        products: publicProducts(db),
        shipping: db.settings.shipping,
        settings: db.settings,
        revision: db.revision,
        brands: db.entities.brands.filter((b) => b.status === "active"),
        content: db.entities.content.filter((c) => c.status === "published")
      });
    }
    if (operation === "activate") {
      await limit(request, operation);
      const input = z3.object({
        token: z3.string().min(48).max(150),
        password: z3.string().min(12).max(128)
      }).parse(data);
      const email = await rpc("mt_claim_activation", {
        p_hash: hash(input.token)
      });
      if (!email)
        throw new ApiError(
          403,
          "\u0644\u06CC\u0646\u06A9 \u0641\u0639\u0627\u0644\u200C\u0633\u0627\u0632\u06CC \u0645\u0639\u062A\u0628\u0631 \u0646\u06CC\u0633\u062A\u060C \u0627\u0633\u062A\u0641\u0627\u062F\u0647 \u0634\u062F\u0647 \u06CC\u0627 \u0645\u0646\u0642\u0636\u06CC \u0634\u062F\u0647 \u0627\u0633\u062A."
        );
      const { error } = await sb.auth.admin.createUser({
        email,
        password: input.password,
        email_confirm: true
      });
      if (error)
        throw new ApiError(
          409,
          "\u062D\u0633\u0627\u0628 \u0627\u0632 \u0642\u0628\u0644 \u0648\u062C\u0648\u062F \u062F\u0627\u0631\u062F \u06CC\u0627 \u0627\u06CC\u062C\u0627\u062F \u0646\u0634\u062F. \u0627\u0632 \u0635\u0641\u062D\u0647 \u0648\u0631\u0648\u062F \u0627\u0633\u062A\u0641\u0627\u062F\u0647 \u06A9\u0646\u06CC\u062F."
        );
      return respond({ email });
    }
    if (operation === "checkout" || operation === "consultation") {
      await limit(request, operation);
      const auth2 = await user(request);
      const visitor = { name: "\u0648\u0628\u200C\u0633\u0627\u06CC\u062A", role: "support", expires: 0 };
      return respond(
        await transact((db) => {
          if (operation === "consultation") {
            const r = createRequest(db, data, visitor);
            return { id: r.id };
          }
          if (data?.method !== "cash")
            throw new ApiError(
              400,
              "\u062F\u0631\u06AF\u0627\u0647 \u0622\u0646\u0644\u0627\u06CC\u0646 \u0647\u0646\u0648\u0632 \u0641\u0639\u0627\u0644 \u0646\u06CC\u0633\u062A\u061B \u067E\u0631\u062F\u0627\u062E\u062A \u0647\u0646\u06AF\u0627\u0645 \u062A\u062D\u0648\u06CC\u0644 \u0631\u0627 \u0627\u0646\u062A\u062E\u0627\u0628 \u06A9\u0646\u06CC\u062F."
            );
          const existing = db.orders.find(
            (o2) => o2.key === data?.key
          );
          if (existing && existing.userId && existing.userId !== auth2?.id)
            throw new ApiError(409, "\u06A9\u0644\u06CC\u062F \u0633\u0641\u0627\u0631\u0634 \u0645\u0639\u062A\u0628\u0631 \u0646\u06CC\u0633\u062A.");
          const o = createOrder(db, data, visitor);
          if (!existing && auth2) Object.assign(o, { userId: auth2.id });
          return { id: o.id, total: o.total };
        })
      );
    }
    const auth = await user(request, true);
    if (operation === "myOrders") {
      const { data: rows, error } = await sb.from("mt_orders").select("payload").eq("user_id", auth.id);
      if (error) throw new ApiError(503, "\u062F\u0631\u06CC\u0627\u0641\u062A \u0633\u0641\u0627\u0631\u0634\u200C\u0647\u0627 \u0627\u0646\u062C\u0627\u0645 \u0646\u0634\u062F.");
      return respond(rows.map((r) => safeOrder(r.payload)));
    }
    if (operation === "adminState") {
      const db = await snapshot();
      return respond(stateFor(db, actor(db, auth.id)));
    }
    if (operation === "staffAccess") {
      const db = await snapshot();
      if (actor(db, auth.id).role !== "admin")
        throw new ApiError(403, "\u0641\u0642\u0637 \u0645\u062F\u06CC\u0631 \u06A9\u0644 \u0645\u06CC\u200C\u062A\u0648\u0627\u0646\u062F \u062F\u0633\u062A\u0631\u0633\u06CC \u0628\u062F\u0647\u062F.");
      const input = z3.object({
        email: z3.email(),
        name: z3.string().min(2).max(100),
        role: z3.enum(Object.keys(roleLabels))
      }).parse(data);
      await rpc("mt_grant_staff", {
        p_email: input.email,
        p_name: input.name,
        p_role: input.role,
        p_actor: auth.id
      });
      return respond({ ok: true });
    }
    if (operation === "command") {
      const cmd = commandSchema.parse(data);
      if (cmd.action === "reset")
        throw new ApiError(
          403,
          "\u0628\u0627\u0632\u0646\u0634\u0627\u0646\u06CC \u0622\u0632\u0645\u0627\u06CC\u0634\u06CC \u0631\u0648\u06CC \u062F\u0627\u062F\u0647 Supabase \u0641\u0639\u0627\u0644 \u0646\u06CC\u0633\u062A."
        );
      return respond(
        await transact((db) => {
          const s = actor(db, auth.id);
          execute(db, cmd, s);
          return stateFor(db, s);
        })
      );
    }
    throw new ApiError(404, "\u0639\u0645\u0644\u06CC\u0627\u062A \u067E\u06CC\u062F\u0627 \u0646\u0634\u062F.");
  } catch (error) {
    if (error instanceof ApiError)
      return respond({ error: error.message }, error.status);
    if (error instanceof z3.ZodError)
      return respond(
        { error: error.issues[0]?.message || "\u0627\u0637\u0644\u0627\u0639\u0627\u062A \u0641\u0631\u0645 \u0645\u0639\u062A\u0628\u0631 \u0646\u06CC\u0633\u062A." },
        400
      );
    if (error instanceof SyntaxError)
      return respond({ error: "\u062F\u0631\u062E\u0648\u0627\u0633\u062A \u0645\u0639\u062A\u0628\u0631 \u0646\u06CC\u0633\u062A." }, 400);
    return respond(
      { error: error instanceof Error ? error.message : "\u0639\u0645\u0644\u06CC\u0627\u062A \u0627\u0646\u062C\u0627\u0645 \u0646\u0634\u062F." },
      400
    );
  }
});
