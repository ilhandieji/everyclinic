import type { Metadata } from "next";
import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { CreditCard, MessageSquareText } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { SiteLoading, SiteShell } from "@/components/layout/site-shell";
import { currentPhysician } from "@/lib/access";
import { loadSiteSettings } from "@/lib/site-settings";
import { ContactForm, LandingSectionsForm, ModulesForm, ThemePicker } from "./settings-forms";

export const metadata: Metadata = { title: "تنظیمات و ظاهر" };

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

function ComingSoon() {
  const items = [
    { icon: MessageSquareText, title: "پیامک (sms.ir)", body: "یادآوری نوبت و اطلاع‌رسانی با پیامک." },
    { icon: CreditCard, title: "پرداخت آنلاین", body: "پرداخت هزینهٔ ویزیت با درگاه زرین‌پال یا جیبیت." },
  ];
  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {items.map(({ icon: Icon, title, body }) => (
        <li key={title} className="flex gap-4 rounded-3xl border border-dashed border-border p-5">
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-muted text-muted-foreground">
            <Icon className="size-5" aria-hidden />
          </span>
          <span className="flex flex-col gap-1">
            <span className="flex items-center gap-2 font-medium">
              {title}
              <span className="rounded-full bg-status-pending px-2 py-0.5 text-xs text-status-pending-foreground">به‌زودی</span>
            </span>
            <span className="text-sm text-muted-foreground">{body}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

async function Settings() {
  await connection();
  if (!(await currentPhysician())) {
    redirect("/");
  }
  const settings = await loadSiteSettings();
  return (
    <SiteShell className="flex flex-col gap-10">
      <PageHeader title="تنظیمات و ظاهر" lede="رنگ سایت، اطلاعات تماس، قابلیت‌های فعال و ترتیب بخش‌های صفحهٔ اصلی." />
      <Panel id="theme" title="تم رنگی" lede="رنگ اصلی کل سایت. پیش‌نمایش هر تم را روی کارتش می‌بینید.">
        <ThemePicker current={settings.themePreset} />
      </Panel>
      <Panel id="contact" title="تماس و نشانی" lede="در پایین همهٔ صفحه‌ها و بخش تماس صفحهٔ اصلی نشان داده می‌شود.">
        <ContactForm settings={settings} />
      </Panel>
      <Panel id="modules" title="قابلیت‌ها" lede="قابلیتی که خاموش کنید از سایت پنهان می‌شود و سرور هم درخواستش را نمی‌پذیرد.">
        <ModulesForm modules={settings.modules} />
      </Panel>
      <Panel id="sections" title="بخش‌های صفحهٔ اصلی" lede="ترتیب را با پیکان‌ها عوض کنید و بخش‌های ناخواسته را پنهان کنید.">
        <LandingSectionsForm sections={settings.landingSections} />
      </Panel>
      <Panel id="soon" title="اتصال‌های آینده" lede="این اتصال‌ها در نسخهٔ بعدی فعال می‌شوند.">
        <ComingSoon />
      </Panel>
    </SiteShell>
  );
}

export default function SettingsPage() {
  return (
    <Suspense fallback={<SiteLoading label="در حال بارگذاری تنظیمات…" />}>
      <Settings />
    </Suspense>
  );
}
