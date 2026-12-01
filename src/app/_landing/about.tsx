import Image from "next/image";
import { TileStar } from "@/branding/tile-star";
import { siteShellClass } from "@/components/layout/site-shell";
import { ArchReveal } from "@/components/motion/arch-reveal";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";
import type { LandingData } from "./types";

function paragraphs(text: string | null): string[] {
  return (text ?? "")
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter(Boolean);
}

export function AboutSection({ data }: { data: LandingData }) {
  const { settings, profile, content } = data;
  const body = paragraphs(settings.about ?? profile.bio);
  const photo = profile.photoKey ? `/media/${profile.photoKey}` : "/clinic-room.webp";

  return (
    <section id="about" aria-labelledby="about-title" className="scroll-mt-24 pt-14 pb-24 lg:pt-20 lg:pb-32">
      <div className={cn(siteShellClass, "grid items-start gap-14 lg:grid-cols-12 lg:gap-16")}>
        <div className="lg:sticky lg:top-28 lg:col-span-5">
          <ArchReveal className="relative aspect-[4/5] overflow-hidden arch bg-muted shadow-lift">
            <Image
              src={photo}
              alt={profile.photoKey ? `تصویر ${profile.name}` : "فضای مطب"}
              fill
              sizes="(min-width: 1024px) 32rem, 90vw"
              loading="lazy"
              className="object-cover"
              unoptimized={Boolean(profile.photoKey)}
            />
          </ArchReveal>
          <p className="mt-4 text-center text-sm text-muted-foreground">
            {profile.photoKey ? profile.name : "تصویر نمونهٔ فضای مطب"}
          </p>
        </div>

        <div className="flex flex-col gap-8 lg:col-span-7 lg:pt-10">
          <Reveal as="header" className="flex flex-col gap-3">
            <h2 id="about-title" className="text-title">
              {settings.aboutTitle}
            </h2>
            {profile.name ? (
              <p className="text-subtitle text-primary">
                {profile.name}
                {settings.specialtyTitle ? (
                  <span className="block font-sans text-base font-normal text-muted-foreground">
                    {settings.specialtyTitle}
                  </span>
                ) : null}
              </p>
            ) : null}
          </Reveal>

          {body.length > 0 ? (
            <Reveal className="flex max-w-[62ch] flex-col gap-5 text-lg leading-[2] text-foreground/90">
              {body.map((paragraph) => (
                <p key={paragraph.slice(0, 32)} className="whitespace-pre-line">
                  {paragraph}
                </p>
              ))}
            </Reveal>
          ) : null}

          {content.credentials.length > 0 ? (
            <div className="flex flex-col gap-5 border-t border-border pt-8">
              <h3 className="text-subtitle">سوابق و مدارک</h3>
              <Stagger as="ol" className="flex flex-col">
                {content.credentials.map((item) => (
                  <StaggerItem
                    as="li"
                    key={item.id}
                    className="grid grid-cols-[auto_1fr_auto] items-baseline gap-x-4 border-b border-dashed border-border py-4 last:border-b-0"
                  >
                    <TileStar className="size-4 translate-y-0.5 text-primary" filled />
                    <span className="flex flex-col">
                      <span className="font-medium">{item.title}</span>
                      {item.institution ? (
                        <span className="text-sm text-muted-foreground">{item.institution}</span>
                      ) : null}
                    </span>
                    {item.year ? <span className="tabular font-display text-lg text-primary">{item.year}</span> : null}
                  </StaggerItem>
                ))}
              </Stagger>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
