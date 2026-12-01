import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { EmptyState } from "@/components/layout/empty-state";
import { PageHeader } from "@/components/layout/page-header";
import { SiteLoading, SiteShell } from "@/components/layout/site-shell";
import { RequestDecision } from "@/components/site/request-decision";
import { OutcomeButtons } from "@/components/manage/outcome-buttons";
import { StatusBadge } from "@/components/site/status-badge";
import { currentPhysician } from "@/lib/access";
import { PatientNameLink } from "@/components/site/patient-name-link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ExactVisitForm } from "@/components/site/exact-visit-form";
import prisma from "@/lib/prisma";
import { cn } from "@/lib/utils";
import { formatFaClock, formatFaDate, formatFaDateTime, parseTehranDateTime, utcDateToCivil } from "@/lib/tehran";

const FILTERS = [
  { key: "all", label: "همه", statuses: null },
  { key: "pending", label: "در انتظار", statuses: ["pending"] },
  { key: "accepted", label: "پذیرفته‌شده", statuses: ["accepted"] },
  { key: "closed", label: "بسته‌شده", statuses: ["completed", "no_show", "declined", "cancelled"] },
] as const;

type FilterKey = (typeof FILTERS)[number]["key"];

function parseFilter(raw: string | undefined): FilterKey {
  return FILTERS.find((filter) => filter.key === raw)?.key ?? "all";
}

function matches(key: FilterKey, status: string) {
  const statuses = FILTERS.find((filter) => filter.key === key)?.statuses;
  return !statuses || (statuses as readonly string[]).includes(status);
}

function FilterTabs({ active, counts }: { active: FilterKey; counts: Record<FilterKey, number> }) {
  return (
    <nav aria-label="پالایش بر اساس وضعیت" className="flex flex-wrap gap-2">
      {FILTERS.map((filter) => {
        const selected = filter.key === active;
        return (
          <Link
            key={filter.key}
            href={filter.key === "all" ? "/manage/requests" : `/manage/requests?status=${filter.key}`}
            aria-current={selected ? "page" : undefined}
            className={cn(
              "focus-ring inline-flex min-h-10 items-center gap-2 rounded-full border px-4 text-sm transition-colors",
              selected
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground",
            )}
          >
            {filter.label}
            <span className={cn("tabular text-xs", selected ? "text-primary-foreground/80" : "text-muted-foreground")}>
              {counts[filter.key].toLocaleString("fa-IR")}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}

async function RequestList({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await connection();
  const physician = await currentPhysician();
  if (!physician) {
    redirect("/");
  }

  const allRequests = await prisma.serviceRequest.findMany({
    where: { service: { physicianProfileId: physician.id } },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      note: true,
      status: true,
      createdAt: true,
      exactVisitAt: true,
      bookingWindow: {
        select: {
          startTime: true,
          endTime: true,
          day: { select: { date: true } },
        },
      },
      service: { select: { title: true } },
      patient: {
        select: {
          id: true,
          user: { select: { name: true } },
        },
      },
    },
  });

  const active = parseFilter((await searchParams).status);
  const counts = Object.fromEntries(
    FILTERS.map((filter) => [filter.key, allRequests.filter((request) => matches(filter.key, request.status)).length]),
  ) as Record<FilterKey, number>;
  const requests = allRequests.filter((request) => matches(active, request.status));

  return (
    <SiteShell className="flex flex-col gap-6">
      <PageHeader
        title="درخواست‌های رزرو"
        lede="درخواست‌های بیماران برای خدمات شما."
      />
      {allRequests.length > 0 ? <FilterTabs active={active} counts={counts} /> : null}

      {allRequests.length > 0 && requests.length === 0 ? (
        <EmptyState>در این دسته درخواستی نیست.</EmptyState>
      ) : requests.length === 0 ? (
        <EmptyState
          action={
            <Button asChild variant="outline">
              <Link href="/manage/schedule">زمان‌بندی پذیرش</Link>
            </Button>
          }
       >
          درخواستی نیست. اگر هنوز ساعتی نگذاشته‌اید، اول بازهٔ پذیرش را مشخص کنید.
        </EmptyState>
      ) : (
        <ul className="grid gap-4 lg:grid-cols-2">
          {requests.map((request) => (
            <li key={request.id}>
              <Card className="h-full">
                <CardHeader>
                  <div className="flex items-start justify-between gap-3">
                    <CardTitle className="min-w-0 text-base">{request.service.title}</CardTitle>
                    <StatusBadge status={request.status} />
                  </div>
                </CardHeader>
                <CardContent className="flex flex-col gap-2">
                  <PatientNameLink
                    href={`/manage/patients/${request.patient.id}`}
                    name={request.patient.user.name}
                  />
                  <time
                    dateTime={request.createdAt.toISOString()}
                    className="text-xs text-muted-foreground"
                 >
                    ارسال: {formatFaDateTime(request.createdAt)}
                  </time>
                  {request.note ? (
                    <p className="whitespace-pre-wrap text-sm">{request.note}</p>
                  ) : null}
                  {request.bookingWindow ? (
                    <p className="text-sm text-muted-foreground">
                      بازه:{" "}
                      {formatFaDate(
                        parseTehranDateTime(
                          utcDateToCivil(request.bookingWindow.day.date),
                          "00:00",
                        ) ?? request.bookingWindow.day.date,
                      )}
                      {"، "}
                      <span className="tabular">
                        {formatFaClock(request.bookingWindow.startTime)} تا {formatFaClock(request.bookingWindow.endTime)}
                      </span>
                    </p>
                  ) : null}
                  {request.exactVisitAt ? (
                    <p className="text-sm">
                      ساعت ویزیت: {formatFaDateTime(request.exactVisitAt)}
                    </p>
                  ) : null}
                  {request.status === "pending" ? <RequestDecision id={request.id} /> : null}
                  {request.status === "accepted" &&
                  request.bookingWindow &&
                  !request.exactVisitAt ? (
                    <ExactVisitForm
                      id={request.id}
                      windowLabel={`${formatFaClock(request.bookingWindow.startTime)} تا ${formatFaClock(request.bookingWindow.endTime)}`}
                    />
                  ) : null}
                  {request.status === "accepted" ? (
                    <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3">
                      <span className="text-sm text-muted-foreground">نتیجهٔ ویزیت:</span>
                      <OutcomeButtons requestId={request.id} />
                    </div>
                  ) : null}
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </SiteShell>
  );
}

export default function RequestsPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  return (
    <Suspense fallback={<SiteLoading label="در حال بارگذاری درخواست‌ها…" />}>
      <RequestList searchParams={searchParams} />
    </Suspense>
  );
}
