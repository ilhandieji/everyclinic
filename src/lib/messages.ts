import prisma from "@/lib/prisma";
import { displayPatientName } from "@/lib/patient-name";

/** Whether a patient may write to (or be written to by) this physician. */
export async function patientLinkedToPhysician(patientProfileId: string, physicianProfileId: string) {
  const linked = await prisma.patientProfile.count({
    where: {
      id: patientProfileId,
      OR: [
        { careRelationships: { some: { physicianProfileId } } },
        { requests: { some: { service: { physicianProfileId } } } },
      ],
    },
  });
  return linked > 0;
}

/** Conversation list for the physician inbox, newest first, with unread counts. */
export async function loadPhysicianInbox(physician: { id: string; userId: string }) {
  const conversations = await prisma.conversation.findMany({
    where: { physicianProfileId: physician.id },
    orderBy: { lastMessageAt: "desc" },
    take: 100,
    select: {
      id: true,
      lastMessageAt: true,
      patientProfileId: true,
      patient: { select: { user: { select: { name: true } } } },
      messages: { orderBy: { createdAt: "desc" }, take: 1, select: { body: true, senderUserId: true } },
      _count: { select: { messages: { where: { readAt: null, senderUserId: { not: physician.userId } } } } },
    },
  });
  return conversations.map((conversation) => ({
    id: conversation.id,
    patientProfileId: conversation.patientProfileId,
    patientName: displayPatientName(conversation.patient.user.name),
    lastMessageAt: conversation.lastMessageAt,
    preview: conversation.messages[0]?.body ?? "",
    lastFromMe: conversation.messages[0]?.senderUserId === physician.userId,
    unread: conversation._count.messages,
  }));
}

export type ThreadMessage = { id: string; body: string; mine: boolean; createdAt: string; read: boolean };

/** Messages of one conversation as seen by `viewerUserId`, oldest first. */
export async function loadThread(physicianProfileId: string, patientProfileId: string, viewerUserId: string): Promise<ThreadMessage[]> {
  const conversation = await prisma.conversation.findUnique({
    where: { physicianProfileId_patientProfileId: { physicianProfileId, patientProfileId } },
    select: {
      messages: { orderBy: { createdAt: "asc" }, take: 300, select: { id: true, body: true, senderUserId: true, createdAt: true, readAt: true } },
    },
  });
  return (conversation?.messages ?? []).map((message) => ({
    id: message.id,
    body: message.body,
    mine: message.senderUserId === viewerUserId,
    createdAt: message.createdAt.toISOString(),
    read: message.readAt !== null,
  }));
}
