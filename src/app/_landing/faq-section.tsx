import { siteShellClass } from "@/components/layout/site-shell";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";
import { FaqList } from "./faq";
import { SectionHeading } from "./section-heading";
import type { LandingData } from "./types";

export function FaqSection({ data }: { data: LandingData }) {
  const items = data.content.faq;
  if (items.length === 0) {
    return null;
  }
  return (
    <section id="faq" aria-labelledby="faq-title" className="relative isolate scroll-mt-20 bg-aurora-soft py-24 lg:py-28">
      <div className={cn(siteShellClass, "grid gap-12 lg:grid-cols-12")}>
        <div className="lg:col-span-4">
          <SectionHeading id="faq-title" title="پرسش‌های متداول" lede="اگر پاسخ پرسشتان اینجا نیست، با مطب تماس بگیرید." />
        </div>
        <Reveal className="lg:col-span-8">
          <FaqList items={items.map(({ id, question, answer }) => ({ id, question, answer }))} />
        </Reveal>
      </div>
    </section>
  );
}
