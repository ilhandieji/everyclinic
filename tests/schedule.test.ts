import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { countByWeek, weekDays, weekStartOf } from "../src/lib/schedule-math";
import { saturdayWeekIndex } from "../src/lib/tehran";

describe("weekStartOf", () => {
  it("returns the Saturday of the week", () => {
    const start = weekStartOf("2026-12-01");
    assert.equal(saturdayWeekIndex(start), 0);
    assert.ok(start <= "2026-12-01");
    assert.equal(weekStartOf(start), start);
  });

  it("lists seven consecutive days", () => {
    const days = weekDays(weekStartOf("2026-12-01"));
    assert.equal(days.length, 7);
    assert.equal(saturdayWeekIndex(days[6]), 6);
  });
});

describe("countByWeek", () => {
  const now = new Date("2026-12-01T12:00:00Z");
  const daysAgo = (days: number) => new Date(now.getTime() - days * 24 * 60 * 60 * 1000);

  it("buckets oldest first and ignores future or too-old dates", () => {
    const counts = countByWeek([daysAgo(1), daysAgo(2), daysAgo(8), daysAgo(60), new Date(now.getTime() + 1000)], now, 8);
    assert.deepEqual(counts, [0, 0, 0, 0, 0, 0, 1, 2]);
  });
});
