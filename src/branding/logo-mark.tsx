import { starPoints } from "@/branding/tile-star";
import { cn } from "@/lib/utils";

const OUTER_STAR = 30;
const INNER_STAR = 13;
const OUTER = starPoints(OUTER_STAR, 0.64);
const INNER = starPoints(INNER_STAR, 0.5);
const center = (size: number) => `translate(${24 - size / 2} ${24 - size / 2})`;

/**
 * The clinic's mark: a round seal holding the courtyard's eight-point tile
 * rosette, with a calm iris centre. It does not depend on the name, so any
 * physician's site gets a balanced mark; colours follow the theme preset.
 */
export function LogoMark({ className }: { name?: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "relative inline-grid size-10 shrink-0 place-items-center overflow-hidden rounded-full bg-brand-gradient shadow-soft ring-1 ring-clay-foreground/15",
        className,
      )}
    >
      <svg viewBox="0 0 48 48" className="absolute inset-0 size-full">
        <circle cx="24" cy="24" r="20.25" fill="none" stroke="var(--clay-foreground)" strokeOpacity="0.3" strokeWidth="0.9" />
        <polygon points={OUTER} transform={center(OUTER_STAR)} fill="var(--clay-foreground)" />
        <circle cx="24" cy="24" r="7.4" fill="var(--tile-deep)" />
        <polygon
          points={INNER}
          transform={`${center(INNER_STAR)} rotate(22.5 ${INNER_STAR / 2} ${INNER_STAR / 2})`}
          fill="var(--clay-muted)"
        />
      </svg>
    </span>
  );
}
