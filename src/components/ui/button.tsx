"use client";

import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  /** Ink fill for the one primary action per screen; outline for the rest. */
  variant?: "primary" | "secondary";
  size?: "md" | "lg";
  /**
   * Actions that take time enter a loading state: the control disables to
   * prevent double-submit and the label switches to `loadingLabel`
   * (appendix Section 1). Always pass a loadingLabel in the same vocabulary
   * as the action: "Check this statement" loads as "Checking your statement...".
   */
  loading?: boolean;
  loadingLabel?: string;
};

/**
 * Compass button. Labels state the exact outcome ("Check this statement",
 * never "Submit"). One primary button per screen.
 *
 * Prefer validating on click with a clear message over disabling; a
 * greyed-out control with no stated reason is a dead end for a stressed
 * user (appendix Section 1). If you must disable, place the reason inline
 * next to the button.
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      variant = "primary",
      size = "md",
      loading = false,
      loadingLabel,
      disabled,
      className,
      children,
      type = "button",
      ...rest
    },
    ref,
  ) {
    const isDisabled = disabled || loading;
    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        aria-busy={loading || undefined}
        className={cn(
          "inline-flex min-h-11 items-center justify-center gap-2 rounded-(--radius-field) font-medium",
          "transition-colors duration-150 cursor-pointer select-none",
          "disabled:cursor-not-allowed",
          size === "md" && "px-5 py-2.5 text-body",
          size === "lg" && "px-7 py-3.5 text-body-l",
          variant === "primary" && [
            "bg-ink text-paper",
            "hover:bg-[#204640] active:bg-[#122824]",
            "disabled:bg-ink/45",
          ],
          variant === "secondary" && [
            "border border-ink bg-transparent text-ink",
            "hover:bg-ink/5 active:bg-ink/10",
            "disabled:border-ink/40 disabled:text-ink/40",
          ],
          className,
        )}
        {...rest}
      >
        {loading && (
          <span
            aria-hidden="true"
            className="size-4 shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent"
          />
        )}
        {loading ? (loadingLabel ?? children) : children}
      </button>
    );
  },
);
