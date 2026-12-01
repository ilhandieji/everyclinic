import type { Metadata } from "next";
import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { PageHeader } from "@/components/layout/page-header";
import { SiteLoading, SiteShell } from "@/components/layout/site-shell";
import { currentPhysician } from "@/lib/access";
import prisma from "@/lib/prisma";
import { loadSiteSettings } from "@/lib/site-settings";
import { CredentialsEditor, FaqEditor, IdentityForm, TestimonialsEditor } from "./content-forms";

export const metadata: Metadata = { title: "محتوای سایت" };

function Panel({ id, title, lede, children }: { id: string; title: string; lede: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="grid gap-6 border-t border-border pt-10 xl:grid-cols-[18rem_1fr] xl:gap-10">
      <header className="flex flex-col gap-2">
        <h2 id={id} className="text-subtitle">
          {title}
        </h2>
        <p className="text-sm text-muted-foreground">{lede}</p>
      </header>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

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
    <SiteShell className="flex flex-col gap-10">
      <PageHeader title="محتوای سایت" lede="متن‌های صفحهٔ اصلی، سوابق، پرسش‌های متداول و نظر مراجعان." />
      <Panel id="identity" title="معرفی و تیترها" lede="نام مطب، تیتر بزرگ صفحهٔ اول و متن معرفی شما.">
        <IdentityForm settings={settings} />
      </Panel>
      <Panel id="credentials" title="سوابق و مدارک" lede="در بخش «دربارهٔ پزشک» به همین ترتیب نشان داده می‌شود.">
        <CredentialsEditor items={credentials} />
      </Panel>
      <Panel id="faq" title="پرسش‌های متداول" lede="پرسش‌هایی که بیماران معمولاً تلفنی می‌پرسند.">
        <FaqEditor items={faq} />
      </Panel>
      <Panel id="testimonials" title="نظر مراجعان" lede="فقط نظرهای واقعی و با رضایت مراجع را منتشر کنید. نام کامل لازم نیست.">
        <TestimonialsEditor items={testimonials} />
      </Panel>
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
