import { redirect } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { AccountTabs } from "@/components/layout/account-tabs";
import { SiteLoading, siteShellClass } from "@/components/layout/site-shell";
import { cn } from "@/lib/utils";
import { NotificationCenterPage } from "@/components/layout/notification-center";
import { currentUser } from "@/lib/access";
import { loadNotificationInbox } from "@/lib/notification-inbox";

async function InboxPage() {
  await connection();
  const user = await currentUser();
  if (!user) {
    redirect("/");
  }

  const items = await loadNotificationInbox(100);

  return (
    <>
      <div className={cn(siteShellClass, "pt-10")}>
        <AccountTabs active="notifications" />
      </div>
      <NotificationCenterPage initialItems={items} />
    </>
  );
}

export default function NotificationsPage() {
  return (
    <Suspense
      fallback={<SiteLoading label="در حال بارگذاری اعلان‌ها…" />}
    >
      <InboxPage />
    </Suspense>
  );
}
