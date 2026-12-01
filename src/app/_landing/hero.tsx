import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, CalendarHeart, LayoutDashboard } from "lucide-react";
import { HeroIllustration } from "@/branding/hero-illustration";
import { siteShellClass } from "@/components/layout/site-shell";
import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { LandingData } from "./types";

function TodayBadge({ reception }: { reception: LandingData["reception"] }) {
  const today = reception.find((day) => day.today);
  const open = today?.status === "open";
  return (
    <p className="inline-flex max-w-full items-center gap-2.5 rounded-full border border-border/70 bg-card/90 px-4 py-2 text-sm text-foreground shadow-soft backdrop-blur-sm">
      <span className="relative flex size-2.5 shrink-0">
        {open ? (
          <span className="absolute inset-0 animate-ping rounded-full bg-signal-live opacity-70 motion-reduce:animate-none" />
        ) : null}
        <span className={cn("relative size-2.5 rounded-full", open ? "bg-signal-live" : "bg-muted-foreground/50")} />
      </span>
      <span className="truncate">
        {open ? `امروز پذیرش داریم · ${today?.spanLabel ?? ""}` : "امروز پذیرش نداریم"}
      </span>
    </p>
  );
}

/** Last word carries the teal→iris gradient; the rest stays solid ink. */
function GradientTail({ text }: { text: string }) {
  const cut = text.trimEnd().lastIndexOf(" ");
  if (cut <= 0) {
    return <span className="text-gradient">{text}</span>;
  }
  return (
    <>
      {text.slice(0, cut + 1)}
      <span className="text-gradient">{text.slice(cut + 1)}</span>
    </>
  );
}

export function HeroSection({ data }: { data: LandingData }) {
  const { settings, profile, physicianView } = data;
  const bookingOpen = settings.modules.booking && data.services.length > 0;

  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate overflow-hidden bg-aurora text-foreground"
    >
      <div aria-hidden className="absolute inset-0 -z-10 bg-dots mask-fade opacity-70" />
      <div
        aria-hidden
        className="absolute -top-24 end-[8%] -z-10 size-[22rem] rounded-full bg-tile/15 blur-3xl"
      />
      <div className={cn(siteShellClass, "grid items-end gap-12 pt-14 pb-0 lg:grid-cols-12 lg:gap-8 lg:pt-20")}>
        <div className="flex flex-col gap-7 pb-4 lg:col-span-7 lg:pb-24">
          <Reveal>
            <h1 id="hero-title" className="text-display max-w-[14ch]">
              <GradientTail text={settings.heroTitle} />
            </h1>
          </Reveal>
          {settings.heroSubtitle ? (
            <Reveal delay={0.16}>
              <p className="max-w-[46ch] text-lg leading-[1.9] text-muted-foreground sm:text-xl">
                {settings.heroSubtitle}
              </p>
            </Reveal>
          ) : null}
          <Reveal delay={0.24} className="flex flex-wrap items-center gap-3">
            {physicianView ? (
              <Button asChild size="lg" variant="gradient">
                <Link href="/manage">
                  <LayoutDashboard aria-hidden />
                  پنل مدیریت
                </Link>
              </Button>
            ) : bookingOpen ? (
              <Button asChild size="lg" variant="gradient">
                <Link href="#services">
                  <CalendarHeart aria-hidden />
                  رزرو نوبت
                </Link>
              </Button>
            ) : null}
            <Button asChild size="lg" variant="outline">
              <Link href="#about">
                آشنایی با پزشک
                <ArrowLeft aria-hidden />
              </Link>
            </Button>
          </Reveal>
        </div>

        <div className="relative mx-auto w-full max-w-[26rem] lg:col-span-5 lg:max-w-none">
          <div className="relative aspect-[4/5] w-full overflow-hidden arch border-[6px] border-b-0 border-card shadow-glow ring-1 ring-tile/15">
            {profile.photoKey ? (
              <>
                <Image
                  src={`/media/${profile.photoKey}`}
                  alt={profile.name ? `تصویر ${profile.name}` : "تصویر پزشک"}
                  fill
                  priority
                  sizes="(min-width: 1024px) 30rem, 90vw"
                  className="object-cover object-top"
                  unoptimized
                />
                <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-tile-deep/35 to-transparent" />
              </>
            ) : (
              <HeroIllustration />
            )}
            <div className="absolute inset-x-0 top-[11%] flex justify-center px-[14%]">
              <TodayBadge reception={data.reception} />
            </div>
          </div>
          {profile.name ? (
            <Reveal
              delay={0.5}
              className="absolute bottom-8 -start-4 max-w-[17rem] rounded-2xl border border-border/70 bg-card/95 p-4 text-foreground shadow-lift backdrop-blur sm:-start-10"
            >
              <p className="font-display text-xl leading-snug font-semibold">{profile.name}</p>
              {settings.specialtyTitle ? (
                <p className="text-sm text-muted-foreground">{settings.specialtyTitle}</p>
              ) : null}
            </Reveal>
          ) : null}
        </div>
      </div>
    </section>
  );
}
