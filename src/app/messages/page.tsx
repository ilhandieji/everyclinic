import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { AccountTabs } from "@/components/layout/account-tabs";
import { PageHeader } from "@/components/layout/page-header";
import { SiteLoading, SiteShell } from "@/components/layout/site-shell";
import { MessageThread } from "@/components/messages/message-thread";
import { currentPatient, currentPhysician } from "@/lib/access";
import { loadThread, patientLinkedToPhysician } from "@/lib/messages";
import { findPublicPhysician } from "@/lib/physician-site";
import { loadSiteSettings } from "@/lib/site-settings";

export const metadata: Metadata = { title: "پیام‌ها" };

async function PatientMessages() {
  await connection();
  if (await currentPhysician()) {
    redirect("/manage/messages");
  }
  const patient = await currentPatient();
  if (!patient) {
    redirect("/login?callbackUrl=/messages");
  }
  const [settings, physician] = await Promise.all([loadSiteSettings(), findPublicPhysician({ id: true, displayName: true })]);
  const name = physician?.displayName ?? "پزشک";

  let body;
  if (!settings.modules.messaging || !physician) {
    body = <p className="rounded-3xl border border-dashed border-border p-8 text-center text-muted-foreground">پیام‌رسانی در حال حاضر فعال نیست.</p>;
  } else if (!(await patientLinkedToPhysician(patient.id, physician.id))) {
    body = (
      <p className="rounded-3xl border border-dashed border-border p-8 text-center text-muted-foreground">
        پس از ثبت اولین درخواست رزرو می‌توانید به مطب پیام بدهید.
      </p>
    );
  } else {
    const messages = await loadThread(physician.id, patient.id, patient.userId);
    body = <MessageThread messages={messages} counterpart={name} emptyHint="پرسش غیرفوری خود را برای مطب بنویسید." />;
  }

  return (
    <SiteShell className="flex flex-col gap-6">
      <AccountTabs active="messages" />
      <PageHeader title="پیام‌ها" lede="گفت‌وگوی متنی با مطب؛ برای موارد فوری تماس بگیرید." />
      <div className="mx-auto w-full max-w-3xl">{body}</div>
    </SiteShell>
  );
}

export default function MessagesPage() {
  return (
    <Suspense fallback={<SiteLoading label="در حال بارگذاری پیام‌ها…" />}>
      <PatientMessages />
    </Suspense>
  );
}
