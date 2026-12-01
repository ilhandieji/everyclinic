import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { CreditCard, MessageSquareText } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { SettingsSection } from "@/components/layout/settings-section";
import { SiteLoading, SiteShell } from "@/components/layout/site-shell";
import { currentPhysician } from "@/lib/access";
import { loadSiteSettings } from "@/lib/site-settings";
import { ContactForm, LandingSectionsForm, ModulesForm, ThemePicker } from "./settings-forms";

export const metadata: Metadata = { title: "تنظیمات و ظاهر" };

function ComingSoon() {
  const items = [
    { icon: MessageSquareText, title: "پیامک (sms.ir)", body: "یادآوری نوبت و اطلاع‌رسانی با پیامک." },
    { icon: CreditCard, title: "پرداخت آنلاین", body: "پرداخت هزینهٔ ویزیت با درگاه زرین‌پال یا جیبیت." },
  ];
  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {items.map(({ icon: Icon, title, body }) => (
        <li key={title} className="flex gap-4 rounded-xl border border-dashed border-border p-4">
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
    <SiteShell className="flex flex-col gap-6">
      <PageHeader title="تنظیمات و ظاهر" lede="رنگ سایت، اطلاعات تماس، قابلیت‌های فعال و ترتیب بخش‌های صفحهٔ اصلی." />
      <SettingsSection id="theme" title="تم رنگی" lede="رنگ اصلی کل سایت. پیش‌نمایش هر تم را روی کارتش می‌بینید.">
        <ThemePicker current={settings.themePreset} />
      </SettingsSection>
      <SettingsSection id="contact" title="تماس و نشانی" lede="در پایین همهٔ صفحه‌ها و بخش تماس صفحهٔ اصلی نشان داده می‌شود.">
        <ContactForm settings={settings} />
      </SettingsSection>
      <SettingsSection id="modules" title="قابلیت‌ها" lede="قابلیتی که خاموش کنید از سایت پنهان می‌شود و سرور هم درخواستش را نمی‌پذیرد.">
        <ModulesForm modules={settings.modules} />
      </SettingsSection>
      <SettingsSection id="sections" title="بخش‌های صفحهٔ اصلی" lede="ترتیب را با پیکان‌ها عوض کنید و بخش‌های ناخواسته را پنهان کنید.">
        <LandingSectionsForm sections={settings.landingSections} />
      </SettingsSection>
      <SettingsSection id="soon" title="اتصال‌های آینده" lede="این اتصال‌ها در نسخهٔ بعدی فعال می‌شوند.">
        <ComingSoon />
      </SettingsSection>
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
