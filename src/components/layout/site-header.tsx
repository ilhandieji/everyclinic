import { connection } from "next/server";
import { SiteNavbar } from "@/components/layout/site-navbar";
import { currentPatient, currentPhysician } from "@/lib/access";
import prisma from "@/lib/prisma";
import { loadSiteSettings } from "@/lib/site-settings";

export async function SiteHeader() {
  await connection();
  const settings = await loadSiteSettings();
  let physician = false;
  let patient = false;
  let published = 0;
  try {
    const [count, sessionPhysician, sessionPatient] = await Promise.all([
      prisma.medicalService.count({ where: { published: true } }),
      currentPhysician(),
      currentPatient(),
    ]);
    published = count;
    physician = Boolean(sessionPhysician);
    patient = Boolean(sessionPatient) && !physician;
  } catch {
    console.error("site header load failed");
  }

  return (
    <SiteNavbar
      brand={settings.clinicName}
      tagline={settings.tagline}
      physician={physician}
      patient={patient}
      showServices={!physician && published > 0}
      serviceSearch={settings.modules.serviceSearch && published > 0}
      bookingEnabled={settings.modules.booking}
      careEnabled={settings.modules.careRecords}
      messagingEnabled={settings.modules.messaging}
    />
  );
}
