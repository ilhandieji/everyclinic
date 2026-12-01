"use server";

import { revalidatePath } from "next/cache";
import { createAction } from "@/lib/action/create-action";
import { formText } from "@/lib/actions/form-data";
import { assertModule, assertUser, currentPatient, currentPhysician } from "@/lib/access";
import { ConflictError, ForbiddenError, parseInput } from "@/lib/errors";
import { patientLinkedToPhysician } from "@/lib/messages";
import { insertNotification, notificationDedupeKey } from "@/lib/notifications";
import { findPublicPhysician } from "@/lib/physician-site";
import prisma from "@/lib/prisma";
import { createRateLimiter } from "@/lib/rate-limit";
import { messageFormSchema } from "@/lib/validators/messages";

const TEN_MINUTES = 10 * 60 * 1000;
const messagesByUser = createRateLimiter({ limit: 30, windowMs: TEN_MINUTES });
const PREVIEW_LENGTH = 80;

/** Resolves both ends of the conversation from the session, never from posted ids alone. */
async function resolveParties(postedPatientId: string | undefined) {
  const physician = await currentPhysician();
  if (physician) {
    if (!postedPatientId || !(await patientLinkedToPhysician(postedPatientId, physician.id))) {
      throw new ForbiddenError("این بیمار در فهرست بیماران شما نیست.");
    }
    const patient = await prisma.patientProfile.findUniqueOrThrow({ where: { id: postedPatientId }, select: { id: true, userId: true } });
    return {
      physicianId: physician.id,
      patientId: patient.id,
      recipientUserId: patient.userId,
      recipientHref: "/messages",
      ownHref: `/manage/messages?patient=${patient.id}`,
    };
  }
  const patient = await currentPatient();
  const publicPhysician = await findPublicPhysician({ id: true, userId: true });
  if (!patient || !publicPhysician) {
    throw new ForbiddenError();
  }
  if (!(await patientLinkedToPhysician(patient.id, publicPhysician.id))) {
    throw new ForbiddenError("پیام‌رسانی پس از ثبت اولین درخواست رزرو فعال می‌شود.");
  }
  return {
    physicianId: publicPhysician.id,
    patientId: patient.id,
    recipientUserId: publicPhysician.userId,
    recipientHref: `/manage/messages?patient=${patient.id}`,
    ownHref: "/messages",
  };
}

export const sendMessage = createAction({
  name: "message.send",
  failure: "پیام ارسال نشد.",
  handler: async (formData) => {
    await assertModule("messaging");
    const user = await assertUser();
    if (!messagesByUser.hit(user.id)) {
      throw new ConflictError("پیام‌های زیادی فرستاده‌اید. چند دقیقه بعد دوباره تلاش کنید.");
    }
    const data = parseInput(messageFormSchema, {
      body: formText(formData, "body"),
      patientProfileId: formText(formData, "patientProfileId") || undefined,
    });
    const parties = await resolveParties(data.patientProfileId);

    await prisma.$transaction(async (tx) => {
      const conversation = await tx.conversation.upsert({
        where: { physicianProfileId_patientProfileId: { physicianProfileId: parties.physicianId, patientProfileId: parties.patientId } },
        create: { physicianProfileId: parties.physicianId, patientProfileId: parties.patientId },
        update: { lastMessageAt: new Date() },
        select: { id: true },
      });
      const message = await tx.message.create({
        data: { conversationId: conversation.id, senderUserId: user.id, body: data.body },
        select: { id: true },
      });
      await insertNotification(tx, {
        recipientUserId: parties.recipientUserId,
        actorUserId: user.id,
        category: "message",
        title: "پیام تازه",
        body: data.body.length > PREVIEW_LENGTH ? `${data.body.slice(0, PREVIEW_LENGTH)}…` : data.body,
        href: parties.recipientHref,
        dedupeKey: notificationDedupeKey("message", message.id, "sent"),
      });
    });

    revalidatePath("/messages");
    revalidatePath("/manage/messages");
  },
});

/** Marks the other side's messages in this thread (and their notifications) as read. */
export async function markThreadRead(postedPatientId?: string): Promise<void> {
  const user = await assertUser().catch(() => null);
  if (!user) {
    return;
  }
  const parties = await resolveParties(postedPatientId).catch(() => null);
  if (!parties) {
    return;
  }
  const conversation = await prisma.conversation.findUnique({
    where: { physicianProfileId_patientProfileId: { physicianProfileId: parties.physicianId, patientProfileId: parties.patientId } },
    select: { id: true },
  });
  if (!conversation) {
    return;
  }
  const now = new Date();
  await prisma.$transaction([
    prisma.message.updateMany({
      where: { conversationId: conversation.id, readAt: null, senderUserId: { not: user.id } },
      data: { readAt: now },
    }),
    prisma.notification.updateMany({
      where: { recipientUserId: user.id, category: "message", readAt: null, href: parties.ownHref },
      data: { readAt: now },
    }),
  ]);
}
