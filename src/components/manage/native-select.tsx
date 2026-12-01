import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** Plain select styled like the inputs; posts its value with the form. */
export function NativeSelect({ className, ...props }: ComponentProps<"select">) {
  return (
    <select
      className={cn(
        "h-10 w-full rounded-field border border-field-border bg-field px-3 text-[0.95rem] text-foreground transition-[border-color,box-shadow] outline-none hover:border-input focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/15",
        className,
      )}
      {...props}
    />
  );
}
