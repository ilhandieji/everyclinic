import { cn } from "@/lib/utils";

/** Vertices of an eight-point star centred in a box of `size`. */
export function starPoints(size: number, innerRatio = 0.55): string {
  const center = size / 2;
  const outer = size / 2 - 0.75;
  const inner = outer * innerRatio;
  return Array.from({ length: 16 }, (_, index) => {
    const radius = index % 2 === 0 ? outer : inner;
    const angle = (Math.PI / 8) * index - Math.PI / 2;
    return `${(center + radius * Math.cos(angle)).toFixed(2)},${(center + radius * Math.sin(angle)).toFixed(2)}`;
  }).join(" ");
}

const STAR_24 = starPoints(24);

/** Eight-point tile star, the courtyard's repeating ornament. */
export function TileStar({ className, filled = false }: { className?: string; filled?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={cn("size-6", className)}>
      <polygon
        points={STAR_24}
        fill={filled ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth={filled ? 0 : 1.2}
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** A row of tile stars used as a section divider. */
export function TileDivider({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("flex items-center justify-center gap-3 text-primary", className)}>
      <span className="h-px w-16 bg-current opacity-30" />
      <TileStar className="size-3.5 opacity-60" filled />
      <TileStar className="size-5" />
      <TileStar className="size-3.5 opacity-60" filled />
      <span className="h-px w-16 bg-current opacity-30" />
    </div>
  );
}

/** Faint repeating tile field for large clay surfaces. */
export function TilePattern({ className, id = "tile-pattern" }: { className?: string; id?: string }) {
  return (
    <svg aria-hidden className={cn("pointer-events-none absolute inset-0 size-full", className)}>
      <defs>
        <pattern id={id} width="64" height="64" patternUnits="userSpaceOnUse">
          <polygon
            points={STAR_24}
            transform="translate(20 20)"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
          />
          <circle cx="0" cy="0" r="1.6" fill="currentColor" />
          <circle cx="64" cy="64" r="1.6" fill="currentColor" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
