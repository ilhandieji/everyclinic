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
import {
  medicationStatusFormSchema,
  prescriptionFormSchema,
} from "@/lib/validators/clinical";

const INACTIVE = "این نسخه دیگر فعال نیست.";

function revalidateCare(patientProfileId: string) {
  revalidatePath("/care");
  revalidatePath("/notifications");
  revalidatePath(`/manage/patients/${patientProfileId}`);
}

/** Civil date (yyyy-mm-dd) at Tehran midnight, or null when invalid. */
function tehranMidnight(civil: string): Date | null {
  const date = new Date(`${civil}T00:00:00+03:30`);
  return Number.isNaN(date.getTime()) ? null : date;
}

export const createPrescription = createAction({
  name: "prescription.create",
  failure: "نسخه ثبت نشد.",
  handler: async (formData) => {
    await assertModule("careRecords");
    const user = await assertUser();
    const data = parseInput(prescriptionFormSchema, {
      patientProfileId: formData.get("patientProfileId"),
      medicationName: formData.get("medicationName"),
      dosage: formData.get("dosage"),
      frequency: formData.get("frequency"),
      notes: formData.get("notes") ?? "",
      startDate: formData.get("startDate"),
      renewsId: formData.get("renewsId") || undefined,
    });
    const scoped = await assertPhysicianPatient(data.patientProfileId);
    const startDate = tehranMidnight(data.startDate);
    if (!startDate) {
      throw new ValidationError("تاریخ شروع نامعتبر است.");
    }

    await prisma.$transaction(async (tx) => {
      let renewsId: string | undefined;
      if (data.renewsId) {
        const previous = await tx.prescription.findFirst({
          where: {
            id: data.renewsId,
            patientProfileId: scoped.patient.id,
            physicianProfileId: scoped.physician.id,
          },
          select: {
            id: true,
            statusEvents: { orderBy: { occurredAt: "desc" }, take: 1 },
          },
        });
        if (!previous) {
          throw new ForbiddenError();
        }
        if ((previous.statusEvents[0]?.status ?? "active") !== "active") {
          throw new ConflictError(INACTIVE);
        }
        renewsId = previous.id;
        await tx.medicationStatusEvent.create({
          data: {
            prescriptionId: previous.id,
            status: "completed",
            authoredByUserId: user.id,
            endDate: startDate,
            note: "تمدید با نسخهٔ جدید",
          },
        });
      }

      const prescription = await tx.prescription.create({
        data: {
          patientProfileId: scoped.patient.id,
          physicianProfileId: scoped.physician.id,
          authoredByUserId: user.id,
          medicationName: data.medicationName,
          dosage: data.dosage,
          frequency: data.frequency,
          notes: data.notes.length > 0 ? data.notes : null,
          prescribedAt: new Date(),
          startDate,
          renewsId,
        },
        select: { id: true },
      });
      await tx.medicationStatusEvent.create({
        data: {
          prescriptionId: prescription.id,
          status: "active",
          authoredByUserId: user.id,
        },
      });
      await insertNotification(tx, {
        recipientUserId: scoped.patient.userId,
        actorUserId: user.id,
        category: "medication",
        title: renewsId ? "تمدید دارو" : "داروی جدید در پرونده",
        body: data.medicationName,
        href: `/care#prescription-${prescription.id}`,
        dedupeKey: notificationDedupeKey(
          "medication",
          prescription.id,
          renewsId ? "renewed" : "created",
        ),
      });
    });

    revalidateCare(scoped.patient.id);
  },
});

export const appendMedicationStatus = createAction({
  name: "prescription.appendStatus",
  failure: "وضعیت دارو ثبت نشد.",
  handler: async (formData) => {
    await assertModule("careRecords");
    const user = await assertUser();
    const data = parseInput(medicationStatusFormSchema, {
      prescriptionId: formData.get("prescriptionId"),
      status: formData.get("status"),
      endDate: formData.get("endDate") ?? "",
      note: formData.get("note") ?? "",
    });
    const prescription = await prisma.prescription.findUnique({
      where: { id: data.prescriptionId },
      select: {
        id: true,
        patientProfileId: true,
        physicianProfileId: true,
        medicationName: true,
        patient: { select: { userId: true } },
        statusEvents: { orderBy: { occurredAt: "desc" }, take: 1 },
      },
    });
    if (!prescription) {
      throw new ForbiddenError();
    }
    const scoped = await assertPhysicianPatient(prescription.patientProfileId);
    if (scoped.physician.id !== prescription.physicianProfileId) {
      throw new ForbiddenError();
    }
    if ((prescription.statusEvents[0]?.status ?? "active") !== "active") {
      throw new ConflictError(INACTIVE);
    }

    let endDate: Date | null = null;
    if (data.endDate && data.endDate.length > 0) {
      endDate = tehranMidnight(data.endDate);
      if (!endDate) {
        throw new ValidationError("تاریخ پایان نامعتبر است.");
      }
    }

    await prisma.$transaction(async (tx) => {
      const event = await tx.medicationStatusEvent.create({
        data: {
          prescriptionId: prescription.id,
          status: data.status,
          authoredByUserId: user.id,
          endDate,
          note: data.note.length > 0 ? data.note : null,
        },
        select: { id: true },
      });
      await insertNotification(tx, {
        recipientUserId: prescription.patient.userId,
        actorUserId: user.id,
        category: "medication",
        title: data.status === "completed" ? "پایان دورهٔ دارو" : "قطع دارو",
        body: prescription.medicationName,
        href: `/care#prescription-${prescription.id}`,
        dedupeKey: notificationDedupeKey("medication", event.id, data.status),
      });
    });

    revalidateCare(prescription.patientProfileId);
  },
});
