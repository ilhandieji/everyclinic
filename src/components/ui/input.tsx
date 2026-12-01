import * as React from "react"
import { cn } from "cn"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-10 w-full min-w-0 px-3 py-1 rounded-field border border-field-border bg-field text-[0.95rem] text-foreground shadow-[0_1px_0_rgb(15_35_50/0.03)] transition-[border-color,box-shadow] outline-none placeholder:text-muted-foreground/80 hover:border-input focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/15 file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-60 aria-invalid:border-destructive aria-invalid:ring-1 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
        className
      )}
      {...props}
    />
  )
}

export { Input }
