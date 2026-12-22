# CreatorLens

A creator-discovery and campaign-management workspace for brands and agencies, built as a portfolio project (Next.js 16, React 19, Prisma, Postgres on Neon, Tailwind 4). Frontend and backend (pages, API routes, server actions) deploy together on Vercel.

## Disclaimer

- **Original brand.** CreatorLens is an independent, original product with its own name, copy and visual identity. It is not affiliated with, endorsed by, or a copy of any existing commercial product.
- **Data sources.** The default dataset is **synthetic seed data** (clearly badged in the UI). Real records can only enter through the companion scraper at `../creatorlens-scraper`, which collects from **public APIs and creators' own websites** (contact pages, link-in-bio pages). It does **not** scrape Instagram or any other third-party social platform. Audience splits are modelled estimates, not platform-verified.

## Architecture

```mermaid
flowchart LR
  subgraph Browser
    UI[Marketing site + /app workspace]
  end
  subgraph Next[Next.js 16 app]
    P[proxy.ts: auth gate + real 404s]
    RSC[Server Components / Server Actions]
    API[Route handlers /api/*]
    SVC[lib/services: creators, lists, campaigns, reports, import, ai]
  end
  DB[(Postgres on Neon via Prisma)]
  AI[Anthropic API - optional]
  SC[creatorlens-scraper - Python]
  UI --> P --> RSC --> SVC --> DB
  UI --> API --> SVC
  SVC -. optional .-> AI
  SC -- NDJSON --> IMP[import CLI / POST /api/admin/import] --> SVC
```

Without `ANTHROPIC_API_KEY` every AI feature falls back to rule-based heuristics and is badged "Rule-based".

## Setup

```bash
npm install
cp .env.example .env          # then edit as needed
npx prisma migrate deploy     # applies prisma/migrations to your Postgres database
npm run db:seed               # 2,000 synthetic creators + demo workspace (wipes and reseeds)
npm run dev                   # http://localhost:3000
```

Environment variables (`.env.example`):

| Var | Purpose |
| --- | --- |
| `DATABASE_URL` | Pooled Postgres URL (Neon: the `-pooler` host). Used by the app at runtime |
| `DIRECT_URL` | Direct Postgres URL (same host without `-pooler`). Used by Prisma migrations |
| `ANTHROPIC_API_KEY` | Optional. Enables AI search, fit scoring and outreach drafts |
| `AI_MODEL_FIT`, `AI_MODEL_FAST`, `AI_DAILY_CAP` | Optional model names and daily AI call cap |
| `IMPORT_TOKEN` | Bearer token for `POST /api/admin/import` (endpoint disabled if unset) |
| `YOUTUBE_API_KEY` | Optional, used by the scraper's YouTube source |

## Deploying to Vercel

1. Import the GitHub repo into Vercel (framework: Next.js).
2. Set `DATABASE_URL` and `DIRECT_URL` (and optionally `ANTHROPIC_API_KEY`, `IMPORT_TOKEN`) in the project's environment variables.
3. Vercel runs `npm run vercel-build`: `prisma generate`, `prisma migrate deploy`, then seeds the demo data **only if the database is empty** (`scripts/seed-if-empty.ts`), then `next build`. Redeploys never wipe live data.

## Demo login

Open `/login` and press **Enter demo workspace** (seeded user `demo@creatorlens.dev`). No real account is created; a demo cookie is set. A public sample report lives at `/r/demo-report-token`.

## Features

- Discover: filter by platform, niche, city, followers, engagement, price, data origin, contact availability; table/grid views, sorting, pagination
- Saved views for Discover filter sets (stored in the browser) and CSV export of the current results (`GET /api/creators/export`, first 1,000 rows, formula-safe cells)
- Creator profiles: growth and engagement charts, estimated audience, contact card with source URL, similar creators
- AI search: plain-English queries parsed into filters (LLM or heuristic fallback)
- Fit scoring and outreach drafting per campaign (LLM or heuristic)
- Lists, side-by-side compare
- Campaigns: brief, drag-and-drop pipeline board, outreach, posts, performance report
- Shareable public reports (`/r/[token]`)
- Workspace benchmarks on campaign reports: ER, CPE and CPM against the pooled results of your other campaigns (internal only, never on public links)
- Reports overview with portfolio totals, blended ER/CPE and spend against budget per campaign
- Lists overview with combined reach, median ER and estimated cost per shortlist
- CSV/NDJSON import with provenance tracking
- Free public tools: engagement-rate calculator, influencer **reach calculator** (reach, impressions, engagements, CPM/CPE with every assumption shown) and cost estimator
- Campaign reach forecast: projected reach range, impressions and blended CPM for the creators on a campaign board
- ⌘K command palette, `G`-then-letter navigation, `/` for search and a `?` shortcut sheet; animated UI that respects reduced-motion
- Public SEO pages: creator directory, features, pricing, blog, stories, comparisons, calculators
- Real HTTP 404s for unknown creators/reports via `proxy.ts`

## Scraper to import workflow

```bash
# 1. In ../creatorlens-scraper: collect from public APIs / own-site pages, export NDJSON
python -m clscraper --help
# 2a. Import via CLI
npm run import:creators -- path/to/creators.ndjson      # try samples/creators.sample.ndjson
# 2b. or via API
curl -X POST localhost:3000/api/admin/import -H "Authorization: Bearer $IMPORT_TOKEN" --data-binary @creators.ndjson
```

Imports are idempotent (upsert by platform + external id) and every record keeps its `sourceUrl` and `fetchedAt`. The Import page in the app also accepts uploads.

## Tests

```bash
npx tsc --noEmit
npm test                 # vitest unit tests
npx playwright install chromium   # first time only
npm run test:e2e         # builds, starts on a free port, runs smoke tests + 375px screenshots (e2e-screenshots/)
```
