"use server";

import { revalidatePath } from "next/cache";
import { currentUser } from "@/lib/access";
import prisma from "@/lib/prisma";
import { notificationHref } from "@/lib/notifications";

function revalidateNotificationSurfaces() {
  revalidatePath("/notifications");
  revalidatePath("/");
  revalidatePath("/care");
  revalidatePath("/requests");
  revalidatePath("/manage");
  revalidatePath("/manage/requests");
}

export async function markNotificationReadById(id: string): Promise<boolean> {
  const user = await currentUser();
  if (!user || !id) {
    return false;
  }
  const result = await prisma.notification.updateMany({
    where: { id, recipientUserId: user.id, readAt: null },
    data: { readAt: new Date() },
  });
  revalidateNotificationSurfaces();
  return result.count > 0;
}

export async function clearAllNotifications(): Promise<boolean> {
  const user = await currentUser();
  if (!user) {
    return false;
  }
  await prisma.notification.deleteMany({
    where: { recipientUserId: user.id },
  });
  revalidateNotificationSurfaces();
  return true;
}

export async function openNotificationById(id: string): Promise<string | null> {
  const user = await currentUser();
  if (!user || !id) {
    return null;
  }
  const row = await prisma.notification.findFirst({
    where: { id, recipientUserId: user.id },
    select: { href: true },
  });
  if (!row) {
    return null;
  }
  await prisma.notification.updateMany({
    where: { id, recipientUserId: user.id, readAt: null },
    data: { readAt: new Date() },
  });
  revalidateNotificationSurfaces();
  return notificationHref(row.href);
}
