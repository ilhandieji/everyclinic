"use server";

import { revalidatePath } from "next/cache";
import { createAction } from "@/lib/action/create-action";
import { assertPhysician } from "@/lib/access";
import { civilRange, windowsOverlap } from "@/lib/booking-windows";
import { ConflictError, NotFoundError, parseInput, ValidationError } from "@/lib/errors";
import prisma from "@/lib/prisma";
import { civilToUtcDate } from "@/lib/tehran";
import {
  addBookingWindowSchema,
  bookingDayClosedSchema,
  bookingWindowIdSchema,
  copyBookingWindowsSchema,
} from "@/lib/validators/booking";

function revalidateSchedule() {
  revalidatePath("/");
  revalidatePath("/manage/schedule");
  revalidatePath("/manage/requests");
  revalidatePath("/services");
}

function utcDateOrThrow(civil: string, message = "تاریخ نامعتبر است."): Date {
  const date = civilToUtcDate(civil);
  if (!date) {
    throw new ValidationError(message);
  }
  return date;
}

export const addBookingWindow = createAction({
  name: "schedule.addWindow",
  failure: "بازه ثبت نشد.",
  prismaMessages: { P2002: "این بازه از قبل ثبت شده است." },
  handler: async (formData) => {
    const physician = await assertPhysician();
    const data = parseInput(addBookingWindowSchema, {
      date: formData.get("date"),
      startTime: formData.get("startTime"),
      endTime: formData.get("endTime"),
    });
    const date = utcDateOrThrow(data.date);
    const next = { startTime: data.startTime, endTime: data.endTime };

    await prisma.$transaction(async (tx) => {
      const day = await tx.bookingDay.upsert({
        where: {
          physicianProfileId_date: { physicianProfileId: physician.id, date },
        },
        create: { physicianProfileId: physician.id, date },
        update: {},
        select: {
          id: true,
          windows: { select: { startTime: true, endTime: true } },
        },
      });
      if (day.windows.some((existing) => windowsOverlap(existing, next))) {
        throw new ConflictError("این بازه با بازهٔ دیگری در همین روز هم‌پوشانی دارد.");
      }
      await tx.bookingWindow.create({
        data: { bookingDayId: day.id, ...next },
      });
    });

    revalidateSchedule();
  },
});

export const setBookingDayClosed = createAction({
  name: "schedule.setDayClosed",
  failure: "وضعیت روز ثبت نشد.",
  handler: async (formData) => {
    const physician = await assertPhysician();
    const closedRaw = formData.get("closed");
    const data = parseInput(bookingDayClosedSchema, {
      date: formData.get("date"),
      closed: closedRaw === "true" || closedRaw === "on",
    });
    const date = utcDateOrThrow(data.date);

    await prisma.bookingDay.upsert({
      where: {
        physicianProfileId_date: { physicianProfileId: physician.id, date },
      },
      create: { physicianProfileId: physician.id, date, closed: data.closed },
      update: { closed: data.closed },
    });

    revalidateSchedule();
  },
});

export const removeBookingWindow = createAction({
  name: "schedule.removeWindow",
  failure: "بازه حذف نشد.",
  handler: async (formData) => {
    const physician = await assertPhysician();
    const { id } = parseInput(bookingWindowIdSchema, { id: formData.get("id") }, "بازه نامعتبر است.");

    const window = await prisma.bookingWindow.findFirst({
      where: { id, day: { physicianProfileId: physician.id } },
      select: { id: true, request: { select: { id: true } } },
    });
    if (!window) {
      throw new NotFoundError("بازه پیدا نشد.");
    }
    if (window.request) {
      throw new ConflictError("این بازه رزرو شده و قابل حذف نیست.");
    }
    await prisma.bookingWindow.delete({ where: { id: window.id } });

    revalidateSchedule();
  },
});

export const copyBookingWindows = createAction({
  name: "schedule.copyWindows",
  failure: "کپی بازه‌ها انجام نشد.",
  handler: async (formData) => {
    const physician = await assertPhysician();
    const data = parseInput(copyBookingWindowsSchema, {
      sourceDate: formData.get("sourceDate"),
      startDate: formData.get("startDate"),
      endDate: formData.get("endDate"),
    });
    const sourceDate = utcDateOrThrow(data.sourceDate, "تاریخ این روز نامعتبر است.");

    await prisma.$transaction(async (tx) => {
      const source = await tx.bookingDay.findUnique({
        where: {
          physicianProfileId_date: { physicianProfileId: physician.id, date: sourceDate },
        },
        select: { windows: { select: { startTime: true, endTime: true } } },
      });
      if (!source || source.windows.length === 0) {
        throw new ConflictError("برای این روز هنوز ساعتی ثبت نشده است.");
      }
      for (const civil of civilRange(data.startDate, data.endDate)) {
        const date = civilToUtcDate(civil);
        if (!date) {
          continue;
        }
        const day = await tx.bookingDay.upsert({
          where: {
            physicianProfileId_date: { physicianProfileId: physician.id, date },
          },
          create: { physicianProfileId: physician.id, date },
          update: {},
          select: {
            id: true,
            windows: {
              select: {
                id: true,
                startTime: true,
                endTime: true,
                request: { select: { id: true } },
              },
            },
          },
        });
        // Reserved windows stay; free ones are replaced by the template.
        const reserved = day.windows.filter((window) => window.request !== null);
        for (const window of day.windows) {
          if (!window.request) {
            await tx.bookingWindow.delete({ where: { id: window.id } });
          }
        }
        for (const next of source.windows) {
          if (reserved.some((existing) => windowsOverlap(existing, next))) {
            continue;
          }
          await tx.bookingWindow.create({
            data: { bookingDayId: day.id, startTime: next.startTime, endTime: next.endTime },
          });
        }
      }
    });

    revalidateSchedule();
  },
});
