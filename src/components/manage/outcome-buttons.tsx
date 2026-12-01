"use client";

import { useTransition } from "react";
import { Check, UserX } from "lucide-react";
import { useToast } from "@/components/providers/toast-provider";
import { Button } from "@/components/ui/button";
import { setRequestOutcome } from "@/lib/actions/requests";

/** Marks an accepted visit as done or missed, in one tap. */
export function OutcomeButtons({ requestId, compact = false }: { requestId: string; compact?: boolean }) {
  const { toast } = useToast();
  const [pending, startTransition] = useTransition();
  const mark = (outcome: "completed" | "no_show") => {
    const formData = new FormData();
    formData.set("id", requestId);
    formData.set("outcome", outcome);
    startTransition(async () => {
      const result = await setRequestOutcome(null, formData);
      toast(result?.ok ? (outcome === "completed" ? "ویزیت انجام‌شده ثبت شد." : "عدم مراجعه ثبت شد.") : result?.ok === false ? result.error : "انجام نشد.");
    });
  };
  return (
    <div className="flex items-center gap-1.5">
      <Button type="button" size={compact ? "xs" : "sm"} variant="outline" disabled={pending} onClick={() => mark("completed")}>
        <Check aria-hidden />
        انجام شد
      </Button>
      <Button type="button" size={compact ? "xs" : "sm"} variant="ghost" className="text-muted-foreground" disabled={pending} onClick={() => mark("no_show")}>
        <UserX aria-hidden />
        نیامد
      </Button>
    </div>
  );
}
