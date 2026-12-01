import { loadOpenAvailability } from "@/lib/booking-availability";
import prisma from "@/lib/prisma";
import { displayPatientName } from "@/lib/patient-name";
import { countByWeek, weekDays } from "@/lib/schedule-math";
import { civilToUtcDate, tehranCivilDate, utcDateToCivil } from "@/lib/tehran";

const requestSummary = {
  id: true,
  status: true,
  exactVisitAt: true,
  note: true,
  patientProfileId: true,
  patient: { select: { user: { select: { name: true } } } },
  service: { select: { id: true, title: true } },
} as const;

export type CalendarWindow = {
  id: string;
  startTime: string;
  endTime: string;
  request: {
    id: string;
    status: string;
    exactVisitAt: Date | null;
    patientProfileId: string;
    patientName: string;
    serviceTitle: string;
  } | null;
};

export type CalendarDay = { date: string; closed: boolean; defined: boolean; windows: CalendarWindow[] };

/** One week of the physician's booking windows with whoever reserved each. */
export async function loadCalendarWeek(physicianProfileId: string, start: string): Promise<CalendarDay[]> {
  const dates = weekDays(start);
  const from = civilToUtcDate(dates[0]);
  const to = civilToUtcDate(dates[6]);
  if (!from || !to) {
    return [];
  }
  const rows = await prisma.bookingDay.findMany({
    where: { physicianProfileId, date: { gte: from, lte: to } },
    select: {
      date: true,
      closed: true,
      windows: {
        orderBy: { startTime: "asc" },
        select: { id: true, startTime: true, endTime: true, request: { select: requestSummary } },
      },
    },
  });
  const byDate = new Map(rows.map((row) => [utcDateToCivil(row.date), row]));
  return dates.map((date) => {
    const row = byDate.get(date);
    return {
      date,
      closed: row?.closed ?? false,
      defined: Boolean(row),
      windows: (row?.windows ?? []).map((window) => ({
        id: window.id,
        startTime: window.startTime,
        endTime: window.endTime,
        request: window.request
          ? {
              id: window.request.id,
              status: window.request.status,
              exactVisitAt: window.request.exactVisitAt,
              patientProfileId: window.request.patientProfileId,
              patientName: displayPatientName(window.request.patient.user.name),
              serviceTitle: window.request.service.title,
            }
          : null,
      })),
    };
  });
}

const CHART_WEEKS = 8;

/** Everything the physician dashboard shows, scoped to this physician. */
export async function loadDashboard(physician: { id: string; userId: string }, now = new Date()) {
  const today = tehranCivilDate(now);
  const todayDate = civilToUtcDate(today);
  const since = new Date(now.getTime() - CHART_WEEKS * 7 * 24 * 60 * 60 * 1000);
  const mine = { service: { physicianProfileId: physician.id } };

  const [pending, activePatients, unread, recentDates, todayRequests, recent, upcomingCount] = await Promise.all([
    prisma.serviceRequest.count({ where: { ...mine, status: "pending" } }),
    prisma.careRelationship.count({ where: { physicianProfileId: physician.id } }),
    prisma.notification.count({ where: { recipientUserId: physician.userId, readAt: null } }),
    prisma.serviceRequest.findMany({ where: { ...mine, createdAt: { gte: since } }, select: { createdAt: true } }),
    todayDate
      ? prisma.serviceRequest.findMany({
          where: { ...mine, status: { in: ["accepted", "completed", "no_show"] }, bookingWindow: { day: { date: todayDate } } },
          select: { ...requestSummary, bookingWindow: { select: { startTime: true, endTime: true } } },
          orderBy: { bookingWindow: { startTime: "asc" } },
        })
      : Promise.resolve([]),
    prisma.serviceRequest.findMany({
      where: mine,
      orderBy: { createdAt: "desc" },
      take: 6,
      select: { ...requestSummary, createdAt: true },
    }),
    todayDate
      ? prisma.serviceRequest.count({
          where: { ...mine, status: "accepted", bookingWindow: { day: { date: { gte: todayDate } } } },
        })
      : Promise.resolve(0),
  ]);

  return {
    today,
    pending,
    activePatients,
    unread,
    upcomingCount,
    weekly: countByWeek(recentDates.map((row) => row.createdAt), now, CHART_WEEKS),
    agenda: todayRequests.map((request) => ({
      id: request.id,
      status: request.status,
      exactVisitAt: request.exactVisitAt,
      patientProfileId: request.patientProfileId,
      patientName: displayPatientName(request.patient.user.name),
      serviceTitle: request.service.title,
      window: request.bookingWindow,
    })),
    recent: recent.map((request) => ({
      id: request.id,
      status: request.status,
      createdAt: request.createdAt,
      patientProfileId: request.patientProfileId,
      patientName: displayPatientName(request.patient.user.name),
      serviceTitle: request.service.title,
    })),
  };
}

/** Patients, services and free windows for recording a walk-in booking. */
export async function loadWalkInOptions(physicianProfileId: string) {
  const [patients, services, days] = await Promise.all([
    prisma.patientProfile.findMany({
      where: {
        OR: [
          { careRelationships: { some: { physicianProfileId } } },
          { requests: { some: { service: { physicianProfileId } } } },
        ],
      },
      select: { id: true, user: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.medicalService.findMany({
      where: { physicianProfileId },
      select: { id: true, title: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    }),
    loadOpenAvailability(),
  ]);
  return {
    patients: patients.map((patient) => ({ id: patient.id, name: displayPatientName(patient.user.name) })),
    services,
    days,
  };
}
