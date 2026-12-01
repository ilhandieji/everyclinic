"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, m } from "framer-motion";
import { Dialog } from "radix-ui";
import {
  CalendarDays,
  Clock3,
  ExternalLink,
  Inbox,
  LayoutDashboard,
  LayoutGrid,
  MessagesSquare,
  Palette,
  PenLine,
  Stethoscope,
  UserRound,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Item = { href: string; label: string; icon: LucideIcon; exact?: boolean };

const GROUPS: { title: string; items: Item[] }[] = [
  {
    title: "کار روزانه",
    items: [
      { href: "/manage", label: "داشبورد", icon: LayoutDashboard, exact: true },
      { href: "/manage/requests", label: "درخواست‌ها", icon: Inbox },
      { href: "/manage/calendar", label: "تقویم", icon: CalendarDays },
      { href: "/manage/schedule", label: "بازه‌های پذیرش", icon: Clock3 },
      { href: "/manage/patients", label: "بیماران", icon: Users },
      { href: "/manage/messages", label: "پیام‌ها", icon: MessagesSquare },
    ],
  },
  {
    title: "سایت",
    items: [
      { href: "/manage/services", label: "خدمات", icon: Stethoscope },
      { href: "/manage/content", label: "محتوای سایت", icon: PenLine },
      { href: "/manage/settings", label: "تنظیمات و ظاهر", icon: Palette },
      { href: "/manage/profile", label: "پروفایل پزشک", icon: UserRound },
    ],
  },
];

const TAB_BAR = ["/manage", "/manage/requests", "/manage/calendar", "/manage/patients"];

function isActive(pathname: string, item: Item) {
  return item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);
}

function NavList({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <div className="flex flex-col gap-7">
      {GROUPS.map((group) => (
        <div key={group.title} className="flex flex-col gap-1">
          <p className="px-3 pb-1 text-xs font-medium text-muted-foreground">{group.title}</p>
          {group.items.map((item) => {
            const active = isActive(pathname, item);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "focus-ring relative flex min-h-11 items-center gap-3 rounded-2xl px-3 text-[0.95rem] outline-none transition-colors",
                  active ? "font-semibold text-secondary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                {active ? (
                  <m.span
                    layoutId={onNavigate ? undefined : "manage-active"}
                    className="absolute inset-0 -z-10 rounded-2xl bg-secondary"
                    transition={{ type: "spring", stiffness: 380, damping: 34 }}
                  />
                ) : null}
                <Icon className="size-[1.15rem]" aria-hidden />
                {item.label}
              </Link>
            );
          })}
        </div>
      ))}
      <Link
        href="/"
        className="flex min-h-11 items-center gap-3 rounded-2xl border border-dashed border-border px-3 text-sm text-muted-foreground hover:border-primary hover:text-primary"
      >
        <ExternalLink className="size-4" aria-hidden />
        مشاهدهٔ سایت عمومی
      </Link>
    </div>
  );
}

/** Desktop sidebar. */
export function ManageSidebar() {
  return (
    <aside className="hidden w-64 shrink-0 lg:block" aria-label="ناوبری پنل">
      <nav className="isolate sticky top-24 py-8">
        <NavList />
      </nav>
    </aside>
  );
}

/** Phone tab bar with the four daily screens, plus the full menu as a sheet. */
export function ManageTabBar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const items = GROUPS.flatMap((group) => group.items).filter((item) => TAB_BAR.includes(item.href));
  return (
    <nav
      aria-label="ناوبری پنل"
      className="fixed inset-x-3 bottom-3 z-40 flex items-center justify-between gap-1 rounded-3xl border border-border bg-background/90 p-1.5 shadow-lift backdrop-blur-md lg:hidden"
    >
      {items.map((item) => {
        const active = isActive(pathname, item);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex min-h-12 flex-1 flex-col items-center justify-center gap-0.5 rounded-2xl text-[0.7rem]",
              active ? "bg-secondary font-semibold text-secondary-foreground" : "text-muted-foreground",
            )}
          >
            <Icon className="size-5" aria-hidden />
            {item.label}
          </Link>
        );
      })}
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Trigger className="flex min-h-12 flex-1 flex-col items-center justify-center gap-0.5 rounded-2xl text-[0.7rem] text-muted-foreground">
          <LayoutGrid className="size-5" aria-hidden />
          بیشتر
        </Dialog.Trigger>
        <AnimatePresence>
          {open ? (
            <Dialog.Portal forceMount>
              <Dialog.Overlay asChild forceMount>
                <m.div className="fixed inset-0 z-[70] bg-ink/40" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
              </Dialog.Overlay>
              <Dialog.Content asChild forceMount>
                <m.div
                  className="fixed inset-x-0 bottom-0 z-[71] max-h-[85dvh] overflow-y-auto rounded-t-[2rem] border-t border-border bg-background p-5 pb-8 outline-none"
                  initial={{ y: "100%" }}
                  animate={{ y: 0 }}
                  exit={{ y: "100%" }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                >
                  <div className="mb-4 flex items-center justify-between">
                    <Dialog.Title className="font-display text-2xl font-semibold">پنل مدیریت</Dialog.Title>
                    <Dialog.Close asChild>
                      <Button type="button" variant="ghost" size="icon" aria-label="بستن">
                        <X aria-hidden />
                      </Button>
                    </Dialog.Close>
                  </div>
                  <Dialog.Description className="sr-only">همهٔ بخش‌های پنل پزشک</Dialog.Description>
                  <NavList onNavigate={() => setOpen(false)} />
                </m.div>
              </Dialog.Content>
            </Dialog.Portal>
          ) : null}
        </AnimatePresence>
      </Dialog.Root>
    </nav>
  );
}
