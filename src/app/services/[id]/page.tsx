import { notFound } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { Phone } from "lucide-react";
import { TileStar } from "@/branding/tile-star";
import { PageBand } from "@/components/layout/page-header";
import { PhysicianPreviewBar } from "@/components/site/physician-preview-bar";
import { SiteLoading, siteShellClass } from "@/components/layout/site-shell";
import { Reveal } from "@/components/motion/reveal";
import { PriceText } from "@/components/site/price-text";
import { RequestPanel } from "@/components/site/request-panel";
import { ServiceVisual } from "@/components/site/service-icon";
import { currentPatient, currentPhysician, currentUser } from "@/lib/access";
import { loadOpenAvailability } from "@/lib/booking-availability";
import { displayPrices } from "@/lib/money";
import prisma from "@/lib/prisma";
import { loadSiteSettings } from "@/lib/site-settings";
import { cn } from "@/lib/utils";

async function ServiceDetail({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  const [service, user, physician, patient, settings] = await Promise.all([
    prisma.medicalService.findUnique({
      where: { id },
      include: { sections: { orderBy: { sortOrder: "asc" } } },
    }),
    currentUser(),
    currentPhysician(),
    currentPatient(),
    loadSiteSettings(),
  ]);

  if (!service) {
    notFound();
  }
  const physicianView = Boolean(physician);
  if (!service.published && physician?.id !== service.physicianProfileId) {
    notFound();
  }

  const mine = patient
    ? await prisma.serviceRequest.findFirst({
        where: { patientProfileId: patient.id, serviceId: service.id },
        orderBy: { createdAt: "desc" },
        select: { id: true, status: true },
      })
    : null;
  const prices = displayPrices(service);
  const bookingEnabled = settings.modules.booking;
  const days = bookingEnabled ? await loadOpenAvailability() : [];
  const phone = settings.phones[0];

  return (
    <>
      {physicianView ? <PhysicianPreviewBar manageHref={`/manage/services/${service.id}`} /> : null}
      <PageBand
        title={service.title}
        crumbs={[
          { href: "/", label: "خانه" },
          { href: "/services", label: "خدمات" },
        ]}
      >
        <PriceText
          min={prices.priceMin}
          max={prices.priceMax}
          label={service.currencyLabel}
          className="font-display text-2xl text-clay-foreground"
        />
      </PageBand>

      <div className={cn(siteShellClass, "grid items-start gap-12 py-14 lg:grid-cols-12 lg:gap-16 lg:py-20")}>
        <article className="flex min-w-0 flex-col gap-10 lg:col-span-7">
          {service.description ? (
            <Reveal>
              <p className="max-w-[62ch] whitespace-pre-wrap text-xl leading-[2]">{service.description}</p>
            </Reveal>
          ) : null}
          {service.sections.map((section) => (
            <Reveal key={section.id} as="section" className="flex flex-col gap-3 border-t border-border pt-8">
              <h2 className="flex items-center gap-3 text-subtitle">
                <TileStar className="size-4 text-primary" filled />
                {section.title}
              </h2>
              <p className="max-w-[62ch] whitespace-pre-wrap text-lg leading-[2] text-muted-foreground">{section.body}</p>
            </Reveal>
          ))}
        </article>

        <aside className="lg:sticky lg:top-24 lg:col-span-5" aria-labelledby="request-title">
          <div className="overflow-hidden rounded-[2rem] border border-border bg-card shadow-lift">
            <ServiceVisual title={service.title} imageKey={service.imageKey} layout="card" priority />
            <div className="flex flex-col gap-5 p-6 sm:p-7">
              <h2 id="request-title" className="text-subtitle">
                درخواست وقت
              </h2>
              {physicianView ? (
                <p className="text-muted-foreground">بیماران از همین‌جا بازهٔ آزاد را انتخاب و درخواست ثبت می‌کنند.</p>
              ) : bookingEnabled ? (
                <RequestPanel
                  serviceId={service.id}
                  signedIn={Boolean(user && patient)}
                  request={mine}
                  days={days}
                />
              ) : (
                <p className="text-muted-foreground">
                  رزرو آنلاین فعلاً فعال نیست. برای هماهنگی با مطب تماس بگیرید.
                </p>
              )}
              {phone ? (
                <a
                  href={`tel:${phone.replace(/\s/g, "")}`}
                  className="flex items-center gap-2 border-t border-border pt-5 text-sm text-muted-foreground hover:text-primary"
                >
                  <Phone className="size-4" aria-hidden />
                  پرسشی دارید؟ تماس با مطب
                  <span dir="ltr" className="tabular ms-auto">
                    {phone}
                  </span>
                </a>
              ) : null}
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}

export default function ServicePage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<SiteLoading label="در حال بارگذاری خدمت…" />}>
      <ServiceDetail params={params} />
    </Suspense>
  );
}
