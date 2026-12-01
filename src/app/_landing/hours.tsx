import type { ReceptionDayStatus } from "@/lib/booking-windows";
import { siteShellClass } from "@/components/layout/site-shell";
import { Stagger, StaggerItem } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";
import { SectionHeading } from "./section-heading";
import type { LandingData } from "./types";

const STATUS_LABEL: Record<ReceptionDayStatus, string> = { open: "پذیرش", closed: "تعطیل", undeclared: "اعلام نشده" };

/** The week as a row of arched windows: open days glow, closed days stay shut. */
export function HoursSection({ data }: { data: LandingData }) {
  if (data.reception.length === 0) {
    return null;
  }
  return (
    <section id="hours" aria-labelledby="hours-title" className="scroll-mt-20 py-24 lg:py-28">
      <div className={cn(siteShellClass, "flex flex-col gap-12")}>
        <SectionHeading
          id="hours-title"
          title="ساعات پذیرش این هفته"
          lede="بازه‌های آزاد را هنگام درخواست، در صفحهٔ هر خدمت می‌بینید."
        />
        <Stagger as="ol" gap={0.06} className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {data.reception.map((day) => {
            const open = day.status === "open";
            return (
              <StaggerItem
                as="li"
                key={day.date}
                className={cn(
                  "relative flex min-h-56 flex-col items-center gap-2 arch border px-3 pt-10 pb-5 text-center",
                  open ? "border-primary/30 bg-secondary text-secondary-foreground" : "border-border bg-muted/60 text-muted-foreground",
                  day.today && "ring-2 ring-primary ring-offset-4 ring-offset-background",
                )}
              >
                <span className="font-display text-2xl font-semibold">{day.weekday}</span>
                <span className="text-sm">{day.dateLabel}</span>
                <span
                  className={cn(
                    "mt-1 rounded-full px-2.5 py-0.5 text-xs font-medium",
                    open ? "bg-primary text-primary-foreground" : "bg-status-closed text-status-closed-foreground",
                  )}
                >
                  {day.today ? `امروز · ${STATUS_LABEL[day.status]}` : STATUS_LABEL[day.status]}
                </span>
                {open && day.spanLabel ? (
                  <span className="tabular mt-auto text-sm leading-6" title={day.hoursLabel ?? undefined}>
                    {day.spanLabel}
                  </span>
                ) : null}
              </StaggerItem>
            );
          })}
        </Stagger>
      </div>
    </section>
  );
}
