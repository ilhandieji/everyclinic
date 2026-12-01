import Link from "next/link";
import { Bell, CalendarCheck2, FileHeart, MessagesSquare } from "lucide-react";
import { currentPatient } from "@/lib/access";
import { loadSiteSettings } from "@/lib/site-settings";
import { cn } from "@/lib/utils";

type AccountTab = "requests" | "messages" | "care" | "notifications";

/** The patient's own area: one row of tabs shared by their four pages. Hidden for others. */
export async function AccountTabs({ active }: { active: AccountTab }) {
  const [patient, settings] = await Promise.all([currentPatient(), loadSiteSettings()]);
  if (!patient) {
    return null;
  }
  const tabs = [
    { key: "requests", href: "/requests", label: "نوبت‌ها", icon: CalendarCheck2, show: true },
    { key: "messages", href: "/messages", label: "پیام‌ها", icon: MessagesSquare, show: settings.modules.messaging },
    { key: "care", href: "/care", label: "پرونده", icon: FileHeart, show: settings.modules.careRecords },
    { key: "notifications", href: "/notifications", label: "اعلان‌ها", icon: Bell, show: true },
  ].filter((tab) => tab.show);
  return (
    <nav aria-label="حساب کاربری" className="-mx-1 flex gap-1 overflow-x-auto rounded-full bg-muted p-1 sm:self-start">
      {tabs.map(({ key, href, label, icon: Icon }) => (
        <Link
          key={key}
          href={href}
          aria-current={active === key ? "page" : undefined}
          className={cn(
            "flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm transition-colors",
            active === key ? "bg-background font-semibold text-foreground shadow-soft" : "text-muted-foreground hover:text-foreground",
          )}
        >
          <Icon className="size-4" aria-hidden />
          {label}
        </Link>
      ))}
    </nav>
  );
}
