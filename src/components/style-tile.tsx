"use client";

import { useState } from "react";
import {
  Button,
  Card,
  CardBody,
  CardTitle,
  EmptyState,
  ErrorState,
  Input,
  LedgerTable,
  Tag,
  ToastProvider,
  useToast,
  type LedgerColumn,
  type LedgerTableState,
} from "@/components/ui";

/*
 * The visual style tile recommended by the design brief (Section 11): the
 * palette, type scale, and every shared component in every state, on one
 * page, so the language can be seen and felt before screens are built.
 * This page is a development reference, not a product screen.
 */

const swatches = [
  { name: "Ink", hex: "#17332F", className: "bg-ink", role: "Text, headers, primary buttons" },
  { name: "Paper", hex: "#F3F4F1", className: "bg-paper", role: "Background canvas" },
  { name: "Surface", hex: "#FCFCFA", className: "bg-surface", role: "Cards and panels" },
  { name: "Found", hex: "#2F8F63", className: "bg-found", role: "Money recovered, confirmed" },
  { name: "Attention", hex: "#C8842D", className: "bg-attention", role: "Worth a look, non-alarmist" },
  { name: "Muted", hex: "#5B6B66", className: "bg-muted", role: "Secondary text, metadata" },
  { name: "Severe", hex: "#B0472F", className: "bg-severe", role: "Genuinely severe only" },
  { name: "Hairline", hex: "#E2E4DF", className: "bg-hairline", role: "Borders, rules" },
];

type StatementLine = {
  id: string;
  service: string;
  detail: string;
  amount: string;
  note?: { severity: "found" | "attention"; label: string };
  lowConfidence?: boolean;
};

const statementLines: StatementLine[] = [
  { id: "1", service: "Domestic assistance", detail: "2 hours, 4 Mar", amount: "$134.00" },
  {
    id: "2",
    service: "Nursing visit",
    detail: "45 min, 11 Mar",
    amount: "$98.50",
    note: { severity: "attention", label: "Worth questioning" },
  },
  {
    id: "3",
    service: "Care management fee",
    detail: "Monthly",
    amount: "$412.00",
    note: { severity: "attention", label: "Above average" },
  },
  {
    id: "4",
    service: "Transport, GP appointment",
    detail: "9 Mar",
    amount: "$45.00",
    note: { severity: "found", label: "Checked, correct" },
  },
];

const partialLines: StatementLine[] = statementLines.map((line) =>
  line.id === "3" ? { ...line, lowConfidence: true, note: undefined } : line,
);

const columns: LedgerColumn<StatementLine>[] = [
  {
    key: "service",
    header: "Service",
    render: (row) => (
      <div>
        <span className="text-ink">{row.service}</span>
        <span className="block text-caption text-muted">{row.detail}</span>
      </div>
    ),
  },
  {
    key: "note",
    header: "Compass note",
    render: (row) =>
      row.lowConfidence ? (
        <Tag severity="attention">Check this line</Tag>
      ) : row.note ? (
        <Tag severity={row.note.severity}>{row.note.label}</Tag>
      ) : (
        <span className="text-caption text-muted">Checked, correct</span>
      ),
  },
  {
    key: "amount",
    header: "Amount",
    align: "right",
    mono: true,
    render: (row) => row.amount,
  },
];

const tableStates: LedgerTableState[] = [
  "populated",
  "empty",
  "loading",
  "error",
  "partial",
];

function SectionHeading({ title, note }: { title: string; note?: string }) {
  return (
    <div className="mb-5 border-b border-hairline pb-3">
      <h2 className="font-display text-h2 font-medium text-ink">{title}</h2>
      {note && <p className="mt-1 text-caption text-muted">{note}</p>}
    </div>
  );
}

function ButtonsDemo() {
  const toast = useToast();
  const [checking, setChecking] = useState(false);

  const runCheck = () => {
    setChecking(true);
    setTimeout(() => {
      setChecking(false);
      toast("Statement checked");
    }, 1800);
  };

  return (
    <div className="flex flex-wrap items-center gap-4">
      <Button
        loading={checking}
        loadingLabel="Checking your statement..."
        onClick={runCheck}
      >
        Check this statement
      </Button>
      <Button variant="secondary">See how it works</Button>
      <Button disabled>Check this statement</Button>
      <Button variant="secondary" disabled>
        See how it works
      </Button>
      <Button size="lg">Confirm this visit happened</Button>
    </div>
  );
}

function TableDemo() {
  const [tableState, setTableState] = useState<LedgerTableState>("populated");

  return (
    <div className="flex flex-col gap-4">
      <div
        role="group"
        aria-label="Table state"
        className="flex flex-wrap gap-2"
      >
        {tableStates.map((state) => (
          <button
            key={state}
            type="button"
            aria-pressed={tableState === state}
            onClick={() => setTableState(state)}
            className={
              tableState === state
                ? "min-h-11 cursor-pointer rounded-full bg-ink px-4 text-caption font-medium text-paper"
                : "min-h-11 cursor-pointer rounded-full border border-hairline bg-surface px-4 text-caption font-medium text-muted hover:border-muted/50"
            }
          >
            {state}
          </button>
        ))}
      </div>
      <LedgerTable
        caption="March statement line items"
        columns={columns}
        rows={tableState === "partial" ? partialLines : statementLines}
        state={tableState}
        empty={{
          tag: { severity: "found", label: "All clear" },
          title: "Nothing flagged this month.",
          body: "We'll keep checking every statement as it arrives.",
        }}
        error={{
          title: "We couldn't load this statement.",
          body: "Nothing was lost. Try again in a moment.",
          actions: (
            <>
              <Button>Try again</Button>
              <Button variant="secondary">Back to dashboard</Button>
            </>
          ),
        }}
      />
    </div>
  );
}

function TileContent() {
  return (
    <main className="mx-auto max-w-3xl px-5 py-12 sm:px-8">
      <header className="mb-12">
        <p className="text-caption font-medium tracking-wide text-muted uppercase">
          Compass design system
        </p>
        <h1 className="mt-2 font-display text-display font-medium text-ink">
          Warm in the framing, exact in the substance.
        </h1>
        <p className="mt-4 max-w-xl text-body-l text-ink-70">
          The visual language every Compass screen inherits: pine-teal ink on
          warm paper, emerald and honey-amber as the two semantic signals, and
          a mono ledger voice for every dollar amount. Usage rules live in{" "}
          <span className="font-mono text-data">conventions.md</span>.
        </p>
      </header>

      <div className="flex flex-col gap-14">
        <section aria-labelledby="palette">
          <SectionHeading
            title="Colour"
            note="Severity is never carried by colour alone; every signal pairs colour with an icon and a label."
          />
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {swatches.map((swatch) => (
              <li key={swatch.name}>
                <div
                  className={`h-16 rounded-(--radius-field) border border-hairline ${swatch.className}`}
                />
                <p className="mt-2 text-body font-medium text-ink">
                  {swatch.name}
                </p>
                <p className="font-mono text-caption text-muted">{swatch.hex}</p>
                <p className="text-caption text-muted">{swatch.role}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="type">
          <SectionHeading
            title="Type"
            note="Three voices: Fraunces for headlines, IBM Plex Sans for interface, IBM Plex Mono for money. 17px base, nothing below 15px."
          />
          <div className="flex flex-col gap-4">
            <p className="font-display text-display font-medium">
              See what&apos;s really in the statement.
            </p>
            <p className="font-display text-h1 font-medium">
              H1: Your March findings
            </p>
            <p className="font-display text-h2 font-medium">
              H2: Charges worth questioning
            </p>
            <p className="text-h3 font-semibold">H3: Care management fee</p>
            <p className="text-body-l text-ink-70">
              Body-L: Compass reads your mother&apos;s home care statement the
              way a rigorous accountant would, and shows you exactly what to
              question.
            </p>
            <p className="text-body">
              Body: Default interface text at 17px for comfortable reading.
            </p>
            <p className="text-caption text-muted">
              Caption: metadata and helper text, never smaller than 15px.
            </p>
            <p className="font-mono text-data">
              Data: Care management fee&nbsp;&nbsp;$412.00
            </p>
          </div>
        </section>

        <section aria-labelledby="buttons">
          <SectionHeading
            title="Buttons"
            note="One primary per screen. Labels state the outcome. Loading disables the control and keeps the action's vocabulary."
          />
          <ButtonsDemo />
        </section>

        <section aria-labelledby="inputs">
          <SectionHeading
            title="Forms"
            note="Labels always visible above the field. Optional marked explicitly. Errors state the fix in plain language, next to the field."
          />
          <div className="flex max-w-md flex-col gap-6">
            <Input
              label="Hourly rate charged"
              helper="As it appears on the statement."
              placeholder="e.g. 62.50"
              inputMode="decimal"
            />
            <Input
              label="Provider reference"
              optional
              placeholder="e.g. INV-20260304"
            />
            <Input
              label="Hourly rate charged"
              defaultValue="sixty two"
              error="Enter the rate as a dollar amount, e.g. 62.50."
            />
            <Input label="Care recipient" defaultValue="Margaret Wilson" disabled />
          </div>
        </section>

        <section aria-labelledby="tags">
          <SectionHeading
            title="Severity and status tags"
            note="The same tag means the same thing everywhere. Severe is rare by design, so it keeps its weight."
          />
          <div className="flex flex-wrap gap-3">
            <Tag severity="found">Found $180.00</Tag>
            <Tag severity="attention">Worth questioning</Tag>
            <Tag severity="severe">Duplicate charge</Tag>
            <Tag severity="neutral">Awaiting provider reply</Tag>
          </div>
        </section>

        <section aria-labelledby="ledger">
          <SectionHeading
            title="The ledger"
            note="Every data surface defines all five states: empty, loading, populated, error, partial. Switch below."
          />
          <TableDemo />
        </section>

        <section aria-labelledby="cards">
          <SectionHeading title="Cards" note="Calm containers on the paper canvas. They group, they do not cage." />
          <div className="grid gap-4 sm:grid-cols-2">
            <Card>
              <CardTitle>March statement</CardTitle>
              <CardBody>
                Checked on 2 April. Two charges worth questioning, one
                confirmed correct.
              </CardBody>
              <p className="mt-4 font-mono text-data text-ink">
                Total charged&nbsp;&nbsp;$689.50
              </p>
            </Card>
            <Card>
              <CardTitle>Recovered so far</CardTitle>
              <CardBody>
                Credits the provider has applied after Compass queries.
              </CardBody>
              <p className="mt-4 flex items-center gap-3">
                <span className="font-mono text-data font-medium text-found">
                  $180.00
                </span>
                <Tag severity="found">Refunded</Tag>
              </p>
            </Card>
          </div>
        </section>

        <section aria-labelledby="empty-error">
          <SectionHeading
            title="Empty and error"
            note="Empty states reassure or invite, never apologise. Errors state what happened, then the next step, as real buttons."
          />
          <div className="flex flex-col gap-4">
            <EmptyState
              title="Add your first statement to get started."
              body="A photo or PDF is enough. Checking your first statement takes under a minute."
              action={<Button>Check your first statement</Button>}
            />
            <ErrorState
              title="We couldn't read this statement clearly."
              body="Nothing was lost. Try a sharper photo, or enter the details by hand."
              actions={
                <>
                  <Button>Upload a new photo</Button>
                  <Button variant="secondary">Enter it by hand</Button>
                </>
              }
            />
          </div>
        </section>
      </div>

      <footer className="mt-16 border-t border-hairline pt-6 text-caption text-muted">
        Tokens and usage rules: conventions.md. Design source of truth:
        docs/compass-design-system-brief.md and
        docs/compass-interaction-standards-appendix.md.
      </footer>
    </main>
  );
}

export function StyleTile() {
  return (
    <ToastProvider>
      <TileContent />
    </ToastProvider>
  );
}
