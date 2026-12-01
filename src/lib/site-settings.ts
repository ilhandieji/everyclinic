import { cacheLife, cacheTag } from "next/cache";
import { specialty } from "@/branding/specialty";
import { CACHE_TAGS } from "@/lib/cache/tags";
import prisma from "@/lib/prisma";
import {
  defaultLandingSections,
  landingSectionsSchema,
  safeExternalUrl,
  type LandingSection,
  type ThemePresetKey,
} from "@/lib/validators/site-settings";

export type ModuleKey = "booking" | "messaging" | "careRecords" | "reminders" | "serviceSearch";

export type SiteSettingsView = {
  clinicName: string;
  tagline: string | null;
  specialtyTitle: string | null;
  heroTitle: string;
  heroSubtitle: string | null;
  aboutTitle: string;
  about: string | null;
  yearsOfExperience: number | null;
  address: string | null;
  city: string | null;
  mapUrl: string | null;
  email: string | null;
  phones: string[];
  social: { instagram: string | null; telegram: string | null; whatsapp: string | null };
  themePreset: ThemePresetKey;
  modules: Record<ModuleKey, boolean>;
  landingSections: LandingSection[];
};

/** Used before the physician saves settings for the first time. */
function fallbackSettings(): SiteSettingsView {
  return {
    clinicName: specialty.clinicName,
    tagline: specialty.tagline,
    specialtyTitle: specialty.specialtyTitle,
    heroTitle: specialty.heroTitle,
    heroSubtitle: specialty.heroSubtitle,
    aboutTitle: specialty.aboutTitle,
    about: null,
    yearsOfExperience: null,
    address: null,
    city: null,
    mapUrl: null,
    email: null,
    phones: [],
    social: { instagram: null, telegram: null, whatsapp: null },
    themePreset: "teal",
    modules: { booking: true, messaging: true, careRecords: true, reminders: true, serviceSearch: true },
    landingSections: defaultLandingSections(),
  };
}

/** Public clinic settings. Cached; settings actions invalidate `CACHE_TAGS.siteSettings`. */
export async function loadSiteSettings(): Promise<SiteSettingsView> {
  "use cache";
  cacheTag(CACHE_TAGS.siteSettings);
  cacheLife("hours");
  const row = await prisma.siteSettings.findUnique({ where: { singleton: 1 } });
  if (!row) {
    return fallbackSettings();
  }
  return {
    clinicName: row.clinicName,
    tagline: row.tagline,
    specialtyTitle: row.specialtyTitle,
    heroTitle: row.heroTitle ?? row.clinicName,
    heroSubtitle: row.heroSubtitle,
    aboutTitle: row.aboutTitle ?? specialty.aboutTitle,
    about: row.about,
    yearsOfExperience: row.yearsOfExperience,
    address: row.address,
    city: row.city,
    mapUrl: safeExternalUrl(row.mapUrl),
    email: row.email,
    phones: row.phones,
    social: {
      instagram: safeExternalUrl(row.instagram),
      telegram: safeExternalUrl(row.telegram),
      whatsapp: safeExternalUrl(row.whatsapp),
    },
    themePreset: row.themePreset,
    modules: {
      booking: row.bookingEnabled,
      messaging: row.messagingEnabled,
      careRecords: row.careRecordsEnabled,
      reminders: row.remindersEnabled,
      serviceSearch: row.serviceSearchEnabled,
    },
    landingSections: landingSectionsSchema.parse(row.landingSections),
  };
}

/** Published landing content lists (credentials, FAQ, testimonials). */
export async function loadLandingContent() {
  "use cache";
  cacheTag(CACHE_TAGS.landingContent);
  cacheLife("hours");
  const [credentials, faq, testimonials] = await Promise.all([
    prisma.credential.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] }),
    prisma.faqItem.findMany({
      where: { published: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    }),
    prisma.testimonial.findMany({
      where: { published: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    }),
  ]);
  return { credentials, faq, testimonials };
}
