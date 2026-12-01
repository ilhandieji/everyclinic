import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { PageHeader } from "@/components/layout/page-header";
import { SettingsSection } from "@/components/layout/settings-section";
import { SiteLoading, SiteShell } from "@/components/layout/site-shell";
import { currentPhysician } from "@/lib/access";
import prisma from "@/lib/prisma";
import { loadSiteSettings } from "@/lib/site-settings";
import { CredentialsEditor, FaqEditor, IdentityForm, TestimonialsEditor } from "./content-forms";

export const metadata: Metadata = { title: "محتوای سایت" };

async function Content() {
  await connection();
  if (!(await currentPhysician())) {
    redirect("/");
  }
  // The panel shows hidden rows too, so it reads the tables directly rather than the public cache.
  const [settings, credentials, faq, testimonials] = await Promise.all([
    loadSiteSettings(),
    prisma.credential.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] }),
    prisma.faqItem.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] }),
    prisma.testimonial.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] }),
  ]);
  return (
    <SiteShell className="flex flex-col gap-6">
      <PageHeader title="محتوای سایت" lede="متن‌های صفحهٔ اصلی، سوابق، پرسش‌های متداول و نظر مراجعان." />
      <SettingsSection id="identity" title="معرفی و تیترها" lede="نام مطب، تیتر بزرگ صفحهٔ اول و متن معرفی شما.">
        <IdentityForm settings={settings} />
      </SettingsSection>
      <SettingsSection id="credentials" title="سوابق و مدارک" lede="در بخش «دربارهٔ پزشک» به همین ترتیب نشان داده می‌شود.">
        <CredentialsEditor items={credentials} />
      </SettingsSection>
      <SettingsSection id="faq" title="پرسش‌های متداول" lede="پرسش‌هایی که بیماران معمولاً تلفنی می‌پرسند.">
        <FaqEditor items={faq} />
      </SettingsSection>
      <SettingsSection id="testimonials" title="نظر مراجعان" lede="فقط نظرهای واقعی و با رضایت مراجع را منتشر کنید. نام کامل لازم نیست.">
        <TestimonialsEditor items={testimonials} />
      </SettingsSection>
    </SiteShell>
  );
}

export default function ContentPage() {
  return (
    <Suspense fallback={<SiteLoading label="در حال بارگذاری محتوا…" />}>
      <Content />
    </Suspense>
  );
}
