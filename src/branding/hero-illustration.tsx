"use client";

import { m, useReducedMotion } from "framer-motion";
import { starPoints } from "@/branding/tile-star";

const EASE = [0.16, 1, 0.3, 1] as const;
const STAR = starPoints(28);

/**
 * Specialty art (psychiatry): a profile at rest before a rising sun over the
 * plateau's dunes. Drawn to sit inside an arch frame; colours come from the
 * clay tokens so every theme preset repaints it.
 */
export function HeroIllustration() {
  // With reduced motion every element renders in its final, drawn state.
  const reduce = useReducedMotion() ?? false;
  const from = <T,>(value: T) => (reduce ? false : value);
  return (
    <svg
      viewBox="0 0 400 520"
      preserveAspectRatio="xMidYMax slice"
      className="absolute inset-0 size-full"
      role="img"
      aria-label="تصویرسازی: نیم‌رخ آرام در برابر خورشید طلوع"
    >
      <defs>
        <linearGradient id="hero-sky" x1="0" y1="0" x2="0.35" y2="1">
          <stop offset="0" stopColor="var(--tile-deep)" />
          <stop offset="0.55" stopColor="var(--clay)" />
          <stop offset="1" stopColor="var(--clay)" />
        </linearGradient>
      </defs>
      <rect width="400" height="520" fill="url(#hero-sky)" />

      {/* Slow orbit rings behind the sun */}
      <m.g
        style={{ originX: "230px", originY: "215px" }}
        animate={{ rotate: 360 }}
        transition={{ duration: 120, repeat: Infinity, ease: "linear" }}
      >
        <circle cx="230" cy="215" r="128" fill="none" stroke="var(--clay-muted)" strokeOpacity="0.28" strokeDasharray="2 9" />
        <circle cx="230" cy="215" r="168" fill="none" stroke="var(--clay-muted)" strokeOpacity="0.16" strokeDasharray="1 7" />
      </m.g>

      {/* Rising sun */}
      <m.circle
        cx="230"
        r="84"
        fill="var(--clay-muted)"
        initial={from({ cy: 300, opacity: 0.4 })}
        animate={{ cy: 215, opacity: 0.95 }}
        transition={{ duration: 2.2, ease: EASE }}
      />

      {/* Dunes, far to near */}
      <m.path
        d="M0 372 C 70 332 150 340 232 366 C 300 388 356 378 400 356 V520 H0 Z"
        fill="var(--clay-deep)"
        fillOpacity="0.55"
        initial={from({ y: 30 })}
        animate={{ y: 0 }}
        transition={{ duration: 1.8, ease: EASE, delay: 0.1 }}
      />

      {/* Profile, drawn as one continuous line */}
      <m.path
        d="M168 452 L168 420 C 118 384 104 282 146 214 C 180 160 262 146 300 198 C 316 220 318 244 310 262 L 330 294 L 312 300 C 316 314 312 326 304 330 C 308 342 300 356 284 358 C 270 360 262 372 260 392 L 260 452"
        fill="none"
        stroke="var(--clay-foreground)"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={from({ pathLength: 0 })}
        animate={{ pathLength: 1 }}
        transition={{ duration: 2.6, ease: EASE, delay: 0.4 }}
      />

      {/* Near dune drawn over the profile, so both strokes settle into the sand */}
      <m.path
        d="M0 436 C 96 398 196 414 282 438 C 338 454 378 448 400 438 V520 H0 Z"
        fill="var(--clay-deep)"
        initial={from({ y: 40 })}
        animate={{ y: 0 }}
        transition={{ duration: 1.8, ease: EASE, delay: 0.2 }}
      />

      {/* Calm waves inside the mind, breathing */}
      {[0, 1, 2].map((index) => (
        <m.path
          key={index}
          d={`M${178 + index * 6} ${250 + index * 22} q 22 -14 44 0 t 44 0`}
          fill="none"
          stroke="var(--clay-foreground)"
          strokeOpacity={0.75 - index * 0.18}
          strokeWidth="2"
          strokeLinecap="round"
          initial={from({ pathLength: 0, opacity: 0 })}
          animate={{ pathLength: 1, opacity: [0.5, 1, 0.5] }}
          transition={{
            pathLength: { duration: 1.4, delay: 1.6 + index * 0.25, ease: EASE },
            opacity: { duration: 5, delay: 2.2 + index * 0.6, repeat: Infinity, ease: "easeInOut" },
          }}
        />
      ))}

      {/* Turquoise tile star, the one cool note */}
      <m.g
        style={{ originX: "320px", originY: "312px" }}
        initial={from({ scale: 0, rotate: -45 })}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ duration: 1.4, delay: 1.2, ease: EASE }}
      >
        <polygon points={STAR} transform="translate(306 298)" fill="var(--tile)" />
      </m.g>
      <m.g
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
      >
        <polygon points={starPoints(14)} transform="translate(84 150)" fill="var(--clay-muted)" fillOpacity="0.7" />
      </m.g>
    </svg>
  );
}
