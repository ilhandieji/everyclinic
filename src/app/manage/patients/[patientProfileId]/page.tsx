import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { connection } from "next/server";
import { Mail } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { SiteLoading, SiteShell } from "@/components/layout/site-shell";
import { OutcomeButtons } from "@/components/manage/outcome-buttons";
import { WalkInDialog } from "@/components/manage/walk-in-dialog";
import { Button } from "@/components/ui/button";
import { CareTimeline } from "@/components/site/care-timeline";
import { MedicationList } from "@/components/site/medication-list";
import { PrescriptionForm } from "@/components/site/prescription-form";
import { ReminderForm } from "@/components/site/reminder-form";
import { ReminderList } from "@/components/site/reminder-list";
import { StatusBadge, type RequestStatus } from "@/components/site/status-badge";
import { currentPhysician, requirePhysicianPatientView } from "@/lib/access";
import { loadPatientCare } from "@/lib/care-records";
import { displayPatientName } from "@/lib/patient-name";
import { loadWalkInOptions } from "@/lib/physician-schedule";
import prisma from "@/lib/prisma";
import { loadSiteSettings } from "@/lib/site-settings";
import { formatFaClock, formatFaDate, formatFaDateTime, utcDateToCivil, parseTehranDateTime } from "@/lib/tehran";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "پروندهٔ بیمار" };

const TABS = [
  { key: "summary", label: "خلاصه" },
  { key: "requests", label: "درخواست‌ها" },
  { key: "care", label: "دارو و یادآور" },
  { key: "patient-view", label: "نمای بیمار" },
] as const;
type TabKey = (typeof TABS)[number]["key"];

function Tabs({ base, active }: { base: string; active: TabKey }) {
  return (
    <nav aria-label="بخش‌های پرونده" className="-mx-1 flex gap-1 overflow-x-auto rounded-full bg-muted p-1">
      {TABS.map((tab) => (
        <Link
          key={tab.key}
          href={tab.key === "summary" ? base : `${base}?tab=${tab.key}`}
          aria-current={active === tab.key ? "page" : undefined}
          className={cn(
            "shrink-0 rounded-full px-4 py-2 text-sm transition-colors",
            active === tab.key ? "bg-background font-semibold shadow-soft" : "text-muted-foreground hover:text-foreground",
          )}
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}

function Section({ title, lede, children }: { title: string; lede?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <header>
        <h2 className="text-subtitle">{title}</h2>
        {lede ? <p className="text-sm text-muted-foreground">{lede}</p> : null}
      </header>
      {children}
    </section>
  );
}

function windowText(window: { startTime: string; endTime: string; day: { date: Date } } | null) {
  if (!window) {
    return null;
  }
  const civil = utcDateToCivil(window.day.date);
  return `${formatFaDate(parseTehranDateTime(civil, "12:00") ?? window.day.date)}، ${formatFaClock(window.startTime)} تا ${formatFaClock(window.endTime)}`;
}

async function PatientFile({
  params,
  searchParams,
}: {
  params: Promise<{ patientProfileId: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  await connection();
  const { patientProfileId } = await params;
  const scoped = await requirePhysicianPatientView(patientProfileId);
  if (!scoped) {
    if (!(await currentPhysician())) {
      redirect("/");
    }
    notFound();
  }
  const rawTab = (await searchParams).tab;
  const tab: TabKey = TABS.some((item) => item.key === rawTab) ? (rawTab as TabKey) : "summary";
  const physician = scoped.physician;
  const [settings, requests, care, walkIn] = await Promise.all([
    loadSiteSettings(),
    prisma.serviceRequest.findMany({
      where: { patientProfileId, service: { physicianProfileId: physician.id } },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        status: true,
        note: true,
        createdAt: true,
        exactVisitAt: true,
        service: { select: { title: true } },
        bookingWindow: { select: { startTime: true, endTime: true, day: { select: { date: true } } } },
      },
    }),
    scoped.hasCareRelationship ? loadPatientCare(patientProfileId) : Promise.resolve(null),
    loadWalkInOptions(physician.id),
  ]);

  const name = displayPatientName(scoped.patient.user.name);
  const base = `/manage/patients/${patientProfileId}`;
  const completed = requests.filter((request) => request.status === "completed").length;
  const upcoming = requests.find((request) => request.status === "accepted");
  const activeMeds = care?.prescriptions.filter((item) => item.currentStatus === "active").length ?? 0;

  return (
    <SiteShell className="flex flex-col gap-8">
      <PageHeader
        title={name}
        crumbs={[{ href: "/manage/patients", label: "بیماران" }]}
        actions={
          <div className="flex flex-wrap gap-2">
            {settings.modules.messaging ? (
              <Button asChild variant="outline" size="sm">
                <Link href={`/manage/messages?patient=${patientProfileId}`}>پیام به بیمار</Link>
              </Button>
            ) : null}
            <WalkInDialog options={walkIn} defaultPatientId={patientProfileId} trigger="small" />
          </div>
        }
      />
      <p className="-mt-5 flex items-center gap-2 text-sm text-muted-foreground">
        <Mail className="size-4" aria-hidden />
        <span dir="ltr" lang="en">{scoped.patient.user.email}</span>
        {scoped.hasCareRelationship ? <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs text-secondary-foreground">تحت مراقبت</span> : null}
      </p>
      <Tabs base={base} active={tab} />

      {tab === "summary" ? (
        <div className="flex flex-col gap-8">
          <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              { label: "کل درخواست‌ها", value: requests.length.toLocaleString("fa-IR") },
              { label: "ویزیت انجام‌شده", value: completed.toLocaleString("fa-IR") },
              { label: "داروی فعال", value: activeMeds.toLocaleString("fa-IR") },
              {
                label: "نوبت پیش رو",
                value: upcoming ? (upcoming.exactVisitAt ? formatFaDateTime(upcoming.exactVisitAt) : windowText(upcoming.bookingWindow) ?? "—") : "ندارد",
              },
            ].map((item) => (
              <div key={item.label} className="flex flex-col gap-2 rounded-3xl border border-border bg-card p-5">
                <dt className="text-sm text-muted-foreground">{item.label}</dt>
                <dd className="font-display text-2xl font-semibold leading-snug">{item.value}</dd>
              </div>
            ))}
          </dl>
          {care ? (
            <Section title="سابقه">
              <CareTimeline entries={care.timeline} audience="physician" />
            </Section>
          ) : (
            <p className="rounded-3xl border border-dashed border-border p-6 text-muted-foreground">
              برای ثبت دارو یا یادآور، ابتدا یکی از درخواست‌های این بیمار را بپذیرید یا نوبت حضوری ثبت کنید.
            </p>
          )}
        </div>
      ) : null}

      {tab === "requests" ? (
        <Section title="همهٔ درخواست‌ها" lede="از جدیدترین به قدیمی‌ترین.">
          {requests.length === 0 ? (
            <p className="text-muted-foreground">درخواستی ثبت نشده است.</p>
          ) : (
            <ol className="flex flex-col gap-3">
              {requests.map((request) => (
                <li key={request.id} className="flex flex-col gap-2 rounded-3xl border border-border bg-card p-5">
                  <span className="flex items-start justify-between gap-3">
                    <span className="font-medium">{request.service.title}</span>
                    <StatusBadge status={request.status as RequestStatus} />
                  </span>
                  <span className="text-sm text-muted-foreground">ارسال: {formatFaDateTime(request.createdAt)}</span>
                  {request.bookingWindow ? <span className="text-sm">بازه: {windowText(request.bookingWindow)}</span> : null}
                  {request.exactVisitAt ? <span className="text-sm">ساعت ویزیت: {formatFaDateTime(request.exactVisitAt)}</span> : null}
                  {request.note ? <p className="whitespace-pre-wrap text-sm text-muted-foreground">{request.note}</p> : null}
                  {request.status === "accepted" ? <OutcomeButtons requestId={request.id} /> : null}
                </li>
              ))}
            </ol>
          )}
        </Section>
      ) : null}

      {tab === "care" ? (
        care ? (
          <div className="flex flex-col gap-10">
            {settings.modules.reminders ? (
              <Section title="یادآوری پیگیری">
                <ReminderForm patientProfileId={patientProfileId} />
                <ReminderList reminders={care.reminders} canManage asOf={new Date()} />
              </Section>
            ) : null}
            {settings.modules.careRecords ? (
              <Section title="داروها و نسخه‌ها" lede="ثبت نسخه به‌معنای مصرف دارو توسط بیمار نیست.">
                <PrescriptionForm patientProfileId={patientProfileId} />
                <MedicationList patientProfileId={patientProfileId} prescriptions={care.prescriptions} canManage />
              </Section>
            ) : null}
            {!settings.modules.reminders && !settings.modules.careRecords ? (
              <p className="text-muted-foreground">پرونده و یادآور در تنظیمات خاموش است.</p>
            ) : null}
          </div>
        ) : (
          <p className="text-muted-foreground">این بیمار هنوز تحت مراقبت شما نیست.</p>
        )
      ) : null}

      {tab === "patient-view" ? (
        <div className="flex flex-col gap-6 rounded-[2rem] border-2 border-dashed border-tile/40 p-5 sm:p-7">
          <p className="text-sm text-tile">این همان چیزی است که بیمار در صفحهٔ «پرونده»ی خود می‌بیند.</p>
          {care ? (
            <>
              <Section title="روند درمان">
                <CareTimeline entries={care.timeline} audience="patient" />
              </Section>
              <Section title="داروها">
                <MedicationList patientProfileId={patientProfileId} prescriptions={care.prescriptions} canManage={false} />
              </Section>
              <Section title="یادآوری‌ها">
                <ReminderList reminders={care.reminders} canManage={false} asOf={new Date()} />
              </Section>
            </>
          ) : (
            <p className="text-muted-foreground">بیمار هنوز پرونده‌ای ندارد.</p>
          )}
        </div>
      ) : null}
    </SiteShell>
  );
}

export default function ManagePatientPage({
  params,
  searchParams,
}: {
  params: Promise<{ patientProfileId: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  return (
    <Suspense fallback={<SiteLoading label="در حال بارگذاری پرونده…" />}>
      <PatientFile params={params} searchParams={searchParams} />
    </Suspense>
  );
}
