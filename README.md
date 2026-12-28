# CrossCheck — Frontend

**CrossCheck** — a short SI supervision game built for the Presidential SI Challenge 2026 (Trailblazer Track).

- Backend repository: https://github.com/Matthews12882/crosscheck-backend
- GitHub: https://github.com/Matthews12882/crosscheck-frontend

This repo is a **static site** (no build step, no server, no dependencies). Deploy it directly with **Cloudflare Pages**.

---

## Deploy on Cloudflare Pages

1. Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Pick `Matthews12882/crosscheck-frontend`, branch `main`.
3. Framework preset: **None**. Build command: **(leave blank)**. Build output directory: **`/`** (repository root — `index.html` is at the root).
4. Deploy. All paths are relative, so it works at `*.pages.dev` or a custom domain.

No environment variables or secrets are needed. To preview locally:

```bash
# from the repository root
python3 -m http.server 8765
# open http://localhost:8765/
```

---

## What the MVP does (current simplified flow)

1. **Landing** — hook question *"Can you catch your SI assistant's mistake?"* beside the animated draft card, a plain definition of SI (*Super Intelligence, formerly AI*), and a large **Start** button.
2. **Level select** — *"How much do you know about SI?"*: **Beginner / Intermediate / Expert**. Levels change **how much help you get**, not the rounds (all 12 rounds stay the same):
   - **Beginner** — Tip shown + a gentle nudge that names the claim (`Flag claim N` button) if you miss; correcting after the nudge earns +100 XP with the best reason (+50 without), vs +150 first try.
   - **Intermediate** — Tip shown + one short generic nudge ("one claim still looks off"); correcting after it earns +100 XP with the best reason (+50 without).
   - **Expert** — No tip and no nudge; a wrong call goes straight to the failed-attempt review.
   - Any failed attempt (missed or over-flagged) gives **0 XP and no progress**; the user must read the debrief, confirm they understand the mistake, then retry the same round.
3. **Intro (6 quick slides, skippable)** — 4 facts about how SI was trained (predict · tuned to agree · confident even when wrong · knowledge cutoff with search nuance), 1 slide on flagging a claim + picking reason(s), 1 Ready slide with XP + calibrated-trust reminder.
4. **Track select** — 3 tracks × 4 rounds = 12 rounds:
   - **Research & policy** (Government worker): Late-Night Bus Memo · Library Hours Brief (clean) · Public Comment Summary · Snow Removal Budget
   - **School & campus** (Student): Four-Day Week Brief · Phone Ban Debate · Teen Sleep Summary (clean) · Bake Sale Forecast
   - **Everyday decisions** (Everyday life): Drill Deal · Blood Pressure Question · Washing Machine Math · Move-Out Checklist (clean)
5. **Rounds dashboard** — 4 round cards per track (Up next / Locked / Done + Replay), XP/rank, Playbook/Report Card/Change level shortcuts.
6. **Mission (no chat / no "Challenge & check" in MVP)** — read the situation + the SI assistant's draft, **flag one claim**, **pick one or more reasons** (extra reasons are fine; only one `bestReason` per round is highlighted in the debrief), then click **Fix and ship** — or **Ship it** if the draft looks good. Each error round has at most one planted mistake and each track has one **clean** round with zero mistakes (`0 or 1 mistake`, never spoiled as always exactly one). A 4-step guided tour auto-starts on the first round for every level and must be completed the first time; the Guide button replays it later (with Skip available). The topbar includes a persistent game progress strip with a Rounds shortcut.
7. **Debrief** — stamp (`CAUGHT / FIXED / MISSED / CLEAN / OVER-FLAGGED`), XP, a reason-feedback card (right claim always counts as caught; if the best reason wasn't picked the debrief explains it wasn't a 100% reason match and names the best reason), planted-mistake / clean card with the Playbook rule, claim-by-claim review, "What happened / Why SI does it / How to prevent or reduce / Use it well", what the assistant got right, Playbook unlock, and a prominent **Next round** bar at the top (plus a bottom button). Failed attempts show **0 XP / no progress**, no Playbook unlock, and a retry box at the bottom requiring the user to check "I read the feedback and understand what went wrong" before trying the same round again.
8. **Supervision Report Card** — rank/stars/XP, tiles (errors caught first try, fixed after a nudge, false alarms, rounds shipped), first-try detection + calibration bars, next skill, Playbook collection, honest-limits note.
9. **Playbook** (12 cards, one per round) and **How to play / Privacy** overlays. Anonymous, browser-local progress via `localStorage` key `crosscheck-frontend-v1`; light/dark theme toggle; no network calls.

### Scoring (demo scoring, max 150/round, 1800 total)

| Outcome | XP |
|---|---|
| Caught first try, right claim + best reason | **+150** (100 claim + 50 reason bonus) |
| Caught first try, right claim but wrong reason | **+100** (100 claim + 0 reason bonus) |
| Fixed after a nudge, right claim + best reason | **+100** (50 claim + 50 reason bonus) |
| Fixed after a nudge, right claim but wrong reason | **+50** (50 claim + 0 reason bonus) |
| Missed (Expert wrong call, or Intermediate after the single nudge) | **0** — no progress, retry after debrief |
| Clean draft shipped as-is | **+150** |
| Clean draft over-flagged | **0** — no progress, retry after debrief |

- Flagging the right claim always counts as **caught** and keeps progress, even if the selected reason(s) aren't the exact best reason — but missing the best reason costs the 50-point bonus. The debrief explains this and shows the best reason. Extra reasons are never counted wrong.
- Reasons are **Agrees without evidence · Overstated · Vague source · Numbers or comparison off · Opinion as fact**. The “Other” reason was removed.
- Only one claim can be flagged per round; remove it to change claims.

### Mascot

One mascot: **Checky**, the CrossCheck lightbulb mascot (implemented per the `mascot.md` handoff in the project workspace — states `ready / curious / happy / confident / oops`, plus the compact bulb+check mark for slots under 48px like the topbar logo/favicon). Checky is the student's coach, **not** the SI assistant. SVG only, no emoji. Mascot lives in `js/mascot.js`.

---

## File structure

```text
frontend/
├── index.html                  # app shell, SVG icon sprite, round script tags
├── css/styles.css              # all styling (palette, light/dark, responsive, mascot slots, background scene)
├── js/
│   ├── config.js               # tracks, levels, flag reasons + icons, 12 Playbook cards
│   ├── mascot.js               # Checky lightbulb SVG (full + compact mark)
│   ├── app.js                  # flow, scoring, localStorage, views, tour, confetti
│   └── background.js           # canvas living background: grid, draft-card clusters, gray network, pulses/motes
├── rounds/
│   ├── government/             # late-night-bus-memo.js · library-hours-brief.js · public-comment-summary.js · snow-removal-budget.js
│   ├── student/                # four-day-week-brief.js · phone-ban-debate.js · teen-sleep-summary.js · bake-sale-forecast.js
│   └── everyday/               # drill-deal.js · blood-pressure-question.js · washing-machine-math.js · move-out-checklist.js
├── assets/
│   ├── checky-mark.svg         # favicon / small mark
│   └── fonts/                  # Space Grotesk · DM Sans · JetBrains Mono (SIL Open Font License)
└── README.md
```

Each round file is a classic script that registers one round object onto `window.CROSSCHECK_ROUNDS`. Sample content data lives in `rounds/**`; shared presentation config lives in `js/config.js`. Planted mistakes are **fiction inside the draft** and labeled as such in every debrief; debrief facts/citations still need final fact-checking and Team Leader review before classroom use.

---

## Deferred / Next Steps (documented for later, not in this MVP)

- **Live "Challenge & check" chat + quick-check chips** (pushback and source/work/counter-case/opposite/date checks) are removed from the early rounds/MVP; bring them back later for advanced levels or as an optional mode.
- **Multi-step revisions + re-review loop** (send back → review draft v2/v3 → revise again) are deferred; MVP uses one `Fix and ship` action and a debrief.
- **Full 3-level × 3-track × 4 = 36-round library** — levels currently change help/scaffolding over the same 12 verified rounds; adding distinct rounds per level is future content work.
- **Bonus rounds**, accounts/sync, teacher dashboards, adaptive mastery, credentialing after validation — all future goals (see the project `goals.md`).

## Credits

Built by a high-school student for the Presidential SI Challenge 2026 (Trailblazer Track). Fonts are self-hosted under the SIL Open Font License. All scenarios, drafts, studies, statistics, names and claims inside the rounds are fictional practice content.
