import { cn } from "@/lib/utils";
import type { HTMLAttributes } from "react";

export function Container({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("max-w-6xl mx-auto w-full px-6 md:px-8", className)}
      {...props}
    />
  );
}
