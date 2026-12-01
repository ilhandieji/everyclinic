import { cn } from "@/lib/utils";

/**
 * A slow band of words, duplicated once for a seamless loop. Pure CSS so it
 * costs nothing on the main thread; reduced motion leaves it still.
 */
export function Marquee({ items, className }: { items: readonly string[]; className?: string }) {
  const row = (hidden: boolean) => (
    <ul className="marquee-track" aria-hidden={hidden || undefined}>
      {items.map((item) => (
        <li key={item} className="flex items-center gap-8">
          <span>{item}</span>
          <svg viewBox="0 0 16 16" className="size-3 opacity-60" aria-hidden>
            <path d="M8 0l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="currentColor" />
          </svg>
        </li>
      ))}
    </ul>
  );
  return (
    <div className={cn("marquee", className)}>
      {row(false)}
      {row(true)}
    </div>
  );
}
