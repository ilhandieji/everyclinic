import { TilePattern } from "@/branding/tile-star";
import { siteShellClass } from "@/components/layout/site-shell";
import { Stagger, StaggerItem } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";
import { SectionHeading } from "./section-heading";
import type { LandingData } from "./types";

function QuoteMark() {
  return (
    <svg viewBox="0 0 48 36" className="h-8 w-11 text-clay-muted" aria-hidden>
      <path
        d="M20 2C9 5 2 13 2 24c0 6 4 10 9 10s8-4 8-8-3-7-7-7c-1 0-2 0-3 .5C10 13 14 8 21 5L20 2Zm26 0C35 5 28 13 28 24c0 6 4 10 9 10s8-4 8-8-3-7-7-7c-1 0-2 0-3 .5 1-6.5 5-11.5 12-14.5L46 2Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function TestimonialsSection({ data }: { data: LandingData }) {
  const items = data.content.testimonials;
  if (items.length === 0) {
    return null;
  }
  return (
    <section aria-labelledby="testimonials-title" className="relative isolate overflow-hidden bg-brand-gradient py-24 text-clay-foreground lg:py-28">
      <TilePattern className="text-clay-foreground opacity-[0.05]" id="quote-tiles" />
      <div className={cn(siteShellClass, "flex flex-col gap-12")}>
        <SectionHeading id="testimonials-title" title="از زبان مراجعان" tone="onDark" />
        <Stagger className={cn("grid gap-6", items.length > 1 && "md:grid-cols-2", items.length > 2 && "lg:grid-cols-3")}>
          {items.map((item) => (
            <StaggerItem
              as="article"
              key={item.id}
              className="flex flex-col gap-5 rounded-[1.75rem] border border-white/15 bg-white/10 p-7 backdrop-blur-sm"
            >
              <QuoteMark />
              <blockquote className="font-display text-2xl leading-[1.7]">{item.body}</blockquote>
              <p className="mt-auto text-sm text-clay-foreground/75">{item.authorLabel}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
