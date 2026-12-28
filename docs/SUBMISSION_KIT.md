# Handshake Submission Kit — Postcards from Dec 2027

Use this checklist before **Dec 29, 2026 at 11:59 PM PT (Dec 30, 2026 at 1:29 PM IST)**. Aim to submit 3+ hours early.

## 1. Required Submission Fields

### a. Project Title
`Postcards from Dec 2027 — A Reverse-Engineered Living Vision Board`

### b. Project Cover Image (16:9, crisp PNG)
Capture a clean screenshot of **Issue 01 (*The Calm Launch*)** on a desktop viewport (`1440×900` or `1600×900`), framed so the serif headline, golden-hour desk artwork, Postmark stamp, and Live Capacity Rebalancer read clearly even at thumbnail size.

### c. Project Description (Copy-Paste Ready)
> **Why static vision boards fail:** Most vision boards are forgotten by February because they list pretty wishes without realistic time budgets, trade-offs, or backup plans.
>
> **What I built:** *Postcards from Dec 2027* flips the format around. Share your real weekly hours, budget, four life pillars, and biggest fear—and receive an interactive **December 31, 2027 magazine spread** that works backward to get you there.
> - **Instant Showcase Mode:** Explore 3 complete 2027 editions in one click (no login or API key needed).
> - **Live Trade-Off Physics:** Slide your real weekly capacity (3–25 hrs/week) to recalculate feasibility and pillar hour allocations in real time.
> - **Plot-Twist Stress Test:** Throw a curveball (illness, budget cut, job spike, or custom setback) and watch Q1–Q4 adapt into a resilient *Original vs. Plan B* diff—complete with a P.S. note on your future postcard.
> - **Anti-Goals Ledger & Tangible Keepsakes:** Track what you're saying NO to, download a frameable PNG wall poster, export Q1–Q4 milestones + Sunday check-ins as `.ics`, print a magazine PDF, or share a serverless compressed URL.
>
> **Built with OpenAI:** Server-side OpenAI Chat Completions JSON mode (strictly validated with Zod) powers personalized issue generation (`/api/generate`) and curveball re-planning (`/api/twist`), paired with optional style-locked `gpt-image-1` cover generation across 3 editorial palettes (*Editorial Linen*, *Kyoto Indigo*, *Risograph Dusk*). API keys stay strictly server-side behind rate limiting with zero-crash fallback resilience.
>
> **Try it in 10 seconds:** Open the live URL and click *Explore Sample Issue*, switch between the 3 magazine palettes, flip the Dec 31 postcard, hit *Throw a Curveball*, and preview the printable wall poster.

### d. Project Link / URL
Deploy `vision-board-2027/` to Vercel with `OPENAI_API_KEY` set, then verify in an **Incognito browser window** on both desktop and mobile:
- [ ] Loads with zero auth wall and zero console errors
- [ ] `/api/status` returns `"activeProvider": "openai"`
- [ ] Ran `npm run generate:demo` so showcase cover art is OpenAI-generated (`gpt-image-1`)
- [ ] Tested *Create My 2027 Issue* → *Throw a Curveball* → *Download Wall Poster PNG* → *Export `.ics`* → *Copy Shareable Link*
- [ ] Verified no private personal data or API keys appear anywhere in the repo or UI
- [ ] Confirmed your Handshake account email is active & monitored (7-day winner reply window!)
