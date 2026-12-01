import type { ReactNode } from "react";
import { CalendarCheck2, MessageCircleHeart, ShieldCheck } from "lucide-react";
import Image from "next/image";
import { specialty } from "@/branding/specialty";
import { TilePattern } from "@/branding/tile-star";
import { loadSiteSettings } from "@/lib/site-settings";

const REASONS = [
  { icon: CalendarCheck2, text: "بازه‌های آزاد را ببینید و درخواست وقت ثبت کنید" },
  { icon: MessageCircleHeart, text: "پاسخ درخواست و ساعت ویزیت را همین‌جا دریافت کنید" },
  { icon: ShieldCheck, text: "پروندهٔ شما فقط برای خودتان و پزشک‌تان قابل دیدن است" },
];

/** Split screen: the form on one side, the clinic's courtyard on the other. */
export async function AuthScreen({ children }: { children: ReactNode }) {
  const settings = await loadSiteSettings();
  return (
    <div className="grid flex-1 lg:grid-cols-2">
      <div className="flex items-center justify-center px-5 py-14 sm:px-10">{children}</div>
      <aside className="relative isolate hidden overflow-hidden bg-brand-gradient text-clay-foreground lg:flex lg:flex-col lg:justify-between lg:gap-10 lg:p-14">
        <TilePattern className="text-clay-foreground opacity-[0.06]" id="auth-tiles" />
        <div className="flex flex-col gap-3">
          <p className="text-title">{settings.clinicName}</p>
          {settings.tagline ? <p className="text-lg text-clay-foreground/80">{settings.tagline}</p> : null}
        </div>
        <div className="relative mx-auto aspect-[4/5] w-full max-w-xs overflow-hidden arch border-[6px] border-b-0 border-clay-foreground/15 shadow-lift">
          <Image
            src={specialty.clinicPhotos.auth.src}
            alt={specialty.clinicPhotos.auth.alt}
            fill
            sizes="20rem"
            className="object-cover"
          />
        </div>
        <ul className="flex flex-col gap-4">
          {REASONS.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-clay-deep/50">
                <Icon className="size-5" aria-hidden />
              </span>
              {text}
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
