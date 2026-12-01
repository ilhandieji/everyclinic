import Link from "next/link";
import { connection } from "next/server";
import { LogoMark } from "@/branding/logo-mark";
import { TilePattern } from "@/branding/tile-star";
import { siteShellClass } from "@/components/layout/site-shell";
import { SocialLinks } from "@/components/site/social-links";
import { loadSiteSettings } from "@/lib/site-settings";
import { cn } from "@/lib/utils";

const persianYear = new Intl.DateTimeFormat("fa-IR-u-ca-persian", { year: "numeric" });

const LINKS = [
  { href: "/", label: "خانه" },
  { href: "/services", label: "خدمات" },
  { href: "/#about", label: "دربارهٔ پزشک" },
  { href: "/#faq", label: "پرسش‌های متداول" },
  { href: "/#contact", label: "تماس" },
];

export async function SiteFooter() {
  // The copyright year reads the clock, so render at request time.
  await connection();
  const settings = await loadSiteSettings();
  const address = [settings.city, settings.address].filter(Boolean).join("، ");
  return (
    <footer className="relative isolate overflow-hidden bg-ink-gradient text-ink-foreground">
      <TilePattern className="text-ink-foreground opacity-[0.04]" id="footer-tiles" />
      <div className={cn(siteShellClass, "grid gap-12 py-16 md:grid-cols-12")}>
        <div className="flex flex-col gap-5 md:col-span-5">
          <div className="flex items-center gap-3">
            <LogoMark name={settings.clinicName} className="size-12" />
            <div>
              <p className="font-display text-2xl font-semibold">{settings.clinicName}</p>
              {settings.tagline ? <p className="text-sm text-ink-muted">{settings.tagline}</p> : null}
            </div>
          </div>
          {address ? <p className="max-w-[40ch] text-ink-muted">{address}</p> : null}
          <SocialLinks social={settings.social} className="text-ink-foreground" />
        </div>
        <nav aria-label="پیوندهای پایین صفحه" className="md:col-span-3">
          <ul className="flex flex-col gap-2.5">
            {LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-ink-muted transition-colors hover:text-ink-foreground">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex flex-col gap-2.5 md:col-span-4">
          {settings.phones.map((phone) => (
            <a key={phone} href={`tel:${phone.replace(/\s/g, "")}`} dir="ltr" lang="en" className="tabular self-start text-xl font-medium">
              {phone}
            </a>
          ))}
          {settings.email ? (
            <a href={`mailto:${settings.email}`} dir="ltr" lang="en" className="self-start text-ink-muted hover:text-ink-foreground">
              {settings.email}
            </a>
          ) : null}
        </div>
      </div>
      <div className="border-t border-ink-foreground/10">
        <p className={cn(siteShellClass, "py-5 text-sm text-ink-muted")}>
          © {persianYear.format(new Date())} {settings.clinicName}. اطلاعات این سایت جایگزین ویزیت پزشک نیست.
        </p>
      </div>
    </footer>
  );
}
