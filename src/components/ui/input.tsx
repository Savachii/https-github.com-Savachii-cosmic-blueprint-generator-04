"use client";

import { forwardRef, useId, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "id"> & {
  /** Always visible, above the field. Never placeholder-only (appendix Section 2). */
  label: string;
  /** Mark optional fields explicitly rather than required ones with an asterisk. */
  optional?: boolean;
  /** Helper text in Muted. One job per element: helper helps, it never doubles as a label. */
  helper?: string;
  /**
   * Plain-language error stating what to fix, shown next to the field
   * (appendix Sections 3 and 4): "Enter the rate as a dollar amount, e.g. 62.50."
   * Validate on blur and on submit, not on every keystroke.
   */
  error?: string;
  id?: string;
};

/**
 * Compass text input. Large tap-friendly field, label above, helper below,
 * inline plain-language validation. Placeholder, if used, is a supplementary
 * example ("e.g. 2 hours"), never the label.
 */
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, optional, helper, error, id, className, disabled, ...rest },
  ref,
) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const helperId = `${inputId}-helper`;
  const errorId = `${inputId}-error`;
  const describedBy =
    [helper ? helperId : null, error ? errorId : null]
      .filter(Boolean)
      .join(" ") || undefined;

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={inputId} className="text-body font-medium text-ink">
        {label}
        {optional && (
          <span className="ml-1.5 font-normal text-muted">(optional)</span>
        )}
      </label>
      {helper && (
        <p id={helperId} className="text-caption text-muted">
          {helper}
        </p>
      )}
      <input
        ref={ref}
        id={inputId}
        disabled={disabled}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(
          "min-h-11 w-full rounded-(--radius-field) border bg-surface px-3.5 py-2.5 text-body text-ink",
          "placeholder:text-muted/70",
          "transition-colors duration-150",
          error
            ? "border-severe"
            : "border-hairline hover:border-muted/50 focus:border-ink",
          disabled && "cursor-not-allowed bg-neutral-tint text-muted",
        )}
        {...rest}
      />
      {error && (
        <p id={errorId} className="flex items-start gap-1.5 text-caption text-severe">
          <svg
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
            className="mt-0.5 size-3.5 shrink-0"
          >
            <circle cx="8" cy="8" r="6.25" stroke="currentColor" strokeWidth="1.5" />
            <path d="M8 4.8v3.7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="8" cy="11" r="0.8" fill="currentColor" />
          </svg>
          {error}
        </p>
      )}
    </div>
  );
});
