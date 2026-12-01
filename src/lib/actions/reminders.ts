"use server";

import { revalidatePath } from "next/cache";
import { createAction } from "@/lib/action/create-action";
import { assertModule, assertPhysicianPatient, assertUser } from "@/lib/access";
import { ConflictError, ForbiddenError, parseInput, ValidationError } from "@/lib/errors";
import prisma from "@/lib/prisma";
import {
  insertNotification,
  notificationDedupeKey,
} from "@/lib/notifications";
import { parseTehranDateTime } from "@/lib/tehran";
import {
  reminderFormSchema,
  reminderStatusSchema,
} from "@/lib/validators/clinical";

const NOT_PENDING = "این یادآوری دیگر قابل تغییر نیست.";

function revalidateCare(patientProfileId: string) {
  revalidatePath("/care");
  revalidatePath("/notifications");
  revalidatePath("/manage/patients");
  revalidatePath(`/manage/patients/${patientProfileId}`);
}

export const createFollowUpReminder = createAction({
  name: "reminder.create",
  failure: "یادآوری ثبت نشد.",
  handler: async (formData) => {
    await assertModule("reminders");
    const user = await assertUser();
    const data = parseInput(reminderFormSchema, {
      patientProfileId: formData.get("patientProfileId"),
      title: formData.get("title"),
      message: formData.get("message"),
      dueDate: formData.get("dueDate"),
      dueTime: formData.get("dueTime"),
    });
    const scoped = await assertPhysicianPatient(data.patientProfileId);
    const dueAt = parseTehranDateTime(data.dueDate, data.dueTime);
    if (!dueAt) {
      throw new ValidationError("تاریخ و ساعت موعد را درست وارد کنید.");
    }

    await prisma.$transaction(async (tx) => {
      const reminder = await tx.followUpReminder.create({
        data: {
          patientProfileId: scoped.patient.id,
          physicianProfileId: scoped.physician.id,
          createdByUserId: user.id,
          title: data.title,
          message: data.message,
          dueAt,
          status: "pending",
        },
        select: { id: true },
      });
      await tx.reminderDelivery.create({
        data: {
          reminderId: reminder.id,
          kind: "created",
          channel: "in_app",
          idempotencyKey: `reminder:${reminder.id}:created:in_app`,
        },
      });
      await insertNotification(tx, {
        recipientUserId: scoped.patient.userId,
        actorUserId: user.id,
        category: "reminder",
        title: "یادآوری پیگیری",
        body: data.title,
        href: `/care#reminder-${reminder.id}`,
        dedupeKey: notificationDedupeKey("reminder", reminder.id, "created"),
      });
    });

    revalidateCare(scoped.patient.id);
  },
});

export const updateFollowUpReminderStatus = createAction({
  name: "reminder.updateStatus",
  failure: "وضعیت یادآوری ثبت نشد.",
  handler: async (formData) => {
    await assertUser();
    const id = String(formData.get("id") ?? "");
    const status = parseInput(reminderStatusSchema, formData.get("status"), "اطلاعات نامعتبر است.");

    const reminder = await prisma.followUpReminder.findUnique({
      where: { id },
      select: { patientProfileId: true, physicianProfileId: true, status: true },
    });
    if (!reminder) {
      throw new ForbiddenError();
    }
    const scoped = await assertPhysicianPatient(reminder.patientProfileId);
    if (scoped.physician.id !== reminder.physicianProfileId) {
      throw new ForbiddenError();
    }
    if (reminder.status !== "pending") {
      throw new ConflictError(NOT_PENDING);
    }

    // Conditional update so two concurrent requests cannot both leave "pending".
    const { count } = await prisma.followUpReminder.updateMany({
      where: { id, status: "pending" },
      data: { status },
    });
    if (count === 0) {
      throw new ConflictError(NOT_PENDING);
    }

    revalidateCare(reminder.patientProfileId);
  },
});
