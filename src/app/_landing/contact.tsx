import type { ReactNode } from "react";
import Link from "next/link";
import { CalendarHeart, Mail, MapPin, Navigation, Phone } from "lucide-react";
import { TileDivider } from "@/branding/tile-star";
import { siteShellClass } from "@/components/layout/site-shell";
import { ArchReveal } from "@/components/motion/arch-reveal";
import { Reveal } from "@/components/motion/reveal";
import { SocialLinks } from "@/components/site/social-links";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { SectionHeading } from "./section-heading";
import type { LandingData } from "./types";

/** A drawn neighbourhood, not a real map: it frames the address without tracking anyone. */
function MapArt() {
  return (
    <svg viewBox="0 0 400 320" className="absolute inset-0 size-full" aria-hidden>
      <rect width="400" height="320" fill="var(--secondary)" />
      <path d="M-10 230 C 80 200 140 260 230 236 S 360 170 410 190" fill="none" stroke="var(--tile)" strokeOpacity="0.35" strokeWidth="18" strokeLinecap="round" />
      <g stroke="var(--card)" strokeWidth="9" strokeLinecap="round">
        <path d="M0 96 H400" />
        <path d="M0 164 L400 140" />
        <path d="M120 0 V320" />
        <path d="M268 0 L290 320" />
      </g>
      <g stroke="var(--card)" strokeOpacity="0.7" strokeWidth="4" strokeLinecap="round">
        <path d="M0 40 H400 M0 290 H400 M44 0 V320 M196 0 V320 M352 0 V320" />
      </g>
      <g fill="var(--primary)" fillOpacity="0.12">
        <rect x="134" y="104" width="52" height="30" rx="4" />
        <rect x="206" y="40" width="50" height="46" rx="4" />
        <rect x="300" y="160" width="40" height="60" rx="4" />
        <rect x="56" y="180" width="52" height="40" rx="4" />
      </g>
      <circle cx="200" cy="200" r="34" fill="var(--primary)" fillOpacity="0.15" className="origin-[200px_200px] animate-ping motion-reduce:animate-none [animation-duration:2.6s]" />
      <path d="M200 162c-14 0-25 11-25 25 0 19 25 43 25 43s25-24 25-43c0-14-11-25-25-25Z" fill="var(--primary)" />
      <circle cx="200" cy="187" r="9" fill="var(--primary-foreground)" />
    </svg>
  );
}

function ContactRow({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <li className="flex items-start gap-4 border-b border-border py-5 last:border-b-0">
      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-secondary text-primary">{icon}</span>
      <div className="flex min-w-0 flex-col gap-0.5 pt-1.5">{children}</div>
    </li>
  );
}

export function ContactSection({ data }: { data: LandingData }) {
  const { settings, physicianView } = data;
  const bookingOpen = settings.modules.booking && data.services.length > 0 && !physicianView;
  const address = [settings.city, settings.address].filter(Boolean).join("، ");

  return (
    <section id="contact" aria-labelledby="contact-title" className="scroll-mt-20 pt-24 lg:pt-28">
      <div className={cn(siteShellClass, "grid gap-12 lg:grid-cols-12 lg:gap-16")}>
        <div className="flex flex-col gap-8 lg:col-span-5">
          <SectionHeading id="contact-title" title="تماس و نشانی" />
          <Reveal as="div">
            <ul className="flex flex-col">
              {address ? (
                <ContactRow icon={<MapPin className="size-5" aria-hidden />}>
                  <span className="text-sm text-muted-foreground">نشانی مطب</span>
                  <span className="text-lg">{address}</span>
                </ContactRow>
              ) : null}
              {settings.phones.length > 0 ? (
                <ContactRow icon={<Phone className="size-5" aria-hidden />}>
                  <span className="text-sm text-muted-foreground">تلفن</span>
                  {settings.phones.map((phone) => (
                    <a
                      key={phone}
                      href={`tel:${phone.replace(/\s/g, "")}`}
                      dir="ltr"
                      className="tabular self-end text-lg hover:text-primary sm:self-start"
                    >
                      {phone}
                    </a>
                  ))}
                </ContactRow>
              ) : null}
              {settings.email ? (
                <ContactRow icon={<Mail className="size-5" aria-hidden />}>
                  <span className="text-sm text-muted-foreground">ایمیل</span>
                  <a href={`mailto:${settings.email}`} dir="ltr" lang="en" className="self-end truncate text-lg hover:text-primary sm:self-start">
                    {settings.email}
                  </a>
                </ContactRow>
              ) : null}
            </ul>
          </Reveal>
          <SocialLinks social={settings.social} className="text-primary" />
        </div>

        <div className="lg:col-span-7">
          <ArchReveal className="relative aspect-[5/4] w-full overflow-hidden arch-soft border border-border shadow-soft">
            <MapArt />
            {settings.mapUrl ? (
              <Button asChild className="absolute bottom-6 start-1/2 translate-x-1/2 shadow-lift">
                <a href={settings.mapUrl} target="_blank" rel="noopener noreferrer">
                  <Navigation aria-hidden />
                  مسیریابی تا مطب
                </a>
              </Button>
            ) : null}
          </ArchReveal>
        </div>
      </div>

      {bookingOpen ? (
        <div className={cn(siteShellClass, "py-24 lg:py-28")}>
          <Reveal className="relative isolate flex flex-col items-center gap-6 overflow-hidden rounded-[2.5rem] bg-brand-gradient px-6 py-16 text-center text-clay-foreground shadow-glow sm:px-12">
            <div aria-hidden className="absolute inset-0 -z-10 bg-dots-light mask-fade" />
            <TileDivider className="text-clay-muted" />
            <h2 className="text-title max-w-[18ch]">برای گفت‌وگو آماده‌اید؟</h2>
            <p className="max-w-[48ch] text-lg text-clay-foreground/85">
              یک خدمت را انتخاب کنید و بازه‌ای را که برایتان مناسب است درخواست بدهید.
            </p>
            <Button asChild size="lg" variant="clay">
              <Link href="#services">
                <CalendarHeart aria-hidden />
                انتخاب خدمت و رزرو
              </Link>
            </Button>
          </Reveal>
        </div>
      ) : (
        <div className="h-24 lg:h-28" />
      )}
    </section>
  );
}
