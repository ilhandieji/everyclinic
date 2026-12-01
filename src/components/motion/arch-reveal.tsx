"use client";

import { m } from "framer-motion";
import type { ReactNode } from "react";

/**
 * The signature motion: a frame opens upward like light filling an arch.
 * The clip starts partly open, so the frame is never fully hidden.
 */
export function ArchReveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <m.div
      className={className}
      initial={{ clipPath: "inset(38% 0% 0% 0% round 999px 999px 0px 0px)", scale: 1.04 }}
      whileInView={{ clipPath: "inset(0% 0% 0% 0% round 999px 999px 0px 0px)", scale: 1 }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 1.3, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </m.div>
  );
}
