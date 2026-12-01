"use server";

import { revalidatePath } from "next/cache";
import { createAction } from "@/lib/action/create-action";
import { assertModule, assertPhysician, currentPatient, currentPhysician } from "@/lib/access";
import { bookingWindowBookable, windowContainsTime } from "@/lib/booking-windows";
import { ConflictError, ForbiddenError, parseInput } from "@/lib/errors";
import {
  insertNotification,
  notificationDedupeKey,
} from "@/lib/notifications";
import prisma from "@/lib/prisma";
import { requestEligibility } from "@/lib/request-eligibility";
import { formatFaDateTime, parseTehranDateTime, utcDateToCivil } from "@/lib/tehran";
import {
  exactVisitTimeSchema,
  requestFormWithWindowSchema,
  requestOutcomeSchema,
  walkInRequestSchema,
} from "@/lib/validators/booking";

function revalidateRequest(serviceId: string) {
  revalidatePath("/manage/requests");
  revalidatePath("/manage/patients");
  revalidatePath("/requests");
  revalidatePath("/notifications");
  revalidatePath("/care");
  revalidatePath(`/services/${serviceId}`);
  revalidatePath("/services");
  revalidatePath("/manage/schedule");
}

/** A patient session that is not also the physician (who cannot book their own clinic). */
async function assertBookingPatient(physicianMessage: string, missingMessage?: string) {
  if (await currentPhysician()) {
    throw new ForbiddenError(physicianMessage);
  }
  const patient = await currentPatient();
  if (!patient) {
    throw new ForbiddenError(missingMessage);
  }
  return patient;
}

export const createServiceRequest = createAction({
  name: "request.create",
  failure: "درخواست ثبت نشد.",
  prismaMessages: {
    P2002: (target) =>
      target.includes("booking_window")
        ? "این بازه زمانی گرفته شده است."
        : "برای این خدمت یک درخواست باز دارید.",
  },
  handler: async (formData) => {
    await assertModule("booking");
    const patient = await assertBookingPatient(
      "پزشک نمی‌تواند درخواست رزرو ثبت کند.",
      "برای درخواست باید وارد حساب بیمار شوید.",
    );
    const data = parseInput(requestFormWithWindowSchema, {
      serviceId: formData.get("serviceId"),
      note: formData.get("note") ?? "",
      bookingWindowId: formData.get("bookingWindowId"),
    });

    await prisma.$transaction(async (tx) => {
      const service = await tx.medicalService.findFirst({
        where: { id: data.serviceId, published: true },
        select: {
          id: true,
          title: true,
          physician: { select: { id: true, userId: true } },
        },
      });
      if (!service) {
        throw new ConflictError("این خدمت برای درخواست باز نیست.");
      }
      const accepted = await tx.serviceRequest.findFirst({
        where: {
          patientProfileId: patient.id,
          serviceId: service.id,
          status: "accepted",
        },
        select: { id: true },
      });
      const gate = requestEligibility({
        ownsService: service.physician.userId === patient.userId,
        hasAccepted: accepted !== null,
      });
      if (!gate.ok) {
        throw new ConflictError(gate.error);
      }
      const window = await tx.bookingWindow.findFirst({
        where: {
          id: data.bookingWindowId,
          day: { physicianProfileId: service.physician.id },
        },
        select: {
          id: true,
          endTime: true,
          day: { select: { date: true, closed: true } },
          request: { select: { id: true } },
        },
      });
      if (!window) {
        throw new ConflictError("بازه زمانی معتبر نیست.");
      }
      const end = parseTehranDateTime(utcDateToCivil(window.day.date), window.endTime);
      const bookable = bookingWindowBookable({
        closed: window.day.closed,
        taken: window.request !== null,
        windowEnded: !end || end.getTime() <= Date.now(),
      });
      if (!bookable.ok) {
        throw new ConflictError(bookable.error);
      }
      const created = await tx.serviceRequest.create({
        data: {
          patientProfileId: patient.id,
          serviceId: service.id,
          note: data.note.length > 0 ? data.note : null,
          status: "pending",
          bookingWindowId: window.id,
        },
        select: { id: true },
      });
      await insertNotification(tx, {
        recipientUserId: service.physician.userId,
        actorUserId: patient.userId,
        category: "service_request",
        title: "درخواست رزرو جدید",
        body: service.title,
        href: "/manage/requests",
        dedupeKey: notificationDedupeKey("service_request", created.id, "pending"),
      });
    });

    revalidateRequest(data.serviceId);
  },
});

export const cancelServiceRequest = createAction({
  name: "request.cancel",
  failure: "درخواست لغو نشد.",
  handler: async (formData) => {
    const patient = await assertBookingPatient("پزشک نمی‌تواند درخواست رزرو لغو کند.");
    const id = String(formData.get("id") ?? "");
    const notCancellable = () => new ConflictError("این درخواست قابل لغو نیست.");

    const serviceId = await prisma.$transaction(async (tx) => {
      const request = await tx.serviceRequest.findFirst({
        where: { id, patientProfileId: patient.id, status: "pending" },
        select: {
          id: true,
          serviceId: true,
          service: {
            select: {
              title: true,
              physician: { select: { userId: true } },
            },
          },
        },
      });
      if (!request) {
        throw notCancellable();
      }
      const updated = await tx.serviceRequest.updateMany({
        where: { id: request.id, patientProfileId: patient.id, status: "pending" },
        data: { status: "cancelled", bookingWindowId: null },
      });
      if (updated.count !== 1) {
        throw notCancellable();
      }
      await insertNotification(tx, {
        recipientUserId: request.service.physician.userId,
        actorUserId: patient.userId,
        category: "service_request",
        title: "لغو درخواست رزرو",
        body: request.service.title,
        href: "/manage/requests",
        dedupeKey: notificationDedupeKey("service_request", request.id, "cancelled"),
      });
      return request.serviceId;
    });

    revalidateRequest(serviceId);
  },
});

async function decide(id: string, status: "accepted" | "declined") {
  const physician = await assertPhysician();
  const notPending = () => new ConflictError("این درخواست دیگر در انتظار نیست.");

  const serviceId = await prisma.$transaction(async (tx) => {
    const request = await tx.serviceRequest.findFirst({
      where: {
        id,
        status: "pending",
        service: { physicianProfileId: physician.id },
      },
      select: {
        id: true,
        serviceId: true,
        patientProfileId: true,
        service: { select: { title: true } },
        patient: { select: { userId: true } },
      },
    });
    if (!request) {
      throw notPending();
    }
    const updated = await tx.serviceRequest.updateMany({
      where: { id: request.id, status: "pending" },
      data: {
        status,
        bookingWindowId: status === "declined" ? null : undefined,
      },
    });
    if (updated.count !== 1) {
      throw notPending();
    }
    if (status === "accepted") {
      await tx.careRelationship.upsert({
        where: {
          physicianProfileId_patientProfileId: {
            physicianProfileId: physician.id,
            patientProfileId: request.patientProfileId,
          },
        },
        create: {
          physicianProfileId: physician.id,
          patientProfileId: request.patientProfileId,
        },
        update: {},
      });
    }
    await insertNotification(tx, {
      recipientUserId: request.patient.userId,
      actorUserId: physician.userId,
      category: "service_request",
      title: status === "accepted" ? "درخواست رزرو پذیرفته شد" : "درخواست رزرو رد شد",
      body: request.service.title,
      href: "/requests",
      dedupeKey: notificationDedupeKey("service_request", request.id, status),
    });
    return request.serviceId;
  });

  revalidateRequest(serviceId);
}

export const acceptServiceRequest = createAction({
  name: "request.accept",
  failure: "تصمیم ثبت نشد.",
  handler: (formData) => decide(String(formData.get("id") ?? ""), "accepted"),
});

export const declineServiceRequest = createAction({
  name: "request.decline",
  failure: "تصمیم ثبت نشد.",
  handler: (formData) => decide(String(formData.get("id") ?? ""), "declined"),
});

export const setExactVisitTime = createAction({
  name: "request.setExactVisitTime",
  failure: "ساعت ویزیت ثبت نشد.",
  handler: async (formData) => {
    const physician = await assertPhysician();
    const data = parseInput(exactVisitTimeSchema, {
      id: formData.get("id"),
      time: formData.get("time"),
    });

    const serviceId = await prisma.$transaction(async (tx) => {
      const request = await tx.serviceRequest.findFirst({
        where: {
          id: data.id,
          status: "accepted",
          service: { physicianProfileId: physician.id },
        },
        select: {
          id: true,
          exactVisitAt: true,
          serviceId: true,
          service: { select: { title: true } },
          patient: { select: { userId: true } },
          bookingWindow: {
            select: {
              startTime: true,
              endTime: true,
              day: { select: { date: true } },
            },
          },
        },
      });
      if (!request) {
        throw new ConflictError("فقط برای درخواست پذیرفته‌شده می‌توان ساعت ویزیت گذاشت.");
      }
      if (request.exactVisitAt) {
        throw new ConflictError("ساعت ویزیت قبلاً ثبت شده است.");
      }
      const window = request.bookingWindow;
      if (!window) {
        throw new ConflictError("این درخواست بازهٔ زمانی ندارد.");
      }
      if (!windowContainsTime(window, data.time)) {
        throw new ConflictError("ساعت ویزیت باید داخل بازهٔ رزروشده باشد.");
      }
      const exactVisitAt = parseTehranDateTime(utcDateToCivil(window.day.date), data.time);
      if (!exactVisitAt) {
        throw new ConflictError("ساعت نامعتبر است.");
      }
      await tx.serviceRequest.update({
        where: { id: request.id },
        data: { exactVisitAt },
      });
      await insertNotification(tx, {
        recipientUserId: request.patient.userId,
        actorUserId: physician.userId,
        category: "service_request",
        title: "ساعت ویزیت مشخص شد",
        body: `${request.service.title} — ${formatFaDateTime(exactVisitAt)}`,
        href: "/requests",
        dedupeKey: notificationDedupeKey(
          "service_request",
          request.id,
          `exact_time:${exactVisitAt.toISOString()}`,
        ),
      });
      return request.serviceId;
    });

    revalidateRequest(serviceId);
  },
});

export const setRequestOutcome = createAction({
  name: "request.setOutcome",
  failure: "نتیجهٔ ویزیت ثبت نشد.",
  handler: async (formData) => {
    const physician = await assertPhysician();
    const data = parseInput(requestOutcomeSchema, {
      id: formData.get("id"),
      outcome: formData.get("outcome"),
    });
    // Only an accepted request of this physician can get an outcome, once.
    const request = await prisma.serviceRequest.findFirst({
      where: { id: data.id, status: "accepted", service: { physicianProfileId: physician.id } },
      select: { id: true, serviceId: true },
    });
    if (!request) {
      throw new ConflictError("فقط برای درخواست پذیرفته‌شده می‌توان نتیجه ثبت کرد.");
    }
    const { count } = await prisma.serviceRequest.updateMany({
      where: { id: request.id, status: "accepted" },
      data: { status: data.outcome },
    });
    if (count === 0) {
      throw new ConflictError("وضعیت این درخواست تغییر کرده است.");
    }
    revalidateRequest(request.serviceId);
    revalidatePath("/manage");
    revalidatePath("/manage/calendar");
  },
});

export const createWalkInRequest = createAction({
  name: "request.walkIn",
  failure: "رزرو ثبت نشد.",
  prismaMessages: {
    P2002: (target) =>
      target.includes("booking_window")
        ? "این بازه زمانی گرفته شده است."
        : "این بیمار برای همین خدمت یک درخواست باز دارد.",
  },
  handler: async (formData) => {
    const physician = await assertPhysician();
    const data = parseInput(walkInRequestSchema, {
      patientProfileId: formData.get("patientProfileId"),
      serviceId: formData.get("serviceId"),
      bookingWindowId: formData.get("bookingWindowId"),
      time: formData.get("time") ?? "",
      note: formData.get("note") ?? "",
    });

    const serviceId = await prisma.$transaction(async (tx) => {
      // The patient must already be linked to this physician (care or an earlier request).
      const patient = await tx.patientProfile.findFirst({
        where: {
          id: data.patientProfileId,
          OR: [
            { careRelationships: { some: { physicianProfileId: physician.id } } },
            { requests: { some: { service: { physicianProfileId: physician.id } } } },
          ],
        },
        select: { id: true, userId: true },
      });
      if (!patient) {
        throw new ForbiddenError("این بیمار در فهرست بیماران شما نیست.");
      }
      const service = await tx.medicalService.findFirst({
        where: { id: data.serviceId, physicianProfileId: physician.id },
        select: { id: true, title: true },
      });
      if (!service) {
        throw new ForbiddenError("خدمت نامعتبر است.");
      }
      const window = await tx.bookingWindow.findFirst({
        where: { id: data.bookingWindowId, day: { physicianProfileId: physician.id, closed: false } },
        select: {
          id: true,
          startTime: true,
          endTime: true,
          day: { select: { date: true } },
          request: { select: { id: true } },
        },
      });
      if (!window || window.request) {
        throw new ConflictError("این بازه زمانی آزاد نیست.");
      }
      const civil = utcDateToCivil(window.day.date);
      let exactVisitAt: Date | null = null;
      if (data.time) {
        if (!windowContainsTime(window, data.time)) {
          throw new ConflictError("ساعت ویزیت باید داخل بازهٔ انتخاب‌شده باشد.");
        }
        exactVisitAt = parseTehranDateTime(civil, data.time);
      }
      const created = await tx.serviceRequest.create({
        data: {
          patientProfileId: patient.id,
          serviceId: service.id,
          status: "accepted",
          bookingWindowId: window.id,
          exactVisitAt,
          note: data.note.length > 0 ? data.note : null,
        },
        select: { id: true },
      });
      await tx.careRelationship.upsert({
        where: {
          physicianProfileId_patientProfileId: {
            physicianProfileId: physician.id,
            patientProfileId: patient.id,
          },
        },
        create: { physicianProfileId: physician.id, patientProfileId: patient.id },
        update: {},
      });
      await insertNotification(tx, {
        recipientUserId: patient.userId,
        actorUserId: physician.userId,
        category: "service_request",
        title: "نوبت برای شما ثبت شد",
        body: exactVisitAt ? `${service.title} — ${formatFaDateTime(exactVisitAt)}` : service.title,
        href: "/requests",
        dedupeKey: notificationDedupeKey("service_request", created.id, "walk_in"),
      });
      return service.id;
    });

    revalidateRequest(serviceId);
    revalidatePath("/manage");
    revalidatePath("/manage/calendar");
  },
});
