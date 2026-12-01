"use client";

import { useActionState } from "react";
import { useAuthOverlay } from "@/components/auth/auth-overlay";
import { createServiceRequest } from "@/lib/actions/requests";
import { CancelRequestForm } from "@/components/site/cancel-request-form";
import type { ActionState } from "@/lib/actions/state";
import { StatusBadge, type RequestStatus } from "@/components/site/status-badge";
import { Button } from "@/components/ui/button";
import { BookingWindowPicker } from "@/components/site/booking-window-picker";
import type { PublicBookingDay } from "@/lib/booking-availability";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";

export function RequestPanel({
  serviceId,
  signedIn,
  request,
  days,
}: {
  serviceId: string;
  signedIn: boolean;
  request: { id: string; status: RequestStatus } | null;
  days: PublicBookingDay[];
}) {
  const [state, action, pending] = useActionState(
    createServiceRequest,
    null as ActionState,
  );

  const { openAuth } = useAuthOverlay();

  if (!signedIn) {
    return (
      <div className="flex flex-col gap-3">
        <p className="text-muted-foreground">برای دیدن بازه‌های آزاد و ثبت درخواست، وارد حساب خود شوید.</p>
        <Button type="button" size="lg" className="w-full" onClick={() => openAuth("login")}>
          ورود و درخواست رزرو
        </Button>
      </div>
    );
  }

  if (request?.status === "pending") {
    return (
      <div className="flex w-full max-w-prose flex-col gap-2">
        <StatusBadge status="pending" />
        <CancelRequestForm id={request.id} />
      </div>
    );
  }

  if (request?.status === "accepted") {
    return <StatusBadge status="accepted" />;
  }

  return (
    <form action={action} className="w-full">
          <input type="hidden" name="serviceId" value={serviceId} />
          <FieldGroup>
            {request ? (
              <StatusBadge status={request.status} />
            ) : null}
            <BookingWindowPicker days={days} />
            <Field>
              <FieldLabel htmlFor="request-note">توضیح برای پزشک</FieldLabel>
              <Textarea id="request-note" name="note" rows={4} maxLength={2000} />
            </Field>
            {state?.ok === false ? <FieldError>{state.error}</FieldError> : null}
            {state?.ok ? (
              <p role="status" className="text-sm">
                درخواست ثبت شد.
              </p>
            ) : null}
            <Button type="submit" size="lg" disabled={pending || days.length === 0} className="w-full">
              {pending ? "در حال ثبت…" : "ثبت درخواست رزرو"}
            </Button>
          </FieldGroup>
    </form>
  );
}
