import { starPoints } from "@/branding/tile-star";
import { cn } from "@/lib/utils";

const STAR = starPoints(18, 0.5);

/**
 * The clinic's mark: an arched doorway with a tile star at its heart. It does
 * not depend on the name, so any physician's site gets a balanced mark.
 */
export function LogoMark({ className }: { name?: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("relative inline-grid size-10 shrink-0 place-items-center overflow-hidden arch bg-brand-gradient", className)}
    >
      <svg viewBox="0 0 40 40" className="absolute inset-0 size-full">
        <path d="M8.5 40V19a11.5 11.5 0 0 1 23 0v21" fill="none" stroke="var(--clay-muted)" strokeOpacity="0.55" strokeWidth="1.3" />
        <polygon points={STAR} transform="translate(11 15)" fill="var(--clay-foreground)" />
        <circle cx="20" cy="24" r="2.1" fill="var(--clay)" />
      </svg>
    </span>
  );
}
