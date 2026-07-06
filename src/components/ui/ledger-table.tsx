import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { EmptyState } from "./empty-state";
import { ErrorState } from "./error-state";
import { Skeleton } from "./skeleton";
import { Tag, type TagSeverity } from "./tag";

export type LedgerColumn<T> = {
  key: string;
  header: string;
  /** Amounts are right-aligned into true columns (design brief Section 7). */
  align?: "left" | "right";
  /** Ledger treatment: Plex Mono with tabular figures. Use for every dollar amount. */
  mono?: boolean;
  render: (row: T) => ReactNode;
};

export type LedgerRowBase = {
  id: string;
  /**
   * Partial/degraded data (appendix Section 1): the extraction read this
   * line with low confidence. Shown as a review step, never silently guessed.
   */
  lowConfidence?: boolean;
};

export type LedgerTableState =
  | "empty"
  | "loading"
  | "populated"
  | "error"
  | "partial";

type LedgerTableProps<T extends LedgerRowBase> = {
  /** Accessible name for the table, e.g. "March statement line items". */
  caption: string;
  columns: LedgerColumn<T>[];
  rows: T[];
  /**
   * The five states every data surface has (appendix Section 1). Omit to
   * derive it: no rows means empty, any low-confidence row means partial,
   * otherwise populated. Pass explicitly for loading and error.
   */
  state?: LedgerTableState;
  /** Empty is reassurance or a next step, never an apology. */
  empty?: {
    title: string;
    body?: string;
    action?: ReactNode;
    tag?: { severity: TagSeverity; label: string };
  };
  /** Error: what happened, then what to do, with the paths as real buttons. */
  error?: { title: string; body?: string; actions?: ReactNode };
  /**
   * Shown above the table in the partial state. Framed as a review step:
   * "We read most of this. Please check the highlighted lines."
   */
  partialNotice?: string;
  /** Skeleton rows shown while loading. */
  loadingRowCount?: number;
  className?: string;
};

function deriveState<T extends LedgerRowBase>(
  rows: T[],
  explicit?: LedgerTableState,
): LedgerTableState {
  if (explicit) return explicit;
  if (rows.length === 0) return "empty";
  if (rows.some((row) => row.lowConfidence)) return "partial";
  return "populated";
}

/**
 * The ledger: Compass's shared data table. Plex Mono figures, right-aligned
 * amounts, hairline row rules, generous row height, so audit tables feel
 * like a clean, trustworthy statement. Wide data scrolls within this
 * container, never the page.
 */
export function LedgerTable<T extends LedgerRowBase>({
  caption,
  columns,
  rows,
  state,
  empty,
  error,
  partialNotice,
  loadingRowCount = 4,
  className,
}: LedgerTableProps<T>) {
  const resolved = deriveState(rows, state);

  if (resolved === "empty") {
    return (
      <EmptyState
        title={empty?.title ?? "Nothing here yet."}
        body={empty?.body}
        action={empty?.action}
        tag={empty?.tag}
        className={className}
      />
    );
  }

  if (resolved === "error") {
    return (
      <ErrorState
        title={error?.title ?? "We couldn't load this."}
        body={error?.body ?? "Nothing was lost. Try again in a moment."}
        actions={error?.actions}
        className={className}
      />
    );
  }

  return (
    <div className={className}>
      {resolved === "partial" && (
        <p
          role="status"
          className="mb-3 flex items-center gap-2 rounded-(--radius-field) bg-attention-tint px-3.5 py-2.5 text-body text-ink"
        >
          <Tag severity="attention">Check these lines</Tag>
          {partialNotice ??
            "We read most of this. Please check the highlighted lines."}
        </p>
      )}
      <div className="overflow-x-auto rounded-(--radius-card) border border-hairline bg-surface">
        <table className="w-full border-collapse text-body" aria-busy={resolved === "loading" || undefined}>
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr className="border-b border-hairline">
              {columns.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  className={cn(
                    "px-4 py-3 text-caption font-medium text-muted",
                    col.align === "right" ? "text-right" : "text-left",
                  )}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {resolved === "loading"
              ? Array.from({ length: loadingRowCount }, (_, i) => (
                  <tr key={i} className="border-b border-hairline last:border-b-0">
                    {columns.map((col) => (
                      <td key={col.key} className="px-4 py-3.5">
                        <Skeleton
                          className={cn(
                            "h-4",
                            col.align === "right" ? "ml-auto w-16" : "w-3/4",
                          )}
                        />
                      </td>
                    ))}
                  </tr>
                ))
              : rows.map((row) => (
                  <tr
                    key={row.id}
                    className={cn(
                      "border-b border-hairline last:border-b-0",
                      row.lowConfidence && "bg-attention-tint/60",
                    )}
                  >
                    {columns.map((col) => (
                      <td
                        key={col.key}
                        className={cn(
                          "px-4 py-3.5 align-top",
                          col.align === "right" && "text-right",
                          col.mono && "font-mono text-data",
                        )}
                      >
                        {col.render(row)}
                      </td>
                    ))}
                  </tr>
                ))}
          </tbody>
        </table>
      </div>
      {resolved === "loading" && (
        <p role="status" className="mt-2 text-caption text-muted">
          Reading your statement
        </p>
      )}
    </div>
  );
}
