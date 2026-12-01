import type { ReactNode } from "react";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

/** Section title in the display face with an optional lede; no eyebrow labels. */
export function SectionHeading({
  id,
  title,
  lede,
  align = "start",
  tone = "default",
  children,
}: {
  id: string;
  title: string;
  lede?: string | null;
  align?: "start" | "center";
  tone?: "default" | "onDark";
  children?: ReactNode;
}) {
  return (
    <Reveal
      as="header"
      className={cn(
        "flex flex-col gap-4",
        align === "center" ? "mx-auto max-w-2xl items-center text-center" : "max-w-2xl",
      )}
    >
      <h2 id={id} className="text-title">
        {title}
      </h2>
      {lede ? (
        <p className={cn("text-lg", tone === "onDark" ? "text-ink-muted" : "text-muted-foreground")}>{lede}</p>
      ) : null}
      {children}
    </Reveal>
  );
}
