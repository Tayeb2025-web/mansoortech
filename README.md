# Mansoortech / منصورتک

Persian RTL storefront and admin panel with Next.js 14, React and TypeScript. The production frontend is exported as static HTML for cPanel; runtime data, authentication, media and server operations use Supabase.

- `npm install`, `npm run dev`: development.
- `npm run typecheck`, `npm run lint`: source verification.
- `npm run build:cpanel`: generates `out/` and `mansoortech-cpanel.zip` including the admin.
- `npm run verify:cpanel`: verifies the exported admin pages and every bundled admin module, and writes the panel asset inventory and Persian route guide in `out/adminpanel/`. The build runs this check before creating its archive.
- `npm run preview:cpanel`: preview static output at http://127.0.0.1:3010.
- `npm run build:edge`: bundles the Supabase Edge Function.

Configure the public variables from `.env.example` in `.env.local`. Never put a secret/service_role key in browser configuration. Database migrations are in `supabase/migrations/`; Edge source is `supabase/functions/mansoortech-api/source.ts`.

Products, prices, stock, orders, customer requests, warranties, content, brands and business settings are loaded at runtime. New products use `/product/?id=...` without another static build. Admin views use `/adminpanel/?view=...`. Supabase Auth handles real email/password accounts. Roles come from protected database records.

Checkout supports cash on delivery. HesabPay is disabled pending merchant integration; payment/refund entries do not transfer funds. The original cinematic storefront, sample catalogue and marketing pages were restored at the owner’s request. Existing Supabase authentication and product data remain connected; newer customer data is preserved.

See [the Persian setup guide](docs/supabase-cpanel.md) and [admin guide](docs/admin-panel.md). cPanel upload instructions ship in `out/README-CPANEL.txt`. The current deployment package has not been uploaded to the host by this session.

Private owner activation and temporary test credentials stay under ignored `.data/`. They are excluded from the public package. Legacy demo endpoints remain in source for reference and are excluded from the production export.

Packing tests verify multi-order A4 labels. See [packing instructions](docs/content-and-packing.fa.md). Supabase integration tests use dedicated temporary accounts and records. Older demo smoke/auth/admin scripts target the previous local demonstration backend. Visual assets, animation, fonts, responsive layouts and product sharing retain the existing storefront design.
