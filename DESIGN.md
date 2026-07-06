# DESIGN.md — Compass

Condensed from docs/compass-design-system-brief.md, which remains the source of truth. Tokens live in `src/app/globals.css` (@theme); components in `src/components/ui/`. Usage rules: conventions.md.

## Colour

| Token | Hex | Role |
|---|---|---|
| Ink | `#17332F` | Deep pine-teal. Primary text, headers, primary buttons, the anchor. |
| Ink-70 | `rgba(23,51,47,0.7)` | Softened ink for long body passages. |
| Paper | `#F3F4F1` | Warm-neutral background canvas. |
| Surface | `#FCFCFA` | Card and panel surface. |
| Found | `#2F8F63` | Forest-emerald. Money recovered, confirmed positive. |
| Attention | `#C8842D` | Honey-amber. Worth a look, non-alarmist. |
| Muted | `#5B6B66` | Teal-tinged slate. Secondary text, metadata. |
| Severe | `#B0472F` | Brick-clay. Genuine high severity only; rare by design. |
| Hairline | `#E2E4DF` | Borders, dividers, table rules. |

Colour strategy: Restrained. Accents are strictly semantic (emerald = confirmed/recovered, amber = worth questioning). Severity never carried by colour alone.

## Typography

Three voices (17px root; nothing below 15px):

- **Fraunces** (`font-display`): headlines and section titles only. The warm, human voice.
- **IBM Plex Sans** (`font-sans`): all interface and body text. The clear voice.
- **IBM Plex Mono** (`font-mono`): every dollar amount and ledger line, tabular figures. The precise voice.

Scale: display 40-52px / h1 30px / h2 23px / h3 19px / body-l 18px / body 17px / caption 15px / data 17px mono. Utilities: `text-display` ... `text-data`.

## Shape and Elevation

- Radius: 10px fields (`--radius-field`), 12px cards (`--radius-card`). Friendly, not sharp.
- Elevation: hairline border or the gentlest shadow (`--shadow-lift`). Cards group, never cage; no nested cards.
- Layout: canvas, not dashboard. Left-anchored reading measure, generous whitespace, one primary action per screen.

## Signature Element

The annotated statement: the original statement as the spine, findings as margin annotations (amber = worth questioning, emerald = checked and confirmed), figures in ledger mono. The one expressive motion moment is the first-audit annotation reveal; it degrades to its resolved state under reduced motion.

## Components

Shared library in `src/components/ui/` (Button, Card, Input, LedgerTable, Tag, EmptyState, ErrorState, Skeleton, Toast). Every data surface implements empty / loading / populated / error / partial. Empty states never apologise. Errors state what happened, then the next step, as real buttons. Focus is a global emerald ring. See conventions.md for the binding usage rules.
