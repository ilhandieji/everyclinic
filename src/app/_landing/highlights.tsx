import { TileStar } from "@/branding/tile-star";
import { siteShellClass } from "@/components/layout/site-shell";
import { Stagger, StaggerItem } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";
import { faNumber, type LandingData } from "./types";

/** One editorial line of verifiable facts, read straight from the data. */
export function HighlightsSection({ data }: { data: LandingData }) {
  const openDays = data.reception.filter((day) => day.status === "open").length;
  const facts = [
    data.settings.yearsOfExperience ? `${faNumber(data.settings.yearsOfExperience)} سال تجربهٔ بالینی` : null,
    data.services.length > 0 ? `${faNumber(data.services.length)} خدمت تخصصی` : null,
    data.content.credentials.length > 0 ? `${faNumber(data.content.credentials.length)} مدرک و عضویت علمی` : null,
    openDays > 0 ? `پذیرش در ${faNumber(openDays)} روز از این هفته` : null,
    data.settings.city ? `مطب در ${data.settings.city}` : null,
  ].filter((fact): fact is string => fact !== null);

  if (facts.length === 0) {
    return null;
  }

  return (
    <section aria-label="به‌طور خلاصه" className="bg-brand-gradient text-clay-foreground">
      <Stagger
        as="ul"
        className={cn(siteShellClass, "flex flex-wrap items-center justify-center gap-x-6 gap-y-3 py-7 font-display text-xl sm:text-2xl")}
      >
        {facts.map((fact, index) => (
          <StaggerItem as="li" key={fact} className="flex items-center gap-6">
            {index > 0 ? <TileStar className="size-3.5 text-clay-muted" filled /> : null}
            <span>{fact}</span>
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  );
}
