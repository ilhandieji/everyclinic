import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { EmptyState } from "@/components/layout/empty-state";
import { PageHeader } from "@/components/layout/page-header";
import { SiteLoading, SiteShell, siteFormClass } from "@/components/layout/site-shell";
import { ServiceForm } from "@/components/site/service-form";
import { createService } from "@/lib/actions/services";
import { currentPhysician } from "@/lib/access";
import { Badge } from "@/components/ui/badge";
import { ServiceIcon } from "@/components/site/service-icon";
import prisma from "@/lib/prisma";

async function ManageServices() {
  await connection();
  const physician = await currentPhysician();
  if (!physician) {
    redirect("/");
  }

  const services = await prisma.medicalService.findMany({
    where: { physicianProfileId: physician.id },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    select: { id: true, title: true, published: true },
  });

  const form = (
    <section aria-labelledby="new-service-title" className="flex min-w-0 flex-col gap-3">
      <h2 id="new-service-title" className="text-lg font-semibold text-foreground">خدمت جدید</h2>
      <ServiceForm action={createService} />
    </section>
  );

  return (
    <SiteShell className="flex flex-col gap-8">
      <PageHeader
        title="خدمات"
        lede="خدمات منتشرشده در صفحهٔ عمومی «خدمات» دیده می‌شوند."
      />

      {services.length === 0 ? (
        <div className={`flex flex-col gap-6 ${siteFormClass}`}>
          <EmptyState>هنوز خدمتی ثبت نشده است. فرم پایین را پر کنید.</EmptyState>
          {form}
        </div>
      ) : (
        <div className="grid gap-8 xl:grid-cols-[minmax(18rem,24rem)_minmax(0,1fr)] xl:items-start">
          <ul aria-label="فهرست خدمات" className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-[0_1px_2px_rgb(15_35_50/0.04)]">
            {services.map((service) => (
              <li key={service.id} className="border-b border-border last:border-b-0">
                <Link
                  href={`/manage/services/${service.id}`}
                  className="focus-ring flex min-h-14 items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/60"
                >
                  <span className="service-tile size-9 shrink-0">
                    <ServiceIcon title={service.title} className="size-5" />
                  </span>
                  <span className="min-w-0 flex-1 text-sm font-medium leading-snug">
                    {service.title}
                  </span>
                  <Badge variant={service.published ? "secondary" : "outline"}>
                    {service.published ? "نمایش در سایت" : "پنهان"}
                  </Badge>
                </Link>
              </li>
            ))}
          </ul>
          <div className={`min-w-0 ${siteFormClass}`}>{form}</div>
        </div>
      )}
    </SiteShell>
  );
}

export default function ManageServicesPage() {
  return (
    <Suspense fallback={<SiteLoading label="در حال بارگذاری خدمات…" />}>
      <ManageServices />
    </Suspense>
  );
}
