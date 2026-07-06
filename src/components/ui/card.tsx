import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

/**
 * Calm container: surface fill on paper, soft radius, hairline border
 * (design brief Section 7). Cards group, they do not cage: keep them
 * uncrowded and never nest cards inside cards.
 */
export function Card({
  className,
  ...rest
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-(--radius-card) border border-hairline bg-surface p-6",
        className,
      )}
      {...rest}
    />
  );
}

/** Card title: Plex Sans 600 at the H3 step. */
export function CardTitle({
  className,
  ...rest
}: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3 className={cn("text-h3 font-semibold text-ink", className)} {...rest} />
  );
}

/** Body copy inside a card: softened ink for comfortable reading. */
export function CardBody({
  className,
  ...rest
}: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("mt-2 text-body text-ink-70", className)} {...rest} />;
}
