import { addCivilDays, saturdayWeekIndex } from "@/lib/tehran";

/** Saturday that starts the Iranian week containing `civil` (yyyy-mm-dd). */
export function weekStartOf(civil: string): string {
  const index = saturdayWeekIndex(civil) ?? 0;
  return addCivilDays(civil, -index) ?? civil;
}

/** The seven civil dates of the week starting at `start`. */
export function weekDays(start: string): string[] {
  return Array.from({ length: 7 }, (_, offset) => addCivilDays(start, offset) ?? start);
}

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * Counts timestamps into `weeks` buckets ending at `now`, oldest first.
 * Bucket i covers (now - (weeks - i) weeks, now - (weeks - i - 1) weeks].
 */
export function countByWeek(dates: Date[], now: Date, weeks: number): number[] {
  const counts = new Array<number>(weeks).fill(0);
  for (const date of dates) {
    const age = now.getTime() - date.getTime();
    if (age < 0) {
      continue;
    }
    const bucket = weeks - 1 - Math.floor(age / WEEK_MS);
    if (bucket >= 0) {
      counts[bucket] += 1;
    }
  }
  return counts;
}
