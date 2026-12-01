import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { siteShellClass } from "@/components/layout/site-shell";
import { MessageThread } from "@/components/messages/message-thread";
import { NativeSelect } from "@/components/manage/native-select";
import { Button } from "@/components/ui/button";
import { currentPhysician } from "@/lib/access";
import { loadPhysicianInbox, loadThread, patientLinkedToPhysician } from "@/lib/messages";
import { loadWalkInOptions } from "@/lib/physician-schedule";
import prisma from "@/lib/prisma";
import { displayPatientName } from "@/lib/patient-name";
import { loadSiteSettings } from "@/lib/site-settings";
import { formatFaDate } from "@/lib/tehran";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "پیام‌ها" };

async function Inbox({ searchParams }: { searchParams: Promise<{ patient?: string }> }) {
  await connection();
  const physician = await currentPhysician();
  if (!physician) {
    redirect("/");
  }
  const selectedId = ((await searchParams).patient ?? "").slice(0, 64);
  const [settings, inbox, options] = await Promise.all([
    loadSiteSettings(),
    loadPhysicianInbox(physician),
    loadWalkInOptions(physician.id),
  ]);
  const selected = selectedId && (await patientLinkedToPhysician(selectedId, physician.id)) ? selectedId : null;
  const [messages, selectedPatient] = selected
    ? await Promise.all([
        loadThread(physician.id, selected, physician.userId),
        prisma.patientProfile.findUnique({ where: { id: selected }, select: { user: { select: { name: true } } } }),
      ])
    : [[], null];

  return (
    <div className={cn(siteShellClass, "flex flex-col gap-6 py-10")}>
      <PageHeader title="پیام‌ها" lede={settings.modules.messaging ? "گفت‌وگو با بیماران" : "پیام‌رسانی در تنظیمات خاموش است؛ بیماران نمی‌توانند پیام بفرستند."} />
      <div className="grid gap-5 xl:grid-cols-[20rem_1fr]">
        <aside className={cn("flex flex-col gap-3 self-start rounded-2xl border border-border bg-card p-3", selected && "hidden xl:flex")}>
          <form className="flex gap-2" action="/manage/messages">
            <NativeSelect name="patient" defaultValue="" aria-label="شروع گفت‌وگو با بیمار">
              <option value="" disabled>گفت‌وگوی تازه با…</option>
              {options.patients.map((patient) => (
                <option key={patient.id} value={patient.id}>{patient.name}</option>
              ))}
            </NativeSelect>
            <Button type="submit" variant="outline">باز کن</Button>
          </form>
          {inbox.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border p-6 text-center text-muted-foreground">هنوز پیامی رد و بدل نشده است.</p>
          ) : (
            <ul className="flex flex-col gap-1.5">
              {inbox.map((conversation) => (
                <li key={conversation.id}>
                  <Link
                    href={`/manage/messages?patient=${conversation.patientProfileId}`}
                    aria-current={conversation.patientProfileId === selected ? "page" : undefined}
                    className={cn(
                      "focus-ring flex flex-col gap-1 rounded-xl border px-3 py-2.5 transition-colors",
                      conversation.patientProfileId === selected ? "border-primary/40 bg-secondary" : "border-transparent hover:bg-muted",
                    )}
                  >
                    <span className="flex items-center justify-between gap-2">
                      <span className="truncate font-medium">{conversation.patientName}</span>
                      {conversation.unread > 0 ? (
                        <span className="grid min-w-6 place-items-center rounded-full bg-primary px-1.5 text-xs text-primary-foreground">
                          {conversation.unread.toLocaleString("fa-IR")}
                        </span>
                      ) : (
                        <span className="text-xs text-muted-foreground">{formatFaDate(conversation.lastMessageAt)}</span>
                      )}
                    </span>
                    <span dir="auto" className="truncate text-sm text-muted-foreground">
                      {conversation.lastFromMe ? "شما: " : ""}
                      {conversation.preview}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </aside>
        <section className={cn(!selected && "hidden xl:block")}>
          {selected ? (
            <div className="flex flex-col gap-3">
              <Button asChild variant="ghost" size="sm" className="self-start xl:hidden">
                <Link href="/manage/messages">
                  <ArrowRight aria-hidden />
                  همهٔ گفت‌وگوها
                </Link>
              </Button>
              <MessageThread
                messages={messages}
                patientProfileId={selected}
                counterpart={displayPatientName(selectedPatient?.user.name)}
                emptyHint="اولین پیام را بنویسید."
              />
              <Link href={`/manage/patients/${selected}`} className="self-start text-sm text-primary hover:underline">
                مشاهدهٔ پروندهٔ بیمار
              </Link>
            </div>
          ) : (
            <div className="grid h-full min-h-[28rem] place-items-center rounded-2xl border border-dashed border-border bg-card/50 text-muted-foreground">
              یک گفت‌وگو را انتخاب کنید.
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default function ManageMessagesPage({ searchParams }: { searchParams: Promise<{ patient?: string }> }) {
  return (
    <Suspense fallback={<div className={cn(siteShellClass, "py-10 text-muted-foreground")}>در حال بارگذاری پیام‌ها…</div>}>
      <Inbox searchParams={searchParams} />
    </Suspense>
  );
}
