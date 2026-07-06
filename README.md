# Compass

Compass reads a family's aged care provider statements the way a rigorous accountant would, and shows them exactly what to question.

This repository currently contains **Session 1: the design system scaffold**. The design tokens, the three type voices, the shared component library with its full state set, and the Supabase wiring are in place; product screens come in later sessions and inherit everything here.

## Run it

```bash
npm install
npm run dev
```

The home page is the living **style tile**: palette, type scale, and every shared component in every state (switch the ledger table between empty / loading / populated / error / partial). Best reviewed on a screen larger than a phone.

Supabase is wired but optional at this stage: copy `.env.example` to `.env.local` and fill in your project's URL and anon key when one is provisioned. The app runs without it.

## Stack

Next.js (App Router) + TypeScript + Tailwind CSS v4 + Supabase (`@supabase/ssr`).

## Read before building

| Document | What it is |
|---|---|
| `conventions.md` | **Binding build conventions**: folder structure, naming, the token system, component usage, and the encoded interaction standards (component states, errors, accessibility, feedback). Every session inherits these. |
| `docs/compass-design-system-brief.md` | The visual language source of truth. |
| `docs/compass-interaction-standards-appendix.md` | The cross-cutting interaction standards. |
| `PRODUCT.md` / `DESIGN.md` | Context files for the design skill (`.claude/skills/impeccable`). |

## Checks

```bash
npm run typecheck
npm run build
```
