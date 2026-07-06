import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Tag, type TagSeverity } from "./tag";

type EmptyStateProps = {
  /**
   * Reassurance or forward motion, never an absence.
   * "Nothing flagged this month. We'll keep checking every statement."
   * Not "No findings found." (design brief Section 7, a firm rule)
   */
  title: string;
  body?: string;
  /** Optional next step, e.g. a Button. Every empty state invites action or reassures. */
  action?: ReactNode;
  /** Optional status framing, e.g. an emerald "All clear" tag. */
  tag?: { severity: TagSeverity; label: string };
  className?: string;
};

/**
 * Shared empty state. Never apologetic: frame the absence as reassurance
 * ("we checked, all clear") or as a next step ("add your first statement").
 */
export function EmptyState({ title, body, action, tag, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center gap-3 rounded-(--radius-card) border border-hairline bg-surface px-6 py-10 text-center",
        className,
      )}
    >
      {tag && <Tag severity={tag.severity}>{tag.label}</Tag>}
      <p className="text-h3 font-semibold text-ink">{title}</p>
      {body && <p className="max-w-md text-body text-ink-70">{body}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
