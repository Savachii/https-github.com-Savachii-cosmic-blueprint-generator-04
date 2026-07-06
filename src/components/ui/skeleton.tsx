import { cn } from "@/lib/cn";

/**
 * Calm loading placeholder: a quiet pulse, never a jarring spinner on blank
 * (appendix Section 1). Compose into the shape of the content being loaded.
 */
export function Skeleton({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "block animate-pulse rounded-md bg-ink/8",
        className,
      )}
    />
  );
}
