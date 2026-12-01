"use server";

import { revalidatePath, updateTag } from "next/cache";
import type { Prisma } from "@/app/generated/prisma/client";
import { createAction } from "@/lib/action/create-action";
import { formFlag, formJson, formText } from "@/lib/actions/form-data";
import { assertPhysician } from "@/lib/access";
import { CACHE_TAGS } from "@/lib/cache/tags";
import { parseInput } from "@/lib/errors";
import prisma from "@/lib/prisma";
import { loadSiteSettings } from "@/lib/site-settings";
import {
  landingSectionsInputSchema,
  landingSectionsSchema,
  MODULE_FIELDS,
  siteContactSchema,
  siteIdentitySchema,
  siteModulesSchema,
  siteThemeSchema,
} from "@/lib/validators/site-settings";

type SettingsPatch = Partial<Omit<Prisma.SiteSettingsCreateInput, "id" | "singleton">>;

/**
 * Writes part of the singleton settings row, creating it from the current
 * defaults the first time, then refreshes every page that reads it.
 */
async function saveSettings(patch: SettingsPatch) {
  const current = await loadSiteSettings();
  await prisma.siteSettings.upsert({
    where: { singleton: 1 },
    update: patch,
    create: {
      clinicName: current.clinicName,
      landingSections: current.landingSections,
      ...patch,
    },
  });
  updateTag(CACHE_TAGS.siteSettings);
  revalidatePath("/", "layout");
}

export const saveSiteIdentity = createAction({
  name: "settings.identity",
  failure: "ذخیرهٔ اطلاعات انجام نشد.",
  handler: async (formData) => {
    await assertPhysician();
    const data = parseInput(siteIdentitySchema, {
      clinicName: formText(formData, "clinicName"),
      tagline: formText(formData, "tagline"),
      specialtyTitle: formText(formData, "specialtyTitle"),
      heroTitle: formText(formData, "heroTitle"),
      heroSubtitle: formText(formData, "heroSubtitle"),
      aboutTitle: formText(formData, "aboutTitle"),
      about: formText(formData, "about"),
      yearsOfExperience: formText(formData, "yearsOfExperience"),
    });
    await saveSettings(data);
  },
});

export const saveSiteContact = createAction({
  name: "settings.contact",
  failure: "ذخیرهٔ اطلاعات تماس انجام نشد.",
  handler: async (formData) => {
    await assertPhysician();
    const data = parseInput(siteContactSchema, {
      address: formText(formData, "address"),
      city: formText(formData, "city"),
      mapUrl: formText(formData, "mapUrl"),
      email: formText(formData, "email"),
      phones: formData.getAll("phones").filter((value): value is string => typeof value === "string"),
      instagram: formText(formData, "instagram"),
      telegram: formText(formData, "telegram"),
      whatsapp: formText(formData, "whatsapp"),
    });
    await saveSettings(data);
  },
});

export const saveSiteTheme = createAction({
  name: "settings.theme",
  failure: "ذخیرهٔ تم انجام نشد.",
  handler: async (formData) => {
    await assertPhysician();
    const data = parseInput(siteThemeSchema, { themePreset: formText(formData, "themePreset") });
    await saveSettings(data);
  },
});

export const saveSiteModules = createAction({
  name: "settings.modules",
  failure: "ذخیرهٔ قابلیت‌ها انجام نشد.",
  handler: async (formData) => {
    await assertPhysician();
    const data = parseInput(
      siteModulesSchema,
      Object.fromEntries(MODULE_FIELDS.map((field) => [field, formFlag(formData, field)])),
    );
    await saveSettings(data);
  },
});

export const saveLandingSections = createAction({
  name: "settings.landingSections",
  failure: "ذخیرهٔ ترتیب بخش‌ها انجام نشد.",
  handler: async (formData) => {
    await assertPhysician();
    const input = parseInput(landingSectionsInputSchema, formJson(formData, "sections"), "ترتیب بخش‌ها نامعتبر است.");
    // Normalise (hero first, missing sections appended) before storing.
    await saveSettings({ landingSections: landingSectionsSchema.parse(input) });
  },
});
