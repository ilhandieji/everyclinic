"use client";

import { m, useScroll, useSpring } from "framer-motion";
import { useRef, type ReactNode } from "react";

/** A vertical thread that draws itself as the section scrolls past. */
export function ScrollLine({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 55%"] });
  const progress = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: 0.4 });
  return (
    <div ref={ref} className={className} style={{ position: "relative" }}>
      <span aria-hidden className="absolute inset-y-2 start-[1.35rem] w-px bg-border md:start-1/2" />
      <m.span
        aria-hidden
        className="absolute inset-y-2 start-[1.35rem] w-px origin-top bg-linear-to-b from-primary to-tile md:start-1/2"
        style={{ scaleY: progress }}
      />
      {children}
    </div>
  );
}
