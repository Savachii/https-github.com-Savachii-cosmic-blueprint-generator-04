# Compass: Build Conventions

**Status:** Source of truth for how this codebase is written. Every session inherits these rules; do not re-decide them per screen.
**Design source of truth:** `docs/compass-design-system-brief.md` (visual language) and `docs/compass-interaction-standards-appendix.md` (interaction standards). Where a per-screen wireframe conflicts with a rule here, the wireframe wins for that screen; this document sets the default.
**Audience rule that governs everything:** the primary user is stressed, time-poor, and skimming, and a meaningful minority are 75-plus. When a choice trades cleverness for clarity, clarity wins. When it trades density for calm, calm wins.

---

## 1. Stack and Folder Structure

Next.js (App Router) + TypeScript + Tailwind CSS v4 + Supabase.

```
src/
  app/                    Routes (App Router). One folder per route segment.
    layout.tsx            Root layout: fonts, global chrome.
    globals.css           Design tokens (@theme) and base styles. THE token file.
    page.tsx              Currently the style tile (dev reference).
  components/
    ui/                   The shared component library. Build once, reuse everywhere.
      button.tsx, card.tsx, input.tsx, ledger-table.tsx, tag.tsx,
      empty-state.tsx, error-state.tsx, skeleton.tsx, toast.tsx
      index.ts            Barrel export: import from "@/components/ui".
    style-tile.tsx        The living style tile rendered at "/".
  lib/
    cn.ts                 Class-name combiner.
    supabase/
      client.ts           Browser client (Client Components).
      server.ts           Server client (Server Components, Route Handlers, Actions).
      middleware.ts       Session refresh, called from src/middleware.ts.
  middleware.ts           Next.js middleware (Supabase session refresh).
docs/                     Design briefs. Read before building any screen.
```

**Naming**

- Files: kebab-case (`ledger-table.tsx`, `empty-state.tsx`).
- Components and types: PascalCase (`LedgerTable`, `TagSeverity`).
- Route folders: kebab-case, named for what the user recognises (`/statements`, not `/ingest`).
- Feature-specific components live next to their route (`app/statements/statement-card.tsx`); only genuinely shared primitives go in `components/ui/`.
- Imports use the `@/` alias (`@/components/ui`, `@/lib/supabase/server`).

**Supabase usage**

- Server Components / Route Handlers / Server Actions: `const supabase = await createClient()` from `@/lib/supabase/server`. New client per request.
- Client Components: `createClient()` from `@/lib/supabase/client`.
- Env vars in `.env.local` (see `.env.example`). The app must keep working with them unset: guard Supabase calls so the design system is developable without a provisioned project.

---

## 2. The Token System

All design tokens live in `src/app/globals.css` under `@theme` (Tailwind v4). **Never hardcode a hex value, font-family, font size, or radius in a component.** Use the generated utilities.

### Colour

| Utility | Token | Meaning |
|---|---|---|
| `bg-ink` / `text-ink` | `#17332F` | Deep pine-teal. Primary text, headers, primary buttons. |
| `text-ink-70` | `rgb(23 51 47 / 0.7)` | Softened ink for long body passages. |
| `bg-paper` | `#F3F4F1` | The background canvas. |
| `bg-surface` | `#FCFCFA` | Cards and panels. |
| `text-found` / `bg-found` | `#2F8F63` | Emerald. Money recovered, confirmed positive, "we checked and it's right." |
| `text-attention` / `bg-attention` | `#C8842D` | Honey-amber. Worth a look. Non-alarmist by design. |
| `text-muted` | `#5B6B66` | Secondary text, captions, metadata. |
| `text-severe` / `bg-severe` | `#B0472F` | Brick-clay. Genuine high severity and destructive confirmations ONLY. Rare by design; do not reach for it because amber feels too quiet. |
| `border-hairline` | `#E2E4DF` | Borders, dividers, table rules. |
| `bg-found-tint`, `bg-attention-tint`, `bg-severe-tint`, `bg-neutral-tint` | tints | Quiet backgrounds for tags and highlighted rows. |

Colour is **never the sole carrier of meaning**. Severity and status always pair colour with an icon and a text label; the `Tag` component enforces this, so use it rather than colouring text.

### Type

Three voices, three utilities. Root is 17px; every rem value scales from that.

| Utility | Face | Use |
|---|---|---|
| `font-display` | Fraunces | Headlines and section titles ONLY. Never body, never UI labels, never data. |
| `font-sans` (default) | IBM Plex Sans | All interface text and body copy. |
| `font-mono` | IBM Plex Mono | Every dollar amount, statement line, and audit table. Tabular figures are set globally. |

Scale utilities: `text-display` (40-52px), `text-h1` (30px, Fraunces 500), `text-h2` (23px, Fraunces 500), `text-h3` (19px, Plex Sans 600), `text-body-l` (18px, primary reading), `text-body` (17px, default), `text-caption` (15px, Muted colour), `text-data` (17px mono). **Nothing below 15px anywhere, no exceptions.**

### Radius, spacing, elevation

- `rounded-(--radius-field)` (10px): inputs, buttons, small blocks.
- `rounded-(--radius-card)` (12px): cards, panels, tables.
- Spacing uses Tailwind's default rem scale (which inherits the 17px root, so everything breathes slightly larger). Be generous: the canvas is a clean kitchen table, not a cockpit. One clear primary action per screen.
- Elevation: `border-hairline` or `shadow-(--shadow-lift)`, never both heavy. Cards group, they do not cage. Never nest cards.

---

## 3. The Shared Component Library

Import from `@/components/ui`. These are the only implementations of their patterns; do not rebuild a button, tag, table, or empty state inside a screen. If a primitive is missing a capability, extend it in `components/ui/` so every screen gets the fix.

### Button

```tsx
<Button loading={checking} loadingLabel="Checking your statement..." onClick={check}>
  Check this statement
</Button>
<Button variant="secondary">See how it works</Button>
```

- `variant`: `primary` (ink fill; one per screen) | `secondary` (ink outline).
- Labels state the exact outcome ("Check this statement", never "Submit").
- `loading` disables the control (prevents double-submit) and swaps to `loadingLabel`, which stays in the action's vocabulary.
- Prefer validate-on-click with a clear message over `disabled`. If you must disable, put the reason inline next to the button ("Confirm the flagged lines first"). A greyed-out button with no reason is a dead end.

### Input

```tsx
<Input label="Hourly rate charged" helper="As it appears on the statement."
       placeholder="e.g. 62.50" inputMode="decimal" error={fieldError} />
```

- `label` is required and always visible above the field. Placeholder is only ever a supplementary example.
- Mark optional fields with `optional` (renders "(optional)"); never mark required ones with an asterisk.
- `error` renders in plain language next to the field with the fix stated ("Enter the rate as a dollar amount, e.g. 62.50"). Validate on blur and on submit, not per keystroke.
- Match `inputMode`/`type` to the data (decimal for amounts, date pickers for dates).

### Card

`Card`, `CardTitle`, `CardBody`. Surface on paper, hairline border, 12px radius. Calm containers; keep them uncrowded.

### LedgerTable

The shared data table for statements, findings, and audit lines. Mono figures, right-aligned amounts, hairline rules, generous row height. Wide tables scroll inside their own container, never the page.

```tsx
<LedgerTable caption="March statement line items" columns={columns} rows={rows}
  state={state} // omit to derive: no rows => empty, lowConfidence rows => partial
  empty={{ tag: { severity: "found", label: "All clear" },
           title: "Nothing flagged this month.",
           body: "We'll keep checking every statement." }}
  error={{ title: "We couldn't load this statement.",
           body: "Nothing was lost. Try again in a moment.",
           actions: <Button>Try again</Button> }} />
```

Columns set `mono: true` and `align: "right"` for every amount. Rows with `lowConfidence: true` produce the partial state automatically.

### Tag

```tsx
<Tag severity="attention">Worth questioning</Tag>
```

Severities: `found` (emerald), `attention` (honey-amber), `severe` (brick-clay, rare), `neutral` (muted). Icon + colour + label always travel together; the component guarantees it. The same tag means the same thing everywhere, so users learn it once.

### EmptyState / ErrorState / Skeleton / Toast

Covered by the standards below. `EmptyState` takes `title`, `body`, optional `action` and `tag`. `ErrorState` takes `title` (what happened), `body` (what to do), `actions` (real buttons). `Skeleton` composes into content-shaped placeholders. `useToast()` (inside `ToastProvider`) for lightweight confirmations.

---

## 4. Component States (Interaction Standards, Section 1)

**Every data surface defines all five states before it is considered done.** The recurring build failure is shipping the happy path and discovering the other states in production. Specify them up front, in the same PR as the surface itself.

1. **Empty**: no data yet. Never apologetic. Frame the absence as reassurance or a next step: "Nothing flagged this month. We'll keep checking every statement." Not "No findings found." Use `EmptyState`.
2. **Loading**: calm skeleton (`Skeleton`) or quiet progress indicator, never a jarring spinner on blank. Loading copy is reassuring and specific where the wait matters: "Reading your statement", not "Loading".
3. **Populated**: the normal state, per the wireframes.
4. **Error**: never a dead end; always a stated next action. Use `ErrorState`. Full standard in Section 5 below.
5. **Partial / degraded**: some data present, some missing or low-confidence. Show what was read, flag what wasn't, never silently guess. In `LedgerTable`, mark rows `lowConfidence` and the review notice renders automatically.

**Interactive controls** (buttons, inputs, links) define: default, hover, focus, active/pressed, disabled, and loading. The `ui/` primitives implement these; keep them intact when extending.

**Disabled controls must explain themselves.** Show the reason inline, or better, keep the control enabled and validate on click with a clear message. Prefer the latter for primary actions.

---

## 5. Errors and Recovery (Interaction Standards, Section 3)

**Structure of every error message: what happened, in plain language, then what to do about it, with the paths offered as actual buttons.** Never "Oops, something went wrong." Errors do not apologise and are never vague.

Taxonomy and default handling:

- **User-correctable** (bad input, wrong file type): state the fix, keep the user in place, preserve their other input.
- **System/transient** (network, timeout): retry as the primary action; reassure that nothing was lost.
- **Extraction low-confidence**: NOT an error. It is the partial state, framed as a review step: "We read most of this. Please check the highlighted lines."
- **Permission/auth** (session expired, wrong role): explain plainly and route to the fix (re-authenticate, or "This is managed by the account owner").
- **Genuinely unexpected**: a calm, human fallback with a route forward (retry, contact, or return to dashboard). Never a stack trace or bare error code.

**Hard rule for this product:** an error in the audit or advice path must never leave a family with a wrong or half-formed impression about their parent's money. When in doubt, say less and point to verification rather than guessing. Silence is safer than a confident error.

---

## 6. Accessibility (Interaction Standards, Section 4)

Target WCAG 2.2 AA minimum, AAA for text contrast where achievable. This is a test gate, not an aspiration.

**Perceivable**

- Text contrast meets AA (4.5:1 body, 3:1 large); keep ink-on-paper body at AAA.
- No information carried by colour alone. Every severity/status signal pairs colour with icon and label (use `Tag`).
- Text resizes to 200% without loss of content or function.
- Base type 17px, primary reading 18px, nothing below 15px.

**Operable**

- Every interactive element keyboard-reachable and operable, in logical order.
- Visible focus on every focusable element: the global emerald `:focus-visible` ring in `globals.css`. Do not suppress it (`outline-none` without a replacement is banned).
- Tap targets at least 44x44px (`min-h-11` is the floor); substantially larger on parent-facing confirmation surfaces, where the whole card is the target.
- No time limits on reading or deciding; any security timeout warns and allows extension.
- Motion respects `prefers-reduced-motion` (handled globally in `globals.css`); the one orchestrated annotation-reveal degrades to its resolved state.

**Understandable**

- Labels and instructions in plain language, before the input they describe.
- Errors identified in text, next to the field, with a suggested fix (the `Input` component's `error` prop does this; use it).
- Consistent navigation and component behaviour: a control learned once behaves the same everywhere.

**Robust**

- Semantic HTML first; correct ARIA roles on custom components (the review split view, confirmation cards, tags).
- Form fields programmatically labelled (`Input` handles the association; don't build bare `<input>`s).
- Status changes (a finding appearing, an audit completing) announced to screen readers via `role="status"` / `aria-live`, not just shown visually.

**The parent confirmation surface is the accessibility ceiling**: it should pass every check with the largest margins. Treat it as the reference implementation other screens aspire to.

---

## 7. Feedback and Confirmation Patterns (Interaction Standards, Section 6)

- **Immediate acknowledgement for every action.** A tap that appears to do nothing reads as broken. Every action produces visible feedback within a moment: a state change, a loading indicator (`Button loading`), or a confirmation.
- **Toasts** (`useToast`) for lightweight, reversible confirmations only ("Statement uploaded", "Answer saved"): brief, non-blocking, auto-dismissing, never carrying critical information the user must act on.
- **Inline confirmation for state changes the user needs to see persist** (a finding's status advancing): shown in place, not as a transient toast.
- **Explicit confirm step for consequential or destructive actions only** (cancel subscription, delete account, delete data), naming what will be lost. Routine actions are never over-confirmed; over-confirming trains people to click through blindly.
- **Success is stated in the same vocabulary as the action.** "Check this statement" leads to "Statement checked", not "Success" or "Done". A verb keeps its meaning across the whole product.
- **Non-alarmist by default, even for findings.** Findings are honey-amber and framed as worth questioning. Severe (brick-clay) is reserved for the genuinely severe so it retains its weight.

---

## 8. Voice Quick Reference

Full standards: appendix Sections 2, 5, 7 (forms, responsive, microcopy), applied per screen but binding.

- Plain, human, exact. Name things by what the person recognises: "Your monthly statement", not "the ingested document".
- Active voice, second person. Errors state what happened and the next step.
- Numbers exact and in the ledger style: "We found $180.00 worth of charges to question", never "significant discrepancies".
- Questions, never accusations: findings are worth raising with the provider, never claims of fraud.
- No dark patterns, ever. No fake urgency, no confirm-shaming.
- One job per element: a label labels, an example demonstrates, a helper line helps.

---

## 9. Definition of Done for Any New Surface

Before a screen or component is finished:

1. All five data states implemented and reachable (Section 4).
2. All interactive-control states present.
3. Errors follow the Section 5 structure with real next-step buttons.
4. Keyboard path and focus visible end to end; semantics correct (Section 6).
5. Feedback per Section 7: every action acknowledged, success in the action's vocabulary.
6. Copy passes the voice rules (Section 8).
7. Only `@/components/ui` primitives and `globals.css` tokens used; no local one-off buttons, tags, tables, or hex values.
8. Works at ~360px wide; wide data scrolls in its own container; primary action reachable on mobile.
