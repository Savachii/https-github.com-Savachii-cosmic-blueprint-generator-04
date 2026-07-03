# Signal

A calm paper planner for video ideas. The app plans; the person executes.

This is the **local-first interactive mobile prototype** described in the
Signal build brief, matched to the v2 mockup board. No backend, auth,
posting, hosting, scheduling, analytics, or teams — seed data and local
state only, persisted to `localStorage`.

## Run it

```bash
npm install
npm run dev
```

Open the printed URL on a phone-sized viewport (or any browser — on desktop
the app renders inside a phone frame). `npm run build && npm run preview`
serves the production build.

## What to try

- **Onboarding** — Platforms → Cadence → Weekly workload (“7.5 hours a
  week”), every step skippable via ✕ / “Set up later”.
- **Today** — weekly accordion, one day open at a time. Rows are only
  ○ topic / status. Tap a title → Piece Detail. Tapping a circle never
  publishes unless every task is done; otherwise it opens the piece.
- **Piece Detail** — the self-reordering checklist: completed tasks recede,
  the one **Next** card carries instructions, completing it promotes the
  following task. “Running late? Shift remaining tasks” moves overdue work
  forward. **Mark published** stays disabled until every task is done, then
  the published state explains where the piece went (History, and it stays
  on Today through this week).
- **Quick Capture** — type, optional voice (denied-mic and
  transcription-failed states), or paste a list (“6 ideas detected”).
  *Plan this* is primary, *Save to idea bank* is secondary; both end in a
  toast that links where the item went.
- **Plan This** — a review screen, not a form: platforms, editable
  suggestion chips, hook style, publish date, and “Creates X tasks across
  Y platforms, film once.” Confirmation routes to the piece.
- **Idea Bank** — All / Story / Authority / Proof / Offer filters, empty and
  no-results states, multi-select for batch planning or a quiet archive.
  The + here is the only floating button in the app.
- **Overview** — input-based only: this week, next best action, needs
  attention (each row routes somewhere useful), content mix, weekly rhythm,
  format mix, pipeline. Swipe or tap the two dots to move between Today and
  Overview.
- **Menu** — sparse editorial type stack, no icons.
- **Settings** — Persona, Brand voice, Platforms & cadence, Notifications
  (permission prompt + toggles), Appearance (System / Light / Dark, applies
  instantly), Account (export JSON, log out, delete with confirmations).
- **History** — published pieces live here for good; archived ideas and
  pieces land here too.

## Notes & assumptions

- Seed data mirrors the mockup board but is laid out relative to the real
  current week, so “Today” is always meaningful.
- Voice capture asks for the real microphone permission, then honestly
  reports transcription as unavailable in the prototype (the brief’s
  “transcription failed” state).
- “Delete account” wipes local data to a blank slate; “Log out” returns to
  onboarding but keeps data. Export downloads everything as JSON.
- Dark mode is the same product dimmed, not inverted — warm charcoal
  (`#201F1C`), never pure black, single terracotta accent.

## Stack

Vite + React + TypeScript. No backend, no router, no state library — a
small reducer store with `localStorage` persistence. Fonts are bundled
locally (Archivo for display, Inter for body, Lora italic for the captured
idea).
