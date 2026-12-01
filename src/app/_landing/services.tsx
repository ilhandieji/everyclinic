import Link from "next/link";
import { specialty } from "@/branding/specialty";
import { siteShellClass } from "@/components/layout/site-shell";
import { Marquee } from "@/components/motion/marquee";
import { Stagger, StaggerItem } from "@/components/motion/reveal";
import { ServiceCard } from "@/components/site/service-card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { SectionHeading } from "./section-heading";
import type { LandingData } from "./types";

const LANDING_SERVICE_LIMIT = 6;

export function ServicesSection({ data }: { data: LandingData }) {
  const services = data.services.slice(0, LANDING_SERVICE_LIMIT);
  return (
    <section id="services" aria-labelledby="services-title" className="scroll-mt-20 bg-aurora-soft pt-24 pb-28 lg:pt-28">
      <div className={cn(siteShellClass, "flex flex-col gap-12")}>
        <SectionHeading
          id="services-title"
          title="خدمات مطب"
          lede="هر خدمت را باز کنید، توضیح و هزینه را ببینید و یک بازهٔ زمانی آزاد درخواست بدهید."
        />
      </div>
      <Marquee
        items={specialty.focusAreas}
        className="my-12 border-y border-border/80 py-5 font-display text-2xl text-primary sm:text-3xl"
      />
      <div className={cn(siteShellClass, "flex flex-col gap-10")}>
        {services.length > 0 ? (
          <Stagger className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {services.map((service, index) => (
              <StaggerItem key={service.id}>
                <ServiceCard {...service} physicianView={data.physicianView} priority={index < 3} />
              </StaggerItem>
            ))}
          </Stagger>
        ) : (
          <p className="rounded-3xl border border-dashed border-border p-8 text-center text-muted-foreground">
            هنوز خدمتی منتشر نشده است.
          </p>
        )}
        {data.services.length > LANDING_SERVICE_LIMIT ? (
          <Button asChild variant="outline" size="lg" className="self-center">
            <Link href="/services">همهٔ خدمات</Link>
          </Button>
        ) : null}
      </div>
    </section>
  );
}
