"use client";

import { useState } from "react";
import { Dialog } from "radix-ui";
import { CalendarPlus, X } from "lucide-react";
import { ActionForm } from "@/components/form/action-form";
import { BookingWindowPicker } from "@/components/site/booking-window-picker";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { createWalkInRequest } from "@/lib/actions/requests";
import type { PublicBookingDay } from "@/lib/booking-availability";
import { NativeSelect } from "./native-select";

export type WalkInOptions = {
  patients: { id: string; name: string }[];
  services: { id: string; title: string }[];
  days: PublicBookingDay[];
};

/** Records a booking for a patient who phoned or came in, straight from the panel. */
export function WalkInDialog({ options, defaultPatientId, trigger }: { options: WalkInOptions; defaultPatientId?: string; trigger?: "button" | "small" }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <Button type="button" size={trigger === "small" ? "sm" : "default"}>
          <CalendarPlus aria-hidden />
          ثبت نوبت حضوری
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[60] bg-ink/45 backdrop-blur-[2px] data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content className="fixed inset-x-3 top-[5dvh] z-[70] mx-auto max-h-[90dvh] max-w-xl overflow-y-auto rounded-[2rem] border border-border bg-background p-6 shadow-lift outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 sm:p-8">
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <Dialog.Title className="text-subtitle">ثبت نوبت حضوری یا تلفنی</Dialog.Title>
              <Dialog.Description className="text-sm text-muted-foreground">
                نوبت به‌صورت پذیرفته‌شده ثبت و به بیمار اعلان می‌شود.
              </Dialog.Description>
            </div>
            <Dialog.Close asChild>
              <Button type="button" variant="ghost" size="icon" aria-label="بستن">
                <X aria-hidden />
              </Button>
            </Dialog.Close>
          </div>
          {options.patients.length === 0 ? (
            <p className="text-muted-foreground">هنوز بیماری در فهرست شما نیست. بیمار باید یک بار در سایت ثبت‌نام و درخواست داده باشد.</p>
          ) : (
            <ActionForm action={createWalkInRequest} submitLabel="ثبت نوبت" successMessage="نوبت ثبت شد." onSuccess={() => setOpen(false)}>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="walkin-patient">بیمار</FieldLabel>
                  <NativeSelect id="walkin-patient" name="patientProfileId" required defaultValue={defaultPatientId ?? ""}>
                    <option value="" disabled>انتخاب بیمار</option>
                    {options.patients.map((patient) => (
                      <option key={patient.id} value={patient.id}>{patient.name}</option>
                    ))}
                  </NativeSelect>
                </Field>
                <Field>
                  <FieldLabel htmlFor="walkin-service">خدمت</FieldLabel>
                  <NativeSelect id="walkin-service" name="serviceId" required defaultValue="">
                    <option value="" disabled>انتخاب خدمت</option>
                    {options.services.map((service) => (
                      <option key={service.id} value={service.id}>{service.title}</option>
                    ))}
                  </NativeSelect>
                </Field>
              </div>
              <BookingWindowPicker days={options.days} />
              <Field>
                <FieldLabel htmlFor="walkin-time">ساعت دقیق (اختیاری)</FieldLabel>
                <Input id="walkin-time" name="time" type="time" dir="ltr" className="w-40" />
                <FieldDescription>باید داخل بازهٔ انتخاب‌شده باشد.</FieldDescription>
              </Field>
              <Field>
                <FieldLabel htmlFor="walkin-note">یادداشت</FieldLabel>
                <Textarea id="walkin-note" name="note" rows={2} maxLength={2000} />
              </Field>
            </ActionForm>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
