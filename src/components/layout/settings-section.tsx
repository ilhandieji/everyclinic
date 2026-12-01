import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * One titled block of a physician settings page: a card with its heading and
 * lede on top, so long forms read as separate, scannable groups.
 */
export function SettingsSection({
  id,
  title,
  lede,
  children,
  className,
}: {
  id: string;
  title: string;
  lede?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={cn("scroll-mt-28 rounded-2xl border border-border bg-card shadow-[0_1px_2px_rgb(15_35_50/0.04)]", className)}
    >
      <header className="flex flex-col gap-1 border-b border-border px-5 py-4 sm:px-6">
        <h2 id={`${id}-title`} className="text-lg font-semibold text-foreground">
          {title}
        </h2>
        {lede ? <p className="max-w-[70ch] text-sm text-muted-foreground">{lede}</p> : null}
      </header>
      <div className="min-w-0 p-5 sm:p-6">{children}</div>
    </section>
  );
}
