import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type ErrorStateProps = {
  /** What happened, in plain language. Never "Oops, something went wrong." */
  title: string;
  /** What to do about it. Errors do not apologise and are never vague (appendix Section 3). */
  body?: string;
  /**
   * The next steps as actual buttons: retry as primary for transient
   * failures, an alternative path ("enter it by hand") where one exists.
   * Never a dead end.
   */
  actions?: ReactNode;
  className?: string;
};

/**
 * Shared error surface. Calm, exact, and always with a stated next action.
 * For transient failures, reassure that nothing was lost.
 */
export function ErrorState({ title, body, actions, className }: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-start gap-2 rounded-(--radius-card) border border-hairline bg-surface p-6",
        className,
      )}
    >
      <p className="flex items-center gap-2 text-h3 font-semibold text-ink">
        <svg
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
          className="size-4.5 shrink-0 text-severe"
        >
          <circle cx="8" cy="8" r="6.25" stroke="currentColor" strokeWidth="1.5" />
          <path d="M8 4.8v3.7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="8" cy="11" r="0.8" fill="currentColor" />
        </svg>
        {title}
      </p>
      {body && <p className="text-body text-ink-70">{body}</p>}
      {actions && <div className="mt-2 flex flex-wrap gap-3">{actions}</div>}
    </div>
  );
}
