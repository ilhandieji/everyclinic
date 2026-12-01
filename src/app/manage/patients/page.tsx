import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { Search } from "lucide-react";
import { EmptyState } from "@/components/layout/empty-state";
import { PageHeader } from "@/components/layout/page-header";
import { SiteLoading, SiteShell } from "@/components/layout/site-shell";
import { StatusBadge, type RequestStatus } from "@/components/site/status-badge";
import { Input } from "@/components/ui/input";
import { currentPhysician } from "@/lib/access";
import { displayPatientName } from "@/lib/patient-name";
import prisma from "@/lib/prisma";
import { formatFaDate } from "@/lib/tehran";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "بیماران" };

const FILTERS = [
  { key: "all", label: "همه" },
  { key: "care", label: "تحت مراقبت" },
  { key: "requests", label: "فقط درخواست" },
] as const;
type FilterKey = (typeof FILTERS)[number]["key"];

async function PatientList({ searchParams }: { searchParams: Promise<{ q?: string; filter?: string }> }) {
  await connection();
  const physician = await currentPhysician();
  if (!physician) {
    redirect("/");
  }
  const params = await searchParams;
  const q = (params.q ?? "").trim().slice(0, 80);
  const filter: FilterKey = FILTERS.some((item) => item.key === params.filter) ? (params.filter as FilterKey) : "all";

  const linked = {
    OR: [
      { careRelationships: { some: { physicianProfileId: physician.id } } },
      { requests: { some: { service: { physicianProfileId: physician.id } } } },
    ],
  };
  const patients = await prisma.patientProfile.findMany({
    where: {
      AND: [
        linked,
        filter === "care" ? { careRelationships: { some: { physicianProfileId: physician.id } } } : {},
        filter === "requests" ? { careRelationships: { none: { physicianProfileId: physician.id } } } : {},
        q
          ? {
              OR: [
                { user: { name: { contains: q, mode: "insensitive" as const } } },
                { user: { email: { contains: q, mode: "insensitive" as const } } },
              ],
            }
          : {},
      ],
    },
    take: 100,
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      user: { select: { name: true, email: true } },
      careRelationships: { where: { physicianProfileId: physician.id }, select: { createdAt: true } },
      requests: {
        where: { service: { physicianProfileId: physician.id } },
        orderBy: { createdAt: "desc" },
        take: 1,
        select: { status: true, createdAt: true, service: { select: { title: true } } },
      },
      _count: { select: { requests: { where: { service: { physicianProfileId: physician.id } } } } },
    },
  });

  return (
    <SiteShell className="flex flex-col gap-6">
      <PageHeader title="بیماران" lede="همهٔ کسانی که از شما درخواست داشته‌اند یا تحت مراقبت شما هستند." />
      <form className="flex flex-col gap-3 sm:flex-row sm:items-center" role="search">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input name="q" defaultValue={q} placeholder="جستجوی نام یا ایمیل" aria-label="جستجوی بیمار" className="ps-10" />
          {filter !== "all" ? <input type="hidden" name="filter" value={filter} /> : null}
        </div>
        <nav aria-label="فیلتر بیماران" className="flex gap-1 rounded-full bg-muted p-1">
          {FILTERS.map((item) => (
            <Link
              key={item.key}
              href={`/manage/patients?${new URLSearchParams({ ...(q ? { q } : {}), ...(item.key !== "all" ? { filter: item.key } : {}) })}`}
              aria-current={filter === item.key ? "page" : undefined}
              className={cn(
                "rounded-full px-4 py-2 text-sm transition-colors",
                filter === item.key ? "bg-background font-semibold shadow-soft" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </form>

      {patients.length === 0 ? (
        <EmptyState>{q ? "بیماری با این نام یا ایمیل پیدا نشد." : "هنوز بیماری در فهرست شما نیست."}</EmptyState>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {patients.map((patient) => {
            const last = patient.requests[0];
            const care = patient.careRelationships[0];
            return (
              <li key={patient.id}>
                <Link
                  href={`/manage/patients/${patient.id}`}
                  className="group flex h-full flex-col gap-3 rounded-3xl border border-border bg-card p-5 transition-[transform,box-shadow] duration-500 ease-out-expo hover:-translate-y-1 hover:shadow-soft"
                >
                  <span className="flex items-start justify-between gap-3">
                    <span className="flex min-w-0 flex-col">
                      <span className="truncate font-display text-xl font-semibold group-hover:text-primary">
                        {displayPatientName(patient.user.name)}
                      </span>
                      <span dir="ltr" lang="en" className="truncate text-end text-sm text-muted-foreground">
                        {patient.user.email}
                      </span>
                    </span>
                    {care ? (
                      <span className="shrink-0 rounded-full bg-secondary px-2.5 py-1 text-xs text-secondary-foreground">تحت مراقبت</span>
                    ) : null}
                  </span>
                  {last ? (
                    <span className="mt-auto flex items-center justify-between gap-2 border-t border-border pt-3 text-sm">
                      <span className="min-w-0 truncate text-muted-foreground">
                        {last.service.title} · {formatFaDate(last.createdAt)}
                      </span>
                      <StatusBadge status={last.status as RequestStatus} />
                    </span>
                  ) : null}
                  <span className="text-xs text-muted-foreground">
                    {patient._count.requests.toLocaleString("fa-IR")} درخواست
                    {care ? ` · مراقبت از ${formatFaDate(care.createdAt)}` : ""}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </SiteShell>
  );
}

export default function ManagePatientsPage({ searchParams }: { searchParams: Promise<{ q?: string; filter?: string }> }) {
  return (
    <Suspense fallback={<SiteLoading label="در حال بارگذاری بیماران…" />}>
      <PatientList searchParams={searchParams} />
    </Suspense>
  );
}
