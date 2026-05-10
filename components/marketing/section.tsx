import { cn } from "@/lib/utils";
import type { HTMLAttributes } from "react";

type Theme = "light" | "dark";

export function Section({
  theme = "light",
  className,
  children,
  id,
  ...props
}: HTMLAttributes<HTMLElement> & { theme?: Theme }) {
  return (
    <section
      id={id}
      data-theme={theme}
      className={cn(
        "relative w-full py-24 md:py-32",
        theme === "dark"
          ? "bg-[oklch(0.18_0.005_280)] text-[oklch(0.97_0.004_85)] dark"
          : "bg-background text-foreground",
        className,
      )}
      {...props}
    >
      {children}
    </section>
  );
}

export function Eyebrow({
  className,
  ...props
}: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={cn(
        "text-eyebrow text-muted-foreground mb-6",
        className,
      )}
      {...props}
    />
  );
}

export function SectionHeadline({
  className,
  ...props
}: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h2
      className={cn(
        "text-display text-3xl md:text-5xl max-w-3xl",
        className,
      )}
      {...props}
    />
  );
}
