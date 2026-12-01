import { Suspense, type ReactNode } from "react";
import { connection } from "next/server";
import { currentPhysician } from "@/lib/access";
import { loadPublicReceptionWeek } from "@/lib/booking-availability";
import { displayPrices } from "@/lib/money";
import { findPublicPhysician } from "@/lib/physician-site";
import prisma from "@/lib/prisma";
import { loadLandingContent, loadSiteSettings } from "@/lib/site-settings";
import { PhysicianPreviewBar } from "@/components/site/physician-preview-bar";
import type { LandingSectionKey } from "@/lib/validators/site-settings";
import { AboutSection } from "./_landing/about";
import { ContactSection } from "./_landing/contact";
import { FaqSection } from "./_landing/faq-section";
import { HeroSection } from "./_landing/hero";
import { HighlightsSection } from "./_landing/highlights";
import { HoursSection } from "./_landing/hours";
import { ProcessSection } from "./_landing/process";
import { ServicesSection } from "./_landing/services";
import { TestimonialsSection } from "./_landing/testimonials";
import type { LandingData } from "./_landing/types";

async function loadLandingData(): Promise<LandingData> {
  await connection();
  const [settings, content, physician, profile, services, reception] = await Promise.all([
    loadSiteSettings(),
    loadLandingContent(),
    currentPhysician(),
    findPublicPhysician({ displayName: true, gender: true, bio: true, photoKey: true }),
    prisma.medicalService.findMany({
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
    }),
    loadPublicReceptionWeek(),
  ]);

  return {
    settings,
    content,
    physicianView: Boolean(physician),
    profile: {
      name: profile?.displayName?.trim() ?? "",
      gender: profile?.gender ?? null,
      bio: profile?.bio ?? null,
      photoKey: profile?.photoKey ?? null,
    },
    services: services.map((service) => ({ ...service, ...displayPrices(service) })),
    reception,
  };
}

const SECTIONS: Record<LandingSectionKey, (data: LandingData) => ReactNode> = {
  hero: (data) => <HeroSection data={data} />,
  highlights: (data) => <HighlightsSection data={data} />,
  about: (data) => <AboutSection data={data} />,
  services: (data) => <ServicesSection data={data} />,
  process: (data) => (data.settings.modules.booking ? <ProcessSection /> : null),
  hours: (data) => <HoursSection data={data} />,
  testimonials: (data) => <TestimonialsSection data={data} />,
  faq: (data) => <FaqSection data={data} />,
  contact: (data) => <ContactSection data={data} />,
};

async function Landing() {
  const data = await loadLandingData();
  return (
    <>
      {data.physicianView ? <PhysicianPreviewBar /> : null}
      {data.settings.landingSections
        .filter((section) => section.visible)
        .map((section) => (
          <div key={section.key} className="contents">
            {SECTIONS[section.key](data)}
          </div>
        ))}
    </>
  );
}

function LandingFallback() {
  return (
    <div aria-busy="true" className="flex flex-col">
      <div className="h-[min(44rem,85dvh)] bg-aurora" />
      <p role="status" className="sr-only">
        در حال بارگذاری…
      </p>
    </div>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<LandingFallback />}>
      <Landing />
    </Suspense>
  );
}
