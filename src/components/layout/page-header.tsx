import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { TilePattern } from "@/branding/tile-star";
import { siteShellClass } from "@/components/layout/site-shell";
import { cn } from "@/lib/utils";

export type Crumb = { href: string; label: string };

function Breadcrumbs({ items, tone }: { items: Crumb[]; tone: "default" | "clay" }) {
  return (
    <nav aria-label="مسیر صفحه">
      <ol className={cn("flex flex-wrap items-center gap-1 text-sm", tone === "clay" ? "text-clay-foreground/75" : "text-muted-foreground")}>
        {items.map((item) => (
          <li key={item.href} className="flex items-center gap-1">
            <Link href={item.href} className="hover:underline">
              {item.label}
            </Link>
            <ChevronLeft className="size-3.5 opacity-60" aria-hidden />
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** In-page title for app screens: display face, optional lede and actions. */
export function PageHeader({
  title,
  lede,
  actions,
  crumbs,
}: {
  title: string;
  lede?: string;
  actions?: ReactNode;
  crumbs?: Crumb[];
}) {
  return (
    <header className="flex flex-col gap-3">
      {crumbs?.length ? <Breadcrumbs items={crumbs} tone="default" /> : null}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 dir="auto" className="font-display text-[clamp(1.9rem,1.5rem+1.4vw,2.6rem)] leading-tight font-semibold text-foreground">
          {title}
        </h1>
        {actions}
      </div>
      {lede ? <p className="max-w-[65ch] text-muted-foreground">{lede}</p> : null}
    </header>
  );
}

/** Clay title band for public pages, continuing the landing's courtyard. */
export function PageBand({
  title,
  lede,
  crumbs,
  children,
}: {
  title: string;
  lede?: string | null;
  crumbs?: Crumb[];
  children?: ReactNode;
}) {
  return (
    <section className="relative isolate overflow-hidden bg-brand-gradient text-clay-foreground">
      <TilePattern className="text-clay-foreground opacity-[0.06]" id="band-tiles" />
      <div
        aria-hidden
        className="absolute -bottom-24 end-[8%] -z-10 hidden h-64 w-48 arch border-[6px] border-b-0 border-clay-foreground/12 md:block"
      />
      <div className={cn(siteShellClass, "flex flex-col gap-4 py-14 lg:py-20")}>
        {crumbs?.length ? <Breadcrumbs items={crumbs} tone="clay" /> : null}
        <h1 className="text-title max-w-[20ch]">{title}</h1>
        {lede ? <p className="max-w-[56ch] text-lg text-clay-foreground/85">{lede}</p> : null}
        {children}
      </div>
    </section>
  );
}
