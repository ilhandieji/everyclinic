import Link from "next/link";
import { ArrowLeft, PencilLine } from "lucide-react";
import { PriceText } from "@/components/site/price-text";
import { ServiceVisual } from "@/components/site/service-icon";
import { cn } from "@/lib/utils";

export function ServiceCard({
  id,
  title,
  description,
  priceMin,
  priceMax,
  currencyLabel,
  imageKey,
  physicianView = false,
  priority = false,
  titleLevel = "h3",
  className,
}: {
  id: string;
  title: string;
  description: string | null;
  priceMin: number | null;
  priceMax: number | null;
  currencyLabel: string | null;
  imageKey?: string | null;
  /** Links to the manage editor instead of the booking page. */
  physicianView?: boolean;
  priority?: boolean;
  titleLevel?: "h2" | "h3";
  className?: string;
}) {
  const Title = titleLevel;
  const href = physicianView ? `/manage/services/${id}` : `/services/${id}`;
  const action = physicianView ? "ویرایش خدمت" : "درخواست رزرو";

  return (
    <article
      className={cn(
        "group relative flex h-full flex-col overflow-hidden arch-soft border border-border bg-card shadow-soft",
        "transition-[transform,box-shadow] duration-500 ease-out-expo hover:-translate-y-1.5 hover:shadow-lift hover:border-tile/30",
        "focus-within:ring-2 focus-within:ring-ring/40",
        className,
      )}
    >
      <div className="overflow-hidden">
        <div className="transition-transform duration-700 ease-out-expo group-hover:scale-[1.04]">
          <ServiceVisual title={title} imageKey={imageKey} layout="card" priority={priority} />
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-6">
        <Title className="font-display text-2xl leading-snug font-semibold">
          <Link href={href} className="outline-none after:absolute after:inset-0 after:content-['']">
            {title}
          </Link>
        </Title>
        {description ? (
          <p className="line-clamp-3 whitespace-pre-wrap text-muted-foreground">{description}</p>
        ) : null}
        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <PriceText min={priceMin} max={priceMax} label={currencyLabel} className="text-foreground" />
          <span
            aria-hidden
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-secondary px-3.5 py-2 text-sm font-medium text-secondary-foreground transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground"
          >
            {action}
            {physicianView ? <PencilLine className="size-4" /> : <ArrowLeft className="size-4 transition-transform duration-500 ease-out-expo group-hover:-translate-x-1" />}
          </span>
        </div>
      </div>
    </article>
  );
}
