import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** Plain select styled like the inputs; posts its value with the form. */
export function NativeSelect({ className, ...props }: ComponentProps<"select">) {
  return (
    <select
      className={cn(
        "h-11 w-full rounded-xl border border-input bg-field px-3.5 text-[0.95rem] text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/20",
        className,
      )}
      {...props}
    />
  );
}
