import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { ChevronLeft, ChevronRight, Settings2 } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { siteShellClass } from "@/components/layout/site-shell";
import { OutcomeButtons } from "@/components/manage/outcome-buttons";
import { WalkInDialog } from "@/components/manage/walk-in-dialog";
import { StatusBadge, type RequestStatus } from "@/components/site/status-badge";
import { Button } from "@/components/ui/button";
import { currentPhysician } from "@/lib/access";
import { loadCalendarWeek, loadWalkInOptions, type CalendarWindow } from "@/lib/physician-schedule";
import { weekStartOf } from "@/lib/schedule-math";
import {
  addCivilDays,
  formatFaClock,
  formatFaDayNumber,
  formatFaMonthShort,
  formatFaTime,
  formatFaWeekday,
  tehranCivilDate,
} from "@/lib/tehran";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "تقویم هفته" };

const MAX_WEEK_OFFSET = 52;

function WindowBlock({ window }: { window: CalendarWindow }) {
  const time = `${formatFaClock(window.startTime)} – ${formatFaClock(window.endTime)}`;
  if (!window.request) {
    return (
      <li className="rounded-2xl border border-dashed border-border px-3 py-2.5 text-sm text-muted-foreground">
        <span className="tabular">{time}</span>
        <span className="block text-xs">آزاد</span>
      </li>
    );
  }
  const request = window.request;
  return (
    <li
      className={cn(
        "flex flex-col gap-2 rounded-2xl border px-3 py-2.5",
        request.status === "accepted" ? "border-primary/35 bg-secondary" : "border-border bg-card",
      )}
    >
      <span className="tabular text-xs text-muted-foreground">
        {request.exactVisitAt ? `ساعت ${formatFaTime(request.exactVisitAt)}` : time}
      </span>
      <Link href={`/manage/patients/${request.patientProfileId}`} className="font-medium leading-snug hover:text-primary">
        {request.patientName}
      </Link>
      <span className="text-xs text-muted-foreground">{request.serviceTitle}</span>
      {request.status === "accepted" ? <OutcomeButtons requestId={request.id} compact /> : <StatusBadge status={request.status as RequestStatus} />}
    </li>
  );
}

async function Calendar({ searchParams }: { searchParams: Promise<{ week?: string }> }) {
  await connection();
  const physician = await currentPhysician();
  if (!physician) {
    redirect("/");
  }
  const raw = Number((await searchParams).week ?? 0);
  const offset = Number.isInteger(raw) ? Math.max(-MAX_WEEK_OFFSET, Math.min(MAX_WEEK_OFFSET, raw)) : 0;
  const today = tehranCivilDate();
  const start = addCivilDays(weekStartOf(today), offset * 7) ?? weekStartOf(today);
  const [days, walkIn] = await Promise.all([loadCalendarWeek(physician.id, start), loadWalkInOptions(physician.id)]);
  const end = days[6]?.date ?? start;
  const range = `${formatFaDayNumber(start)} ${formatFaMonthShort(start)} تا ${formatFaDayNumber(end)} ${formatFaMonthShort(end)}`;
  const booked = days.reduce((sum, day) => sum + day.windows.filter((window) => window.request).length, 0);

  return (
    <div className={cn(siteShellClass, "flex flex-col gap-8 py-10")}>
      <PageHeader
        title="تقویم هفته"
        lede={`${range} · ${booked.toLocaleString("fa-IR")} نوبت`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button asChild variant="outline" size="icon" aria-label="هفتهٔ قبل">
              <Link href={`/manage/calendar?week=${offset - 1}`}>
                <ChevronRight aria-hidden />
              </Link>
            </Button>
            <Button asChild variant={offset === 0 ? "secondary" : "outline"}>
              <Link href="/manage/calendar">این هفته</Link>
            </Button>
            <Button asChild variant="outline" size="icon" aria-label="هفتهٔ بعد">
              <Link href={`/manage/calendar?week=${offset + 1}`}>
                <ChevronLeft aria-hidden />
              </Link>
            </Button>
            <WalkInDialog options={walkIn} />
            <Button asChild variant="ghost">
              <Link href="/manage/schedule">
                <Settings2 aria-hidden />
                ویرایش بازه‌ها
              </Link>
            </Button>
          </div>
        }
      />
      <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
        {days.map((day) => {
          const isToday = day.date === today;
          return (
            <li
              key={day.date}
              className={cn(
                "flex min-h-48 flex-col gap-3 rounded-3xl border p-3",
                isToday ? "border-primary bg-card shadow-soft" : "border-border bg-card/60",
                day.closed && "bg-muted/60",
              )}
            >
              <header className="flex items-baseline justify-between gap-2 px-1">
                <span className="font-display text-xl font-semibold">{formatFaWeekday(day.date, "long")}</span>
                <span className={cn("tabular text-sm", isToday ? "font-semibold text-primary" : "text-muted-foreground")}>
                  {isToday ? "امروز" : `${formatFaDayNumber(day.date)} ${formatFaMonthShort(day.date)}`}
                </span>
              </header>
              {day.closed ? (
                <p className="px-1 text-sm text-muted-foreground">تعطیل</p>
              ) : day.windows.length === 0 ? (
                <p className="px-1 text-sm text-muted-foreground">{day.defined ? "بازه‌ای ندارد" : "تعریف نشده"}</p>
              ) : (
                <ul className="flex flex-col gap-2">
                  {day.windows.map((window) => (
                    <WindowBlock key={window.id} window={window} />
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export default function CalendarPage({ searchParams }: { searchParams: Promise<{ week?: string }> }) {
  return (
    <Suspense fallback={<div className={cn(siteShellClass, "py-10 text-muted-foreground")}>در حال بارگذاری تقویم…</div>}>
      <Calendar searchParams={searchParams} />
    </Suspense>
  );
}
