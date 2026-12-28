# Postcards from Dec 2027

> A reverse-engineered living vision board built for the **Handshake AI Skills Studio X OpenAI 2027 Vision Board Challenge**.

Static mood boards fail by February because they collect wishes without real-world constraints. **Postcards from Dec 2027** asks for your honest weekly hours, budget, four life pillars, and biggest likely obstacle—then generates an interactive December 31, 2027 magazine spread designed to survive messy mid-year plot twists.

---

## Key Features

- **Instant Judge Showcase (0 Friction):** Open 3 complete, curated 2027 editions in one click (*Solo Indie Builder*, *Career Pivoter*, *Creative & First-Time Marathoner*)—no sign-up or API key required.
- **Guided 4-Step Builder:** Capture your starting chapter, 4 pillars (*Work, Health, Joy, People*), real constraints (`3–25 hrs/week` + budget + biggest fear), and art direction—with starter chips and a **"Fill Sample Profile"** shortcut.
- **Live Trade-Off Physics & Feasibility Meter:** Adjust weekly hours both during creation and right on the finished magazine cover to watch the Feasibility Score and pillar hour allocations recalculate instantaneously.
- **Interactive Postcard from Dec 31, 2027:** Flip between the illustrated artwork front and the ruled-line letter side written by your future self (in *Warm*, *Bold*, or *Stoic* voice).
- **Reverse-Engineered Timeline (`Q4 → Q1` / `Q1 → Q4`):** Expandable quarterly milestones with Risk Watch alerts, Weekly Mantras, and a **"Normal Tuesday in October 2027"** daily schedule snapshot.
- **Plot-Twist Stress Test (`/api/twist`):** Throw realistic curveballs (*6-week burnout*, *budget cut in half*, *50-hr job spike*, or custom setback) and get a live Plan B diff (`Original vs. Resilient Plan B`) plus a P.S. note added to your postcard.
- **Anti-Goals Ledger:** Explicit boundaries (*"What I am saying NO to in 2027"*), with interactive add/remove support.
- **Tangible Keepsake Exports:**
  - **Download Wall Poster (`PNG`)** via live preview modal (`html-to-image` 2× retina render)
  - **Export Milestones (`.ics`)** with Q1–Q4 reviews + recurring Sunday check-in cadence
  - **Copy Shareable Link** (serverless full-board compression in URL hash via `lz-string`)
  - **Print / Save as PDF** with bespoke `@media print` stylesheet
- **Device Library (`localStorage`):** Automatically saves custom editions, pillar check-offs, themes, Anti-Goals, and applied plot twists.

---

## Architecture & OpenAI Integration

```text
vision-board-2027/
├── api/                     # Vercel serverless endpoints (also mounted in Vite dev)
│   ├── status.ts            # Reports active provider (openai | gemini-prototype | local-synthesizer)
│   ├── generate.ts          # Rate-limited POST handler calling OpenAI structured JSON + optional gpt-image-1
│   └── twist.ts             # Rate-limited POST handler generating resilient Plan B diffs
├── shared/
│   ├── types.ts             # Zod schemas & shared TypeScript types
│   ├── themes.ts            # 3 art-direction palettes + image style prompts
│   ├── feasibility.ts       # Pure weekly capacity & feasibility math
│   ├── synthesizer.ts       # Deterministic fallback synthesizer (zero-API demo reliability)
│   ├── aiService.ts         # Multi-provider adapter (OpenAI primary, optional local dev adapter)
│   └── rateLimit.ts         # Lightweight sliding-window IP limiter
├── scripts/
│   └── generate-demo-assets.mjs  # One-command OpenAI gpt-image-1 cover regeneration
├── public/images/           # Editorial cover assets
└── src/
    ├── data/demoBoards.ts   # 3 curated showcase issues
    ├── components/          # Magazine UI, 4-step builder, Plot-Twist modal, Poster exporter
    └── utils/               # API client, .ics builder, PNG exporter, lz-string share links
```

### Contest Compliance Note (OpenAI Requirement)
- The **primary production provider** in `shared/aiService.ts` is **OpenAI** (`openai` SDK, Chat Completions JSON mode + optional `gpt-image-1` cover generation).
- All API keys stay **strictly server-side** inside `.env.local` (local) or hosting environment variables (Vercel)—never exposed in `src/` or `VITE_*`.
- **Before final contest submission**, regenerate the bundled showcase cover images with OpenAI by placing your `OPENAI_API_KEY` in `.env.local` and running:
  ```bash
  npm run generate:demo
  ```
  Then update the `coverImage` extensions in `shared/themes.ts` and `src/data/demoBoards.ts` to `.png` so 100% of live generation and showcase media are produced with OpenAI.
- For initial zero-key local preview, the app transparently displays `Instant Mode` and uses `shared/synthesizer.ts` so every user flow works end-to-end without failing.

---

## Local Setup

```bash
cd vision-board-2027
npm install
cp .env.example .env.local   # Add your OPENAI_API_KEY (never commit .env.local)
npm run dev
```

Open `http://localhost:5173`. Both the React frontend and `/api/*` endpoints run together via Vite's local API middleware.

---

## Production Build & Vercel Deployment

```bash
npm run typecheck
npm run build
```

Deploy directly to Vercel:
1. Import the `vision-board-2027/` directory as a Vercel project (framework: **Vite**).
2. Add environment variables in **Vercel Project Settings → Environment Variables**:
   - `AI_PROVIDER=openai`
   - `OPENAI_API_KEY=<your key>`
   - `OPENAI_MODEL=gpt-4.1-mini` *(or your preferred OpenAI model)*
   - `OPENAI_ENABLE_IMAGES=true`
   - `OPENAI_IMAGE_MODEL=gpt-image-1`
   - `MAX_GENERATIONS_PER_HOUR=12`
3. Deploy and verify `https://<your-domain>/api/status` reports `"activeProvider": "openai"`.

---

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start Vite dev server with mounted `/api/*` routes |
| `npm run typecheck` | Run strict TypeScript check across `src`, `api`, and `shared` |
| `npm run build` | Typecheck and produce production bundle in `dist/` |
| `npm run preview` | Preview the built production bundle locally |
| `npm run generate:demo` | Regenerate the 3 showcase cover images via OpenAI `gpt-image-1` |
