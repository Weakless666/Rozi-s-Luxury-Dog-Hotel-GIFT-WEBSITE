# Rozi's Luxury Dog Hotel – project rules

Bulgarian-only marketing site for a dog hotel in Sapareva Banya. React 19 + Vite 5 + Tailwind, prerendered at build time, deployed on Vercel. SEO documentation lives in `docs/seo/`.

## Commands

- `npm run dev` – Vite dev server (client-only rendering, `/api` is not available)
- `npm run build` – client build, SSR build, prerender of every route, then `scripts/seo-check.mjs`. The build fails on SEO regressions; fix the cause, never weaken the check to get a green build.
- `npm run test:seo` – rerun the SEO checks on an existing `dist/`
- `node --env-file=.env.local scripts/setup-admin-db.mjs` – create admin tables (idempotent)

## SEO rules (do not regress)

- Every public route must be in `routeSeo` (`src/config/seo.ts`) or `contentPages` (`src/data/contentPages.ts`). Adding a page there is what makes it prerendered, put in the sitemap and tested.
- Exactly one `<h1>` per page. Headings go in order (h1 → h2 → h3).
- Titles and descriptions must be unique. Do not add `meta keywords`.
- Content must be in the prerendered HTML. Do not hide page content behind `initial={{ opacity: 0 }}` on above-the-fold text, and do not let a component above the route `<Suspense>` call `setState` during the first render/effect – React then discards the server HTML (see `DeferredChatBot.tsx`).
- Prerender uses `progressiveChunkSize: Number.MAX_SAFE_INTEGER`; keep it, or Suspense content gets streamed instead of inlined.
- Images need `alt` (empty only for decoration), width/height or a fixed-size container, and `loading="lazy"` unless they are the LCP image.
- Only the Inter font is used (`@fontsource-variable/inter`, self-hosted). The `font-handwriting`/`font-elegant` Tailwind stacks resolve to Inter; do not add Google Fonts back.
- `/admin` and `/api/admin/*` stay `noindex` and out of the sitemap.
- JSON-LD must match visible content. Never add ratings, reviews, prices or business facts that the owner has not confirmed. Serialize with `<` escaped.
- Business facts (prices 55€/25€/30€, hours 8:00–20:00, requirements, address, phone) must stay consistent across pages, FAQ, chatbot and `index.html` schema.
- The website content is the source of truth. The chatbot (`src/components/ChatBot.tsx`) may only repeat facts that are on the site; never copy facts from the chatbot into pages or schema.

## Data

- Gallery photos and adoptable dogs come from Neon (`/api/site-data`) and are embedded into the HTML at build time. Admin panel: `/admin` (single shared password, `ADMIN_PASSWORD` + `ADMIN_SESSION_SECRET` env vars).
- Never print or commit values from `.env.local`.
