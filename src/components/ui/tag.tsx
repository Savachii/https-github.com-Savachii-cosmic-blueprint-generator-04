import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type TagSeverity = "found" | "attention" | "severe" | "neutral";

/**
 * Severity is never carried by colour alone: every tag pairs colour with an
 * icon and a text label (design brief Sections 3 and 8). The same tag means
 * the same thing everywhere, so users learn it once.
 */
const severityConfig: Record<
  TagSeverity,
  { classes: string; icon: ReactNode }
> = {
  // Checked and confirmed, money recovered, resolved-positive.
  found: {
    classes: "bg-found-tint text-[#226b4a]",
    icon: (
      <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="size-3.5 shrink-0">
        <circle cx="8" cy="8" r="6.25" stroke="currentColor" strokeWidth="1.5" />
        <path d="M5.5 8.2 7.2 9.9l3.3-3.6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  // Worth a look; non-alarmist by design.
  attention: {
    classes: "bg-attention-tint text-[#8f5c1c]",
    icon: (
      <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="size-3.5 shrink-0">
        <path d="M4 13.5V2.8m0 0h7.5L9.6 5.4l1.9 2.6H4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  // Reserved strictly for genuine high severity; rare by design.
  severe: {
    classes: "bg-severe-tint text-[#943a25]",
    icon: (
      <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="size-3.5 shrink-0">
        <path d="M8 2.2 14.2 13H1.8L8 2.2Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M8 6.5v3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="8" cy="11.2" r="0.8" fill="currentColor" />
      </svg>
    ),
  },
  // Neutral statuses: pending, in progress, informational.
  neutral: {
    classes: "bg-neutral-tint text-muted",
    icon: (
      <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="size-3.5 shrink-0">
        <circle cx="8" cy="8" r="2.5" fill="currentColor" />
      </svg>
    ),
  },
};

type TagProps = {
  severity: TagSeverity;
  children: ReactNode;
  className?: string;
};

/**
 * Shared severity/status tag, used identically across findings, trackers,
 * and alerts. Pass a plain-language label, e.g.
 * `<Tag severity="attention">Worth questioning</Tag>`.
 */
export function Tag({ severity, children, className }: TagProps) {
  const config = severityConfig[severity];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-caption font-medium",
        config.classes,
        className,
      )}
    >
      {config.icon}
      {children}
    </span>
  );
}
