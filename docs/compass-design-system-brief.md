# Compass: Design System Brief

**Version:** 1.0
**Companion documents:** compass-product-spec.md, compass-sitemap.md, compass-wireframe-descriptions.md
**Purpose:** The visual and interaction language for Compass: palette, typography, layout concept, signature element, component design language, accessibility floor, and voice. This brief is the source of truth every screen and every Claude Code build session derives from.

---

## 1. The Subject, Pinned

Before any visual decision, the grounding, because distinctive design comes from the subject's own world, not from a category template.

**Who uses this:** A woman, mid-40s to early-60s, managing her ageing mother's aged care. She usually arrives in crisis (a fall, a diagnosis, a carer at breaking point), time-poor, coordinating with siblings, and quietly afraid her mother is being taken advantage of. Sometimes the parent herself (75-plus) touches a narrow slice of the product.

**The single job of the interface:** Turn overwhelm into clarity, and make the family feel that someone rigorous is finally on their side.

**The world's real artefacts:** The confusing monthly provider statement. The shoebox of paperwork. The kitchen table where families sort it out. The group chat. A ledger of who was charged for what. These are the materials the design should be built from, not stock photography of smiling seniors, which is the category default and is faintly dishonest about how these families actually feel.

**The emotional thesis:** *Human warmth in the framing, rigorous precision in the substance.* Compass is the calm, competent person at the kitchen table who reads the statement properly. Warm enough to trust, exact enough to believe. Every visual decision below serves that one sentence.

---

## 2. Design Direction (and the risks deliberately avoided)

The instruction I set myself: do not land on the current AI-design defaults. In particular, "warm, calm, trusted" is one keystroke away from the most common default of all (cream background, high-contrast serif, terracotta accent near #D97757), and my own earlier shorthand of "trusted GP" was drifting straight toward it. The direction below keeps the warmth but earns it through specific, subject-grounded choices rather than defaulting into it.

Three things make this direction Compass's and not a template's:

1. **A deep teal-pine ink as the anchor, not navy and not cream.** Corporate navy is the reflexive "trust" colour in fintech; cream-as-hero is the reflexive "warm" move. Compass anchors on a deep pine-teal that reads calm and authoritative but carries more warmth than navy and more spine than cream.
2. **A ledger vocabulary for all financial data.** Money in Compass is set in a monospace ledger face with tabular figures, so statements, findings, and dollar amounts carry the texture of a receipt or an accountant's working. This is the product's actual value (rigorous checking of the provider's numbers) turned into a visual language. No default look does this, and it is unmistakably on-brief.
3. **The annotated statement as the hero, not a big-number stat.** The template answer for a product that "finds you money" is a giant number in the hero. Compass instead makes its hero the transformation of the confusing statement itself into a clearly marked-up, sourced, calm document. The subject's most characteristic artefact becomes the thing you remember.

---

## 3. Colour

Six core values plus a small functional set. Every value is named for what it does, and severity is never carried by colour alone (see accessibility, Section 8).

| Token | Hex | Role |
|---|---|---|
| Ink | `#17332F` | Deep pine-teal. Primary text, headers, primary buttons, the anchor of the whole system. |
| Paper | `#F3F4F1` | Warm-neutral off-white background. Cooler and cleaner than a cream, so it never reads as the terracotta-cream default. |
| Surface | `#FCFCFA` | Near-white card and panel surface, lifting content gently off the paper. |
| Found | `#2F8F63` | Considered forest-emerald. Money recovered, confirmed positive outcomes, "we checked and it's right." Semantically money-positive without neon. |
| Attention | `#C8842D` | Honey-amber. Findings worth a look, non-alarmist flags. Deliberately yellower and goldener than terracotta, so it stays distinct from the default clay accent. |
| Muted | `#5B6B66` | Teal-tinged slate grey. Secondary text, captions, metadata. |

Functional additions:

| Token | Hex | Role |
|---|---|---|
| Severe | `#B0472F` | Muted brick-clay. Reserved strictly for genuine high-severity findings and destructive confirmations. Rare by design, so it retains its weight. |
| Hairline | `#E2E4DF` | Borders, dividers, table rules. |
| Ink-70 | `rgba(23,51,47,0.7)` | Softened ink for body text where full ink would feel heavy in long passages. |

Rationale worth keeping: the accent pair is emerald (Found) and honey-amber (Attention), both chosen so the product's two most important emotional signals, "we recovered this for you" and "this is worth questioning," read instantly and are semantically obvious, while steering clear of the terracotta cliche. Severe is held back for the few moments that genuinely warrant alarm, because a product built on calm cannot cry wolf.

---

## 4. Typography

The type system carries the emotional thesis directly. Three roles, three voices, mapping onto warmth, clarity, and precision.

**Display, the human voice: Fraunces.**
A warm old-style serif with soft optical curves and a little character, used only for headlines and hero moments. It gives Compass a human, considered, kitchen-table warmth that a cold editorial Didone would not. Used with restraint (headlines and section titles, never body). If a lighter-weight alternative is wanted, Spectral or Newsreader are acceptable fallbacks with a similar warmth.

**Interface, the clear voice: IBM Plex Sans.**
Humanist warmth with engineered clarity, and genuinely excellent legibility for an audience that skews older. It handles all interface text and body copy. Chosen over the reflexive Inter precisely because it has a point of view (a faint engineered warmth) while staying maximally readable, and because it shares design DNA with the data face below, giving the whole system cohesion.

**Data, the precise voice: IBM Plex Mono.**
The ledger face. Every dollar amount, statement line item, and audit table uses it, with tabular figures so numbers align into columns like a proper ledger. This is the signature type decision and the one real aesthetic risk in the system: monospace can read cold or techy if mishandled, so it is contained strictly to financial data and always wrapped in the warm Fraunces-and-Plex-Sans shell. The risk is justified because the ledger texture is exactly the rigour the product sells, and it differentiates Compass hard from both soft-companion brands and cold-fintech dashboards.

**Why this pairing and not the usual one:** the system literally is the brand thesis. Warm human framing (Fraunces), clear trustworthy interface (Plex Sans), rigorous precise money (Plex Mono). A reader feels the difference between the reassuring headline and the exact ledger beneath it, and that felt difference is the whole promise of Compass.

**Type scale** (base deliberately large for the audience; rem against a 17px root):

| Step | Size | Face / weight | Use |
|---|---|---|---|
| Display | 40-52px | Fraunces, 400-500 | Hero headline |
| H1 | 30px | Fraunces, 500 | Page titles |
| H2 | 23px | Fraunces, 500 | Section titles |
| H3 | 19px | Plex Sans, 600 | Card titles, subsections |
| Body-L | 18px | Plex Sans, 400 | Primary reading text |
| Body | 17px | Plex Sans, 400 | Default interface text |
| Caption | 15px | Plex Sans, 400 | Metadata, helper text (Muted colour) |
| Data | 17px | Plex Mono, 400-500 | Dollar amounts, statement lines, tables |

Nothing sits below 15px anywhere in the product.

---

## 5. Layout Concept

**Canvas, not dashboard.** The paper background with generous whitespace is a deliberate antidote to overwhelm. Compass should feel like a clean kitchen table with one thing on it, not a cockpit. Density is the enemy here; the wireframes' discipline of one clear primary action per screen is enforced visually through space and a single point of emphasis.

**Reading rhythm, left-anchored.** Content aligns to a comfortable reading measure rather than stretching full-width, so long explanations (of which this product has many) stay legible and calm.

**Cards as calm containers.** Surface-coloured cards on the paper canvas, soft corner radius (around 10-12px, friendly not sharp, and nowhere near the zero-radius broadsheet default), a single hairline or the gentlest shadow for lift. Cards group, they do not cage.

**The ledger motif as recurring texture.** Wherever money appears, the mono-figure ledger treatment recurs, tying the whole product together and quietly reinforcing rigour every time a number is shown.

Hero layout concept (landing), as an ASCII sketch of the thesis in place:

```
+----------------------------------------------------------+
|  compass                       How it works  Pricing  Log in |
+----------------------------------------------------------+
|                                                          |
|   See what's really in the statement.        [ STATEMENT ] |
|   (Fraunces display, warm, calm)             [  Domestic  ]|
|                                              [  2h  $XX.XX ]| <- ledger mono
|   Compass reads your mother's home care      [  Nursing    ]|
|   statement the way a rigorous accountant    [> flagged    ]| <- amber margin note
|   would, and shows you what to question.     [  Mgmt fee   ]|
|                                              [> above avg  ]| <- amber margin note
|   [ Check your first statement free ]        [  Found $180 ]| <- emerald
|   [ Try the free price checker ]                            |
|                                                          |
|   Australian-hosted · Never sold · Never shared with providers |
+----------------------------------------------------------+
```

The hero is the annotated statement itself, mid-transformation, not a stock photo and not a giant number. The most characteristic artefact in the user's world, made clear.

---

## 6. The Signature Element: The Annotated Statement

Every design should have one thing it is remembered by. For Compass it is the moment a confusing provider statement becomes a calmly marked-up, sourced document: the family finally has someone who checked the working.

**How it behaves:** the original statement sits as the spine. Compass's findings appear as margin annotations beside the exact lines they refer to, honey-amber for "worth questioning," emerald for "checked and confirmed," each carrying a one-line plain-English note and a tap-through to its source. Dollar figures are in ledger mono. The effect is a proof-read document, an accountant's calm red pen rendered as a trustworthy interface rather than an aggressive one.

**Where it lives:** it is the landing hero (Section 5), the payoff of the first-audit onboarding moment (wireframe 2.5), and the heart of the Statement Detail screen (wireframe 4.1.3). Reusing it across acquisition and product means the thing that sells Compass is the same thing that is Compass.

**The one orchestrated motion moment:** on the first-audit reveal, the annotations resolve into the margin in a brief, calm sequence rather than appearing all at once, so the user watches the checking happen. This is the single place motion is allowed to be expressive; everywhere else it stays quiet. Reduced-motion preference removes the sequence and shows the resolved state directly.

---

## 7. Component Design Language

Design treatment for the shared components identified in the wireframes, so each looks and behaves identically everywhere it appears.

**Primary button.** Ink fill, paper-coloured label, generous padding, soft radius. One primary button per screen, matching the single-primary-action discipline. Label states the exact outcome ("Check this statement," never "Submit").

**Secondary button.** Ink outline on transparent, ink label. For the lower-priority action beside a primary.

**Cards.** Surface fill on paper, 10-12px radius, hairline border or softest shadow. Title in Plex Sans 600, body in Plex Sans 400. Calm containers, never dense.

**Forms and inputs.** Large tap-friendly fields (see Section 8), clear always-visible labels above inputs (never placeholder-only, which fails older users and accessibility both), helper text in Muted, inline validation that states what to fix in plain language.

**Data tables (the ledger).** Plex Mono figures, right-aligned amounts, tabular alignment into true columns, hairline row rules, generous row height. This is where the ledger motif is most literal and most important; audit tables should feel like a clean, trustworthy statement.

**Severity and status tags.** A shared visual object used across Findings, the Refund Tracker, and the Alerts Centre. Each tag pairs a colour, an icon, and a text label, never colour alone. Attention is honey-amber, Severe is brick-clay, Found and resolved-positive are emerald, neutral statuses are Muted. Because the same tag means the same thing everywhere, users learn it once.

**The document editor (shared by wireframes 4.2.3 and 5.2.1).** A calm split of editable draft and source annotations. The generated letter reads as considered and human, never robotic, with sources shown as quiet margin references. Build once, reuse across the Auditor and Advocate.

**The confirmation card (wireframe 4.3.1, the parent surface).** The largest, simplest component in the product. One visit per card, three oversized buttons (confirm, deny, unsure), maximum type size, no surrounding chrome. This component sets the accessibility ceiling the rest of the product should aspire toward.

**Empty states.** Never apologetic (this is a firm rule, tied to Section 9). An empty findings report is reassurance and forward motion, not an absence: "Nothing flagged this month. We'll keep checking every statement." Emerald, calm, done.

**Alerts (Sentinel).** Non-alarmist by default. Even a real finding is presented as calm and actionable, honey-amber rather than red, because a product whose entire value is trust cannot feel like it is panicking. Severe treatment is reserved for the genuinely severe.

---

## 8. Accessibility Floor

Built in, not announced, and unusually important because a meaningful share of users are 75-plus and many more are stressed and skimming.

- **Base type 17px, primary reading text 18px.** Nothing below 15px anywhere.
- **Contrast:** Ink on Paper clears WCAG AAA comfortably. All text-on-background pairings meet AA minimum, AAA for body wherever achievable. Colour is never the sole carrier of meaning; severity and status always pair colour with icon and label.
- **Tap targets:** 44px minimum everywhere, and substantially larger on the parent confirmation cards, where the target is effectively the whole card.
- **Focus:** visible keyboard focus on every interactive element, in a teal or emerald ring that meets contrast against both paper and surface.
- **Motion:** reduced-motion preference respected globally; the one orchestrated annotation-reveal degrades to its resolved state.
- **Forms:** labels always visible above fields, errors stated in plain language next to the field they concern.
- **Responsive:** fully usable down to small mobile, since the coordinating daughter is often dealing with this on her phone between other obligations.

---

## 9. Voice and Microcopy

Words are design material here, not decoration, and Compass's voice is a core part of the trust it sells. Principles, with Compass-specific application:

- **Plain, human, exact.** Name things by what the person controls and recognises, never by how the system works. "Check this statement," not "Run audit process."
- **Active voice, consistent action names.** The button that says "Check this statement" leads to a result that says "Statement checked." An action keeps its name through the whole flow, so people learn the product's vocabulary once.
- **Errors do not apologise and are never vague.** They state what happened and what to do next, in the interface's voice. "We couldn't read this statement clearly. Try a sharper photo, or enter it by hand." Not "Oops, something went wrong."
- **Empty screens invite action.** Every empty state is a next step or a reassurance, never a dead end. This is the same rule as the empty-state component treatment in Section 7.
- **Calm, never alarmist, even when delivering hard news.** A finding is framed as something worth asking about, with the wording and the honey-amber treatment both keeping the register level. Compass informs and equips; it does not accuse or panic.
- **One job per element.** A label labels, an example demonstrates, a helper line helps. Nothing does double duty, so nothing is ambiguous.

The through-line: the copy should sound like the calm, competent person at the kitchen table, the same voice the whole visual system is built to embody.

---

## 10. Critique Pass (checking the plan against the defaults)

Per good design discipline, the plan reviewed against the "would I produce this for any similar brief" test before it becomes the source of truth.

- **Did it land on the cream-serif-terracotta default?** It flirted, via the warm serif and a warm accent. It moved off decisively by anchoring on deep pine-teal ink rather than cream, making the accents semantic emerald and honey-amber rather than terracotta, and adding the mono-ledger signature that no default carries. The warm serif is kept but justified and restrained to headlines.
- **Did it default to a big-number stat hero?** No. That template answer was explicitly rejected in favour of the annotated-statement thesis hero, which is grounded in the subject's real artefact.
- **Did it use decorative 01/02/03 numbering?** Only where content is genuinely sequential (onboarding steps, the upload-check-act process), which is legitimate because the order there carries real information.
- **Is the one aesthetic risk justified?** The pervasive mono-ledger treatment is the risk. It is justified because it encodes the product's actual value (rigorous checking of the provider's numbers) and differentiates hard, and it is contained to financial data inside a warm shell so it never turns the product cold.

Conclusion: the direction is defensibly Compass's own rather than a template's, and it is coherent, every choice traces back to the one thesis of warm framing and precise substance.

---

## 11. Handoff Notes for Build

- Fonts: Fraunces, IBM Plex Sans, IBM Plex Mono are all freely available (Google Fonts / open licence), so no licensing blocker for the build.
- Establish these tokens (colour, type scale, radius, spacing) as the very first commit of any frontend work, before screens are built, so every screen inherits them rather than reinventing them. This is the "settle the language before scaling the surface" discipline that keeps a 70-page product coherent.
- The shared components in Section 7 should be built once as a small component library and reused across all five engines, not rebuilt per engine.
- Recommended next artefact: a single visual style tile (one built HTML page showing the palette, type scale, key components, and the annotated-statement signature in the flesh), so these decisions can be seen and felt before the full build begins. Best reviewed on a larger screen than a phone.
