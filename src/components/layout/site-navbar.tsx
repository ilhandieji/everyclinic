"use client";

import { useCallback, useState, useSyncExternalStore, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { AnimatePresence, m, useMotionValueEvent, useScroll } from "framer-motion";
import { Dialog, Popover } from "radix-ui";
import { CalendarHeart, CircleUser, LogIn, Menu, Moon, Sun, UserPlus, X } from "lucide-react";
import { LogoMark } from "@/branding/logo-mark";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { useAuthOverlay } from "@/components/auth/auth-overlay";
import { UnreadHint } from "@/components/layout/count-badge";
import { NotificationCenter } from "@/components/layout/notification-center";
import { NotificationLive } from "@/components/layout/notification-live";
import { ServiceNavSearch } from "@/components/layout/service-nav-search";
import { siteNavShellClass } from "@/components/layout/site-shell";
import { useAppTheme } from "@/components/providers/theme-provider";
import { Button } from "@/components/ui/button";
import { emptyNotificationSummary, type NotificationSummary } from "@/lib/notification-types";
import { cn } from "@/lib/utils";

function useClientReady() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

const iconButtonClass =
  "size-10 shrink-0 text-muted-foreground hover:bg-secondary hover:text-foreground data-[state=open]:bg-secondary data-[state=open]:text-foreground";

type NavItem = { href: string; label: string; active: boolean; badge?: ReactNode };

function DesktopLink({ item }: { item: NavItem }) {
  return (
    <Link
      href={item.href}
      aria-current={item.active ? "page" : undefined}
      className={cn(
        "focus-ring relative inline-flex min-h-10 items-center gap-1.5 rounded-full px-3.5 text-[0.95rem] outline-none transition-colors",
        item.active ? "font-semibold text-foreground" : "text-muted-foreground hover:text-foreground",
      )}
    >
      {item.active ? (
        <m.span
          layoutId="nav-active"
          className="absolute inset-0 -z-10 rounded-full bg-secondary"
          transition={{ type: "spring", stiffness: 380, damping: 32 }}
        />
      ) : null}
      {item.label}
      {item.badge}
    </Link>
  );
}

function AccountMenu({ email }: { email: string }) {
  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <Button type="button" variant="ghost" size="icon" className={iconButtonClass} aria-label="حساب کاربری">
          <CircleUser aria-hidden />
        </Button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          side="bottom"
          align="end"
          sideOffset={10}
          collisionPadding={12}
          className="z-[60] flex w-64 flex-col gap-3 rounded-2xl border border-border bg-popover p-3 text-popover-foreground shadow-lift outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95"
        >
          <p dir="ltr" lang="en" className="truncate text-xs text-muted-foreground">
            {email}
          </p>
          <SignOutButton />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

function GuestMenu({ onLogin, onRegister }: { onLogin: () => void; onRegister: () => void }) {
  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <Button type="button" variant="ghost" size="icon" className={iconButtonClass} aria-label="ورود یا ثبت‌نام">
          <UserPlus aria-hidden />
        </Button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          side="bottom"
          align="end"
          sideOffset={10}
          collisionPadding={12}
          className="z-[60] flex w-48 flex-col gap-1.5 rounded-2xl border border-border bg-popover p-2 text-popover-foreground shadow-lift outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95"
          onOpenAutoFocus={(event) => event.preventDefault()}
        >
          <Popover.Close asChild>
            <Button type="button" variant="outline" size="sm" className="w-full justify-start" onClick={onLogin}>
              <LogIn aria-hidden />
              ورود
            </Button>
          </Popover.Close>
          <Popover.Close asChild>
            <Button type="button" size="sm" className="w-full justify-start" onClick={onRegister}>
              <UserPlus aria-hidden />
              ثبت‌نام
            </Button>
          </Popover.Close>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

function MobileMenu({
  items,
  bookHref,
  showBook,
  serviceSearch,
}: {
  items: NavItem[];
  bookHref: string;
  showBook: boolean;
  serviceSearch: boolean;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <Button type="button" size="icon" variant="ghost" className={cn(iconButtonClass, "lg:hidden")}>
          <Menu aria-hidden />
          <span className="sr-only">باز کردن منو</span>
        </Button>
      </Dialog.Trigger>
      <AnimatePresence>
        {open ? (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild forceMount>
              <m.div
                className="fixed inset-0 z-[70] bg-ink/40 backdrop-blur-[2px]"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              />
            </Dialog.Overlay>
            <Dialog.Content asChild forceMount>
              <m.div
                className="fixed inset-x-3 top-3 z-[71] flex max-h-[calc(100dvh-1.5rem)] flex-col gap-1 overflow-y-auto rounded-3xl border border-border bg-background p-4 shadow-lift outline-none"
                initial={{ opacity: 0, y: -24, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -16, scale: 0.98 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="mb-2 flex items-center justify-between">
                  <Dialog.Title className="font-display text-2xl font-semibold">منو</Dialog.Title>
                  <Dialog.Close asChild>
                    <Button type="button" size="icon" variant="ghost" className={iconButtonClass}>
                      <X aria-hidden />
                      <span className="sr-only">بستن منو</span>
                    </Button>
                  </Dialog.Close>
                </div>
                <Dialog.Description className="sr-only">پیوندهای اصلی سایت</Dialog.Description>
                {items.map((item, index) => (
                  <m.div
                    key={item.href}
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.06 * index + 0.1, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <Link
                      href={item.href}
                      aria-current={item.active ? "page" : undefined}
                      onClick={() => setOpen(false)}
                      className={cn(
                        "focus-ring flex min-h-12 items-center justify-between rounded-2xl px-4 font-display text-xl outline-none",
                        item.active ? "bg-secondary font-semibold text-secondary-foreground" : "hover:bg-muted",
                      )}
                    >
                      <span className="inline-flex items-center gap-2">
                        {item.label}
                        {item.badge}
                      </span>
                    </Link>
                  </m.div>
                ))}
                {serviceSearch ? (
                  <div className="py-2">
                    <ServiceNavSearch />
                  </div>
                ) : null}
                {showBook ? (
                  <Button asChild size="lg" variant="gradient" className="mt-2">
                    <Link href={bookHref} onClick={() => setOpen(false)}>
                      <CalendarHeart aria-hidden />
                      رزرو نوبت
                    </Link>
                  </Button>
                ) : null}
              </m.div>
            </Dialog.Content>
          </Dialog.Portal>
        ) : null}
      </AnimatePresence>
    </Dialog.Root>
  );
}

export function SiteNavbar({
  brand,
  tagline,
  physician,
  patient,
  showServices,
  serviceSearch,
  bookingEnabled,
  careEnabled,
  messagingEnabled,
}: {
  brand: string;
  tagline: string | null;
  physician: boolean;
  patient: boolean;
  showServices: boolean;
  serviceSearch: boolean;
  bookingEnabled: boolean;
  careEnabled: boolean;
  messagingEnabled: boolean;
}) {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const clientReady = useClientReady();
  const { theme, toggleTheme } = useAppTheme();
  const { openAuth } = useAuthOverlay();
  const signedIn = clientReady && Boolean(session?.user?.email) && !session?.error;
  const [summary, setSummary] = useState<NotificationSummary>(emptyNotificationSummary);
  const onSummary = useCallback((next: NotificationSummary) => setSummary(next), []);

  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  useMotionValueEvent(scrollY, "change", (value) => setScrolled(value > 12));

  const homeActive = pathname === "/";
  const bookHref = homeActive ? "/#services" : "/services";
  const starts = (prefix: string) => pathname === prefix || pathname.startsWith(`${prefix}/`);

  const items: NavItem[] = [{ href: "/", label: "خانه", active: homeActive }];
  if (showServices) {
    items.push({ href: "/services", label: "خدمات", active: starts("/services") });
  }
  if (patient) {
    items.push(
      {
        href: "/requests",
        label: "نوبت‌ها",
        active: starts("/requests"),
        badge: <UnreadHint count={summary.unreadServiceRequest} label="اعلان خوانده‌نشدهٔ درخواست" />,
      },
    );
    if (messagingEnabled) {
      items.push({
        href: "/messages",
        label: "پیام‌ها",
        active: starts("/messages"),
        badge: <UnreadHint count={summary.unreadMessages} label="پیام خوانده‌نشده" />,
      });
    }
    if (careEnabled) {
      items.push({
        href: "/care",
        label: "پرونده",
        active: starts("/care"),
        badge: <UnreadHint count={summary.unreadCare} label="اعلان خوانده‌نشدهٔ پرونده" />,
      });
    }
  }
  if (physician) {
    items.push(
      { href: "/manage", label: "مدیریت", active: pathname === "/manage" || starts("/manage/profile") || starts("/manage/patients") || starts("/manage/services") },
      { href: "/manage/schedule", label: "زمان‌بندی", active: starts("/manage/schedule") },
      {
        href: "/manage/requests",
        label: "درخواست‌ها",
        active: starts("/manage/requests"),
        badge: <UnreadHint count={summary.unreadServiceRequest} label="اعلان خوانده‌نشدهٔ درخواست" />,
      },
    );
  }
  const showBook = !physician && showServices && bookingEnabled;

  return (
    <header
      className={cn(
        "sticky top-0 z-50 transition-[background-color,box-shadow,border-color] duration-500 ease-out-expo",
        scrolled
          ? "border-b border-border/70 bg-background/85 shadow-soft backdrop-blur-md"
          : "border-b border-transparent bg-background",
      )}
    >
      <NotificationLive onSummary={onSummary} />
      <nav
        className={cn(
          siteNavShellClass,
          "flex items-center justify-between gap-3 transition-[padding] duration-500 ease-out-expo",
          scrolled ? "py-2" : "py-3.5",
        )}
        aria-label="ناوبری اصلی"
      >
        <Link
          href="/"
          aria-current={homeActive ? "page" : undefined}
          className="focus-ring flex min-w-0 items-center gap-3 rounded-2xl outline-none"
        >
          <LogoMark name={brand} className={cn("transition-[width,height] duration-500", scrolled ? "size-9" : "size-11")} />
          <span className="flex min-w-0 flex-col">
            <span className="truncate font-display text-xl leading-tight font-semibold text-foreground">{brand}</span>
            {tagline ? (
              <span className="hidden truncate text-xs text-muted-foreground sm:block">{tagline}</span>
            ) : null}
          </span>
        </Link>

        <div className="isolate hidden items-center gap-0.5 lg:flex">
          {items.map((item) => (
            <DesktopLink key={item.href} item={item} />
          ))}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {serviceSearch ? <ServiceNavSearch className="hidden w-56 xl:block" /> : null}
          {signedIn ? <NotificationCenter summary={summary} onSummary={onSummary} /> : null}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className={iconButtonClass}
            aria-label="تغییر حالت روشن و تاریک"
            onClick={() => toggleTheme()}
          >
            {clientReady && theme === "dark" ? <Sun aria-hidden /> : <Moon aria-hidden />}
          </Button>
          {!clientReady || status === "loading" ? (
            <div className="size-10" aria-hidden />
          ) : signedIn ? (
            <AccountMenu email={session?.user.email ?? ""} />
          ) : (
            <GuestMenu onLogin={() => openAuth("login")} onRegister={() => openAuth("register")} />
          )}
          {showBook ? (
            <Button asChild variant="gradient" className="hidden lg:inline-flex">
              <Link href={bookHref}>
                <CalendarHeart aria-hidden />
                رزرو نوبت
              </Link>
            </Button>
          ) : null}
          <MobileMenu items={items} bookHref={bookHref} showBook={showBook} serviceSearch={serviceSearch} />
        </div>
      </nav>
    </header>
  );
}
