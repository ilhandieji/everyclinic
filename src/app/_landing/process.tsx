import { JourneyIcon, type JourneyIconName } from "@/components/site/service-icon";
import { siteShellClass } from "@/components/layout/site-shell";
import { Reveal } from "@/components/motion/reveal";
import { ScrollLine } from "@/components/motion/scroll-line";
import { cn } from "@/lib/utils";
import { SectionHeading } from "./section-heading";

const STEPS: { icon: JourneyIconName; title: string; body: string }[] = [
  {
    icon: "browse",
    title: "خدمت را انتخاب کنید",
    body: "توضیح، آمادگی‌های لازم و محدودهٔ هزینهٔ هر خدمت در صفحهٔ خودش آمده است.",
  },
  {
    icon: "account",
    title: "وارد شوید یا حساب بسازید",
    body: "ثبت‌نام یک دقیقه طول می‌کشد و درخواست‌ها و پیام‌هایتان در یک جا می‌ماند.",
  },
  {
    icon: "note",
    title: "یک بازهٔ آزاد را درخواست کنید",
    body: "از روزهای پذیرش، بازهٔ مناسب را بردارید و اگر لازم است یادداشتی برای پزشک بنویسید.",
  },
  {
    icon: "status",
    title: "ساعت دقیق اعلام می‌شود",
    body: "پس از پذیرش درخواست، ساعت ویزیت داخل همان بازه برایتان ثبت و اعلان می‌شود.",
  },
];

export function ProcessSection() {
  return (
    <section aria-labelledby="process-title" className="relative isolate overflow-hidden bg-background py-24 lg:py-32">
      <div aria-hidden className="absolute inset-0 -z-10 bg-dots mask-fade opacity-80" />
      <div aria-hidden className="absolute -end-32 top-1/3 -z-10 size-[26rem] rounded-full bg-tile/10 blur-3xl" />
      <div className={cn(siteShellClass, "flex flex-col gap-16")}>
        <SectionHeading
          id="process-title"
          title="از انتخاب تا ویزیت، در چهار قدم"
          lede="ثبت درخواست هنوز نوبت قطعی نیست؛ مطب آن را بررسی می‌کند و نتیجه را به شما خبر می‌دهد."
          align="center"
        />
        <ScrollLine className="mx-auto flex w-full max-w-4xl flex-col gap-12 md:gap-20">
          {STEPS.map((step, index) => (
            <Reveal
              key={step.title}
              as="article"
              className={cn(
                "relative grid grid-cols-[2.75rem_1fr] items-start gap-5 md:grid-cols-2 md:gap-16",
              )}
            >
              <span
                className={cn(
                  "relative z-10 grid size-11 place-items-center rounded-full border border-tile/25 bg-card text-tile shadow-glow md:absolute md:start-1/2 md:top-1 md:translate-x-1/2",
                )}
              >
                <JourneyIcon name={step.icon} className="size-5" strokeWidth={1.8} />
              </span>
              <div
                className={cn(
                  "flex flex-col gap-2",
                  index % 2 === 0 ? "md:col-start-1 md:pe-14 md:text-end" : "md:col-start-2 md:ps-14",
                )}
              >
                <span className="tabular font-display text-lg text-tile">
                  {(index + 1).toLocaleString("fa-IR")} از ۴
                </span>
                <h3 className="text-subtitle">{step.title}</h3>
                <p className="text-muted-foreground">{step.body}</p>
              </div>
            </Reveal>
          ))}
        </ScrollLine>
      </div>
    </section>
  );
}
