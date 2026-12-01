"use client";

import { startTransition, useActionState, useEffect, useRef, type KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, m } from "framer-motion";
import { CheckCheck, SendHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { markThreadRead, sendMessage } from "@/lib/actions/messages";
import type { ActionState } from "@/lib/actions/state";
import type { ThreadMessage } from "@/lib/messages";
import { MESSAGE_MAX_LENGTH } from "@/lib/validators/messages";
import { cn } from "@/lib/utils";

const REFRESH_MS = 8000;

const timeFormat = new Intl.DateTimeFormat("fa-IR", { timeZone: "Asia/Tehran", hour: "2-digit", minute: "2-digit" });
const dayFormat = new Intl.DateTimeFormat("fa-IR", { timeZone: "Asia/Tehran", weekday: "long", day: "numeric", month: "long" });

/**
 * One conversation: bubbles, a composer and a quiet refresh every few seconds
 * while the tab is visible. Opening the thread marks the other side's messages read.
 */
export function MessageThread({
  messages,
  patientProfileId,
  counterpart,
  emptyHint,
}: {
  messages: ThreadMessage[];
  /** Set when the physician writes; patients write to the clinic's physician. */
  patientProfileId?: string;
  counterpart: string;
  emptyHint: string;
}) {
  const router = useRouter();
  const [state, action, pending] = useActionState(sendMessage, null as ActionState);
  const formRef = useRef<HTMLFormElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const handled = useRef<ActionState>(null);
  const unreadFromThem = messages.some((message) => !message.mine && !message.read);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages.length]);

  useEffect(() => {
    if (unreadFromThem) {
      void markThreadRead(patientProfileId);
    }
  }, [unreadFromThem, patientProfileId]);

  useEffect(() => {
    const id = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        router.refresh();
      }
    }, REFRESH_MS);
    return () => window.clearInterval(id);
  }, [router]);

  useEffect(() => {
    if (state?.ok && handled.current !== state) {
      handled.current = state;
      formRef.current?.reset();
    }
  }, [state]);

  const submit = () => {
    if (!formRef.current || pending) return;
    const formData = new FormData(formRef.current);
    startTransition(() => action(formData));
  };
  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      submit();
    }
  };

  // Day separators: shown above the first message of each calendar day.
  const days = messages.map((message) => dayFormat.format(new Date(message.createdAt)));
  return (
    <div className="flex h-full min-h-[28rem] flex-col overflow-hidden rounded-[2rem] border border-border bg-card">
      <header className="flex items-center gap-3 border-b border-border px-5 py-4">
        <span className="grid size-10 place-items-center rounded-full bg-secondary font-display text-lg text-secondary-foreground">
          {Array.from(counterpart)[0] ?? "؟"}
        </span>
        <p className="font-display text-xl font-semibold">{counterpart}</p>
      </header>

      <div className="flex-1 space-y-2 overflow-y-auto bg-band px-4 py-5" aria-live="polite">
        {messages.length === 0 ? <p className="py-16 text-center text-muted-foreground">{emptyHint}</p> : null}
        <AnimatePresence initial={false}>
          {messages.map((message, index) => {
            const day = days[index];
            const showDay = index === 0 || day !== days[index - 1];
            return (
              <m.div key={message.id} layout="position" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
                {showDay ? (
                  <p className="my-3 text-center text-xs text-muted-foreground">
                    <span className="rounded-full bg-background px-3 py-1">{day}</span>
                  </p>
                ) : null}
                <div className={cn("flex", message.mine ? "justify-end" : "justify-start")}>
                  <div
                    className={cn(
                      "max-w-[80%] rounded-3xl px-4 py-2.5 shadow-soft",
                      message.mine ? "rounded-ee-md bg-primary text-primary-foreground" : "rounded-es-md bg-card text-card-foreground",
                    )}
                  >
                    <p dir="auto" className="whitespace-pre-wrap break-words leading-7">{message.body}</p>
                    <p className={cn("mt-1 flex items-center gap-1 text-[0.7rem]", message.mine ? "justify-end text-primary-foreground/75" : "text-muted-foreground")}>
                      {timeFormat.format(new Date(message.createdAt))}
                      {message.mine && message.read ? <CheckCheck className="size-3.5" aria-label="خوانده شد" /> : null}
                    </p>
                  </div>
                </div>
              </m.div>
            );
          })}
        </AnimatePresence>
        <div ref={endRef} />
      </div>

      <form
        ref={formRef}
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
        className="flex flex-col gap-2 border-t border-border p-3"
      >
        {patientProfileId ? <input type="hidden" name="patientProfileId" value={patientProfileId} /> : null}
        <div className="flex items-end gap-2">
          <Textarea
            name="body"
            required
            rows={1}
            maxLength={MESSAGE_MAX_LENGTH}
            placeholder="پیام خود را بنویسید…"
            aria-label="متن پیام"
            onKeyDown={onKeyDown}
            className="max-h-40 min-h-11"
          />
          <Button type="submit" size="icon-lg" disabled={pending} aria-label="ارسال">
            <SendHorizontal className="rotate-180" aria-hidden />
          </Button>
        </div>
        {state?.ok === false ? (
          <p role="alert" className="text-sm text-destructive">
            {state.error}
          </p>
        ) : (
          <p className="text-xs text-muted-foreground">برای ارسال سریع Ctrl + Enter. در موارد اورژانسی با ۱۱۵ تماس بگیرید.</p>
        )}
      </form>
    </div>
  );
}
