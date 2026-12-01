import { Suspense } from "react";
import { connection } from "next/server";
import { currentPhysician } from "@/lib/access";
import { EmptyState } from "@/components/layout/empty-state";
import { PageBand } from "@/components/layout/page-header";
import { PhysicianPreviewBar } from "@/components/site/physician-preview-bar";
import { Stagger, StaggerItem } from "@/components/motion/reveal";
import { SiteLoading, SiteShell } from "@/components/layout/site-shell";
import { ServiceCard } from "@/components/site/service-card";
import { displayPrices } from "@/lib/money";
import prisma from "@/lib/prisma";

async function ServiceList() {
  await connection();
  const physicianView = Boolean(await currentPhysician());
  const services = await prisma.medicalService.findMany({
    where: { published: true },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    select: {
      id: true,
      title: true,
      description: true,
      priceMin: true,
      priceMax: true,
      currencyLabel: true,
      imageKey: true,
    },
  });

  const crumbs = [{ href: "/", label: "خانه" }];
  if (services.length === 0) {
    return (
      <>
        <PageBand title="خدمات مطب" crumbs={crumbs} />
        <SiteShell className="py-16">
          <EmptyState>وقتی پزشک خدمتی را منتشر کند، اینجا دیده می‌شود.</EmptyState>
        </SiteShell>
      </>
    );
  }

  return (
    <>
      {physicianView ? <PhysicianPreviewBar manageHref="/manage/services" /> : null}
      <PageBand
        title="خدمات مطب"
        lede="هر خدمت را باز کنید، توضیح و هزینه را ببینید و یک بازهٔ زمانی آزاد درخواست بدهید."
        crumbs={crumbs}
      />
      <SiteShell className="py-16 lg:py-20">
      <Stagger as="ul" className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {services.map((service, index) => (
          <StaggerItem as="li" key={service.id} className="min-w-0">
            <ServiceCard
              id={service.id}
              title={service.title}
              description={service.description}
              {...displayPrices(service)}
              currencyLabel={service.currencyLabel}
              imageKey={service.imageKey}
              titleLevel="h2"
              priority={index < 3}
            />
          </StaggerItem>
        ))}
      </Stagger>
      </SiteShell>
    </>
  );
}

export default function ServicesPage() {
  return (
    <Suspense fallback={<SiteLoading label="در حال بارگذاری خدمات…" />}>
      <ServiceList />
    </Suspense>
  );
}
