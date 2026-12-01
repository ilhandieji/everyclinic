import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { connection } from "next/server";
import { ArrowLeft, Bell, CalendarClock, Inbox, Users } from "lucide-react";
import { siteShellClass } from "@/components/layout/site-shell";
import { OutcomeButtons } from "@/components/manage/outcome-buttons";
import { WalkInDialog } from "@/components/manage/walk-in-dialog";
import { WeeklyChart } from "@/components/manage/weekly-chart";
import { Stagger, StaggerItem } from "@/components/motion/reveal";
import { StatusBadge, type RequestStatus } from "@/components/site/status-badge";
import { Button } from "@/components/ui/button";
import { currentPhysician } from "@/lib/access";
import { loadDashboard, loadWalkInOptions } from "@/lib/physician-schedule";
import { formatFaClock, formatFaDate, formatFaTime, parseTehranDateTime } from "@/lib/tehran";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "داشبورد" };

function Stat({ icon, label, value, href, tone = "default" }: { icon: ReactNode; label: string; value: number; href: string; tone?: "default" | "alert" }) {
  return (
    <Link
      href={href}
      className={cn(
        "focus-ring group flex flex-col gap-4 rounded-2xl border p-5 transition-[border-color,box-shadow] duration-300 hover:border-primary/40 hover:shadow-soft",
        tone === "alert" && value > 0 ? "border-primary/40 bg-secondary" : "border-border bg-card",
      )}
    >
      <span className="flex items-start justify-between gap-3 text-muted-foreground">
        <span className="text-sm leading-6">{label}</span>
        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted text-foreground/70 transition-colors group-hover:bg-secondary group-hover:text-primary">
          {icon}
        </span>
      </span>
      <span className="tabular font-display text-[2.75rem] leading-none font-semibold text-foreground">{value.toLocaleString("fa-IR")}</span>
    </Link>
  );
}

function Panel({ title, action, children, className }: { title: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn("flex flex-col rounded-2xl border border-border bg-card shadow-[0_1px_2px_rgb(15_35_50/0.04)]", className)}>
      <header className="flex min-h-14 items-center justify-between gap-3 border-b border-border px-5 py-3 sm:px-6">
        <h2 className="text-lg font-semibold">{title}</h2>
        {action}
      </header>
      <div className="flex flex-col gap-4 p-5 sm:px-6">{children}</div>
    </section>
  );
}

async function Dashboard() {
  await connection();
  const physician = await currentPhysician();
  if (!physician) {
    redirect("/");
  }
  const [data, walkIn] = await Promise.all([loadDashboard(physician), loadWalkInOptions(physician.id)]);
  const todayLabel = formatFaDate(parseTehranDateTime(data.today, "12:00") ?? new Date());

  return (
    <div className={cn(siteShellClass, "flex flex-col gap-8 py-10")}>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <p className="text-sm text-muted-foreground">{physician.displayName ?? "داشبورد"}</p>
          <h1 className="font-display text-[clamp(1.9rem,1.5rem+1.4vw,2.6rem)] leading-tight font-semibold">{todayLabel}</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <WalkInDialog options={walkIn} />
          <Button asChild variant="outline">
            <Link href="/manage/calendar">تقویم هفته</Link>
          </Button>
        </div>
      </header>

      <Stagger className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <StaggerItem>
          <Stat icon={<Inbox className="size-5" aria-hidden />} label="درخواست در انتظار" value={data.pending} href="/manage/requests" tone="alert" />
        </StaggerItem>
        <StaggerItem>
          <Stat icon={<CalendarClock className="size-5" aria-hidden />} label="ویزیت‌های امروز" value={data.agenda.length} href="/manage/calendar" />
        </StaggerItem>
        <StaggerItem>
          <Stat icon={<Users className="size-5" aria-hidden />} label="بیماران تحت مراقبت" value={data.activePatients} href="/manage/patients" />
        </StaggerItem>
        <StaggerItem>
          <Stat icon={<Bell className="size-5" aria-hidden />} label="اعلان خوانده‌نشده" value={data.unread} href="/notifications" />
        </StaggerItem>
      </Stagger>

      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <Panel
          title="برنامهٔ امروز"
          action={<span className="text-sm text-muted-foreground">{data.upcomingCount.toLocaleString("fa-IR")} نوبت پیش رو</span>}
        >
          {data.agenda.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border p-6 text-center text-muted-foreground">برای امروز نوبتی ثبت نشده است.</p>
          ) : (
            <ol className="flex flex-col">
              {data.agenda.map((item) => (
                <li key={item.id} className="grid grid-cols-[5.5rem_1fr] gap-4 border-b border-dashed border-border py-4 last:border-b-0 sm:grid-cols-[6.5rem_1fr_auto] sm:items-center">
                  <span className="tabular font-display text-xl text-primary">
                    {item.exactVisitAt
                      ? formatFaTime(item.exactVisitAt)
                      : item.window
                        ? `${formatFaClock(item.window.startTime)}`
                        : "—"}
                  </span>
                  <span className="flex min-w-0 flex-col">
                    <Link href={`/manage/patients/${item.patientProfileId}`} className="truncate font-medium hover:text-primary">
                      {item.patientName}
                    </Link>
                    <span className="truncate text-sm text-muted-foreground">{item.serviceTitle}</span>
                  </span>
                  <span className="col-span-2 sm:col-span-1">
                    {item.status === "accepted" ? <OutcomeButtons requestId={item.id} /> : <StatusBadge status={item.status as RequestStatus} />}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </Panel>

        <div className="flex flex-col gap-6">
          <Panel title="درخواست‌ها در ۸ هفتهٔ اخیر">
            <WeeklyChart counts={data.weekly} label="تعداد درخواست در هفته" />
          </Panel>
          <Panel
            title="تازه‌ترین درخواست‌ها"
            action={
              <Link href="/manage/requests" className="inline-flex items-center gap-1 text-sm text-primary hover:underline">
                همه
                <ArrowLeft className="size-4" aria-hidden />
              </Link>
            }
          >
            {data.recent.length === 0 ? (
              <p className="text-muted-foreground">هنوز درخواستی نرسیده است.</p>
            ) : (
              <ul className="flex flex-col gap-3">
                {data.recent.map((item) => (
                  <li key={item.id} className="flex items-center justify-between gap-3">
                    <span className="flex min-w-0 flex-col">
                      <Link href={`/manage/patients/${item.patientProfileId}`} className="truncate font-medium hover:text-primary">
                        {item.patientName}
                      </Link>
                      <span className="truncate text-sm text-muted-foreground">
                        {item.serviceTitle} · {formatFaDate(item.createdAt)}
                      </span>
                    </span>
                    <StatusBadge status={item.status as RequestStatus} />
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}

export default function ManageHome() {
  return (
    <Suspense fallback={<div className={cn(siteShellClass, "py-10 text-muted-foreground")}>در حال بارگذاری داشبورد…</div>}>
      <Dashboard />
    </Suspense>
  );
}
