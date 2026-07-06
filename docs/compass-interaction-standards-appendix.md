# Compass: Interaction Standards Appendix

**Version:** 1.0
**Status:** Lean cross-cutting UX reference. Sits alongside, not on top of, the design system brief (visual language), the wireframe descriptions (per-screen layout), and the flows (screen-to-screen journeys). This document covers only what those three do not: the reusable interaction, state, accessibility, and microcopy standards that every screen shares.
**Companion documents:** compass-design-system-brief.md, compass-wireframe-descriptions.md, compass-user-journey-flows.md
**How to use in build:** hand this to Session 1 so its `conventions.md` encodes these standards once, then every later screen inherits them rather than re-deciding. Where a rule here conflicts with a per-screen wireframe, the wireframe wins for that screen; this document sets the default.

**Audience reminder that governs everything below:** the primary user is stressed, time-poor, and skimming, and a meaningful minority are 75-plus. When a standard trades cleverness for clarity, clarity wins. When it trades density for calm, calm wins.

---

## 1. Component States (the universal set)

Every interactive component must define all of its applicable states before it is considered done. The recurring failure in a build is shipping the happy path and discovering the empty, loading, and error states live only in production. Specify them up front.

**The five states every data surface has:**

1. **Empty** — no data yet. Never apologetic (this is a firm rule from the design brief). Frames the absence as reassurance or a next step. "Nothing flagged this month. We'll keep checking every statement." Not "No findings found."
2. **Loading** — data or result in transit. Use a calm skeleton or a quiet progress indicator, never a jarring spinner-on-blank. For the one orchestrated moment (the first-audit reveal), loading copy is reassuring and specific: "Reading your statement," not "Loading."
3. **Populated** — the normal state, designed in the wireframes.
4. **Error** — something failed. See Section 3 for the full standard. Never a dead end; always a stated next action.
5. **Partial / degraded** — some data present, some missing or low-confidence. Especially important for the statement extraction: show what was read, flag what wasn't, never silently guess.

**Interactive-control states (buttons, inputs, links):** default, hover, focus (see Section 4), active/pressed, disabled, and loading (for actions that take time, e.g. "Checking your statement..." on the submit button, with the control disabled during the operation to prevent double-submit).

**Disabled controls must explain themselves.** A greyed-out button with no reason is a dead end for a stressed user. Either show why inline ("Confirm the flagged lines first") or avoid disabling and instead validate on click with a clear message. Prefer the latter for primary actions.

---

## 2. Forms and Input

Forms are where this audience is most likely to stall, so the standard is deliberately conservative.

- **Labels always visible, above the field.** Never placeholder-only labels; they vanish on focus and fail both older users and screen readers. Placeholder text, if used, is a supplementary example ("e.g. 2 hours"), never the label.
- **One column, one thing per row.** No side-by-side fields except genuinely paired data (city/postcode). Vertical, scannable, predictable.
- **Validate on blur and on submit, not on every keystroke.** Real-time character-by-character validation reads as nagging. Validate a field when the user leaves it, and again on submit, and state what to fix in plain language next to the field: "Enter the rate as a dollar amount, e.g. 62.50."
- **Never lose input.** Long forms (manual statement entry especially) auto-save as the user works. A stressed user interrupted mid-form who loses their work will not return.
- **Required vs optional stated explicitly.** Mark optional fields as "(optional)" rather than marking required ones with an asterisk the user has to decode.
- **Input types matched to data.** Numeric keypad for amounts on mobile, date pickers for dates, sensible autocomplete on name and email. Small touches that reduce friction for a phone user between other obligations.
- **Submit is one clear primary button.** Per the single-primary-action discipline. Its label states the outcome ("Check this statement"), and it enters its loading state on tap.

---

## 3. Errors and Recovery

The error standard follows directly from the voice principles in the design brief: errors do not apologise, are never vague, and always state the next step.

**Structure of every error message:** what happened, in plain language, then what to do about it. Never "Oops, something went wrong." Instead: "We couldn't read this statement clearly. Try a sharper photo, or enter the details by hand," with the two paths offered as actual buttons.

**Error taxonomy and default handling:**

- **User-correctable** (bad input, wrong file type): state the fix, keep them in place, preserve their other input.
- **System/transient** (network, timeout): offer retry as the primary action; reassure that nothing was lost.
- **Extraction low-confidence** (the parser is unsure): not framed as an error at all, but as a review step. "We read most of this. Please check the highlighted lines." This is a partial state, not a failure.
- **Permission/auth** (session expired, wrong role): explain plainly and route to the fix (re-authenticate, or "This is managed by the account owner").
- **Genuinely unexpected** (unhandled): a calm, human fallback that still offers a route forward (retry, contact, or return to dashboard), never a stack trace or a bare error code.

**A hard rule for this product specifically:** an error in the audit or advice path must never leave a family with a wrong or half-formed impression about their parent's money. When in doubt, the system says less and points to verification, rather than guessing. Silence is safer than a confident error.

---

## 4. Accessibility Conformance Checklist

The design brief sets the floor; this is the operational checklist to build and test against. Target: WCAG 2.2 AA as the minimum, AAA for text contrast where achievable. This matters more here than in most products because of the audience.

**Perceivable**
- Text contrast meets AA (4.5:1 body, 3:1 large text); the pine-teal-on-paper body pairing clears AAA and should be kept there.
- No information carried by colour alone. Every severity and status signal pairs colour with an icon and a text label (already a design-system rule; enforce it in every component).
- Text resizes to 200% without loss of content or function; nothing breaks or truncates.
- Base type 17px, primary reading text 18px; nothing below 15px.

**Operable**
- Every interactive element reachable and operable by keyboard, in a logical order.
- Visible focus indicator on every focusable element (a teal or emerald ring meeting contrast against both paper and surface).
- Tap targets at least 44 by 44px; substantially larger on the parent confirmation cards, where the whole card is the target.
- No time limits on reading or deciding; if any session timeout exists for security, it warns and allows extension.
- Motion respects `prefers-reduced-motion`; the one orchestrated reveal degrades to its resolved state.

**Understandable**
- Labels and instructions in plain language, present before the input they describe.
- Errors identified in text, next to the field, with a suggested fix.
- Consistent navigation and consistent component behaviour across the product; a control learned once behaves the same everywhere.

**Robust**
- Semantic HTML and correct ARIA roles so assistive technology can parse every component, especially custom ones (the statement review split view, the confirmation cards, the severity tags).
- Form fields have programmatically associated labels.
- Status changes (a finding appearing, an audit completing) are announced to screen readers, not just shown visually.

**A note on the parent surface:** the confirmation queue is the accessibility ceiling of the product. It should pass every check above with the largest margins, since its users are the oldest and least confident. Treat it as the reference implementation other screens aspire to.

---

## 5. Responsive Behaviour

The coordinating daughter uses both a laptop (reviewing statements, the heavier tasks) and a phone (quick checks, confirmations, between other obligations). Design for both as first-class, not desktop-with-a-mobile-afterthought.

- **Breakpoints:** design for a small-mobile baseline (~360px), a tablet midpoint, and a desktop reading width. Content reflows to a single column on mobile; nothing requires horizontal scrolling except genuinely wide data (a statement table), which scrolls within its own container, not the page.
- **The split views collapse gracefully.** The statement review (original document beside extracted data) and the document editor (draft beside sources) are side-by-side on desktop and stack vertically on mobile, with a clear way to move between the two panes.
- **Primary action always reachable.** On mobile, the single primary action stays visible (a sticky footer button where appropriate) so a one-handed phone user never hunts for it.
- **Touch-first on mobile, pointer-first on desktop.** Larger targets and simpler interactions on touch; hover affordances only ever enhance, never gate, since touch has no hover.
- **The parent surface is mobile-first by default**, since a parent confirming visits is most likely on a phone or tablet, at the largest comfortable sizing.

---

## 6. Feedback and Confirmation Patterns

Consistent feedback is what makes a product feel trustworthy rather than uncertain. Standardise these so they mean the same thing everywhere.

- **Immediate acknowledgement for every action.** A tap that appears to do nothing reads as broken. Every action produces visible feedback within a moment: a state change, a loading indicator, or a confirmation.
- **Toasts for lightweight, reversible confirmations** ("Statement uploaded," "Answer saved"), brief and non-blocking, auto-dismissing, never carrying critical information the user must act on.
- **Inline confirmation for state changes** the user needs to see persist (a finding's status advancing on its stepper), shown in place rather than as a transient toast.
- **Explicit confirm step for consequential or destructive actions**, and only those. Cancelling a subscription, deleting an account, and deleting data get a clear "are you sure" that names what will be lost. Routine actions do not; over-confirming trains people to click through blindly.
- **Success is stated in the same vocabulary as the action.** "Check this statement" leads to "Statement checked," not "Success" or "Done." The verb carries through the whole flow.
- **Non-alarmist by default, even for findings.** A finding is delivered calmly, in honey-amber, framed as worth questioning. The severe (brick-clay) treatment is reserved for the genuinely severe, so it retains its weight when it appears.

---

## 7. Microcopy and Voice Standards

Extending the design brief's voice section into concrete, reusable rules. The voice is the calm, competent person at the kitchen table: warm, plain, exact.

- **Name things by what the person recognises and controls**, never by system internals. "Your monthly statement," not "the ingested document." "Check," not "run audit."
- **Active voice, second person.** "You can query this charge," not "This charge may be queried."
- **Consistent action vocabulary.** A verb keeps its meaning across the whole product. "Check," "confirm," "flag," "generate," "query" each mean one thing; do not swap in synonyms that make the user wonder if something different is happening.
- **Numbers are exact and plain.** Dollar amounts in the ledger style, no rounding in findings, no false precision in reassurance. "We found $180 worth of charges to question," not "We found significant discrepancies."
- **Sourced and hedged where the stakes are high.** Advice about a parent's funding shows its source and, where appropriate, a "verify with My Aged Care" prompt. The voice is confident about what it knows and honest about what it does not; it never manufactures certainty.
- **Questions, never accusations.** Findings and anomalies are always phrased as something worth raising with the provider, never as a claim of fraud. This is a legal and a trust standard at once.
- **No dark patterns, ever.** No fake urgency, no guilt-tripping copy, no confirm-shaming ("No thanks, I don't want to protect my mother"). The independence-and-trust brand is incompatible with manipulation, and this audience detects and punishes it. Retention is earned by value, not coerced by copy.
- **Empty states invite; error states guide; helper text helps.** One job per piece of text. Nothing does double duty, so nothing is ambiguous.

---

## 8. Performance and Perceived Speed

Not a full performance spec, but the interaction-level standards that shape how fast the product feels to a stressed user.

- **Acknowledge instantly, complete when ready.** Even a slow operation (statement extraction) should acknowledge the tap immediately and show honest progress, so the wait feels handled rather than frozen.
- **Optimistic feedback where safe.** For low-risk actions (saving an answer, confirming a visit), reflect the change immediately and reconcile in the background, rolling back visibly only if it fails.
- **Never block the whole screen on a slow operation** the user does not have to wait for. Let them keep moving while an audit runs, and notify them when it completes.
- **Set expectations for genuinely long operations.** If the first audit takes real time, say so in human terms ("This usually takes under a minute"), rather than leaving the user guessing whether it stalled.

---

## 9. Build Handoff Notes

- Encode Sections 1, 3, 4, and 6 into `conventions.md` during Session 1, since they are the standards every subsequent screen inherits. Sections 2, 5, 7 are applied per screen but should be referenced from conventions so they stay consistent.
- The shared components named in the wireframes (severity/status tag, document editor, confirmation card, empty-state) should each implement their full state set from Section 1 the first time they are built, not retrofitted.
- The accessibility checklist in Section 4 is a test gate for Session 17 (hardening), not an aspiration; run it against the parent confirmation surface first as the reference implementation.
- Where this appendix and a per-screen wireframe disagree, the wireframe governs that screen and this appendix governs everything unspecified.
