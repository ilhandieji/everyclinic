import { z } from "zod";

/** Landing sections the template can render, in their default order. */
export const LANDING_SECTION_KEYS = [
  "hero",
  "highlights",
  "about",
  "services",
  "process",
  "hours",
  "testimonials",
  "faq",
  "contact",
] as const;

export type LandingSectionKey = (typeof LANDING_SECTION_KEYS)[number];

export const LANDING_SECTION_LABELS: Record<LandingSectionKey, string> = {
  hero: "معرفی اصلی",
  highlights: "نوار اعتماد",
  about: "دربارهٔ پزشک",
  services: "خدمات",
  process: "روند رزرو",
  hours: "ساعات پذیرش",
  testimonials: "نظر مراجعان",
  faq: "پرسش‌های متداول",
  contact: "تماس و نشانی",
};

export const THEME_PRESETS = ["teal", "sage", "ocean", "mint"] as const;
export type ThemePresetKey = (typeof THEME_PRESETS)[number];

export const THEME_PRESET_LABELS: Record<ThemePresetKey, string> = {
  teal: "فیروزه‌ای پاک",
  sage: "سبز ملایم",
  ocean: "آبی دریا",
  mint: "آبی‌سبز روشن",
};

export type LandingSection = { key: LandingSectionKey; visible: boolean };

const landingSectionSchema = z.object({
  key: z.enum(LANDING_SECTION_KEYS),
  visible: z.boolean(),
});

/**
 * Stored order and visibility. Unknown keys are dropped, duplicates keep the
 * first entry, and sections missing from storage are appended visible, so a
 * template upgrade that adds a section never hides it silently.
 */
export const landingSectionsSchema = z
  .array(z.unknown())
  .catch([])
  .transform((items) => {
    const seen = new Set<LandingSectionKey>();
    const result: LandingSection[] = [];
    for (const item of items) {
      const parsed = landingSectionSchema.safeParse(item);
      if (parsed.success && !seen.has(parsed.data.key)) {
        seen.add(parsed.data.key);
        result.push(parsed.data);
      }
    }
    for (const key of LANDING_SECTION_KEYS) {
      if (!seen.has(key)) {
        result.push({ key, visible: true });
      }
    }
    // The hero is the page's first impression: always first and visible.
    return [
      { key: "hero" as const, visible: true },
      ...result.filter((section) => section.key !== "hero"),
    ];
  });

export function defaultLandingSections(): LandingSection[] {
  return LANDING_SECTION_KEYS.map((key) => ({ key, visible: true }));
}

/** Accepts only http(s) URLs so a stored link can never become `javascript:`. */
export function safeExternalUrl(value: string | null | undefined): string | null {
  if (!value) {
    return null;
  }
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null;
  } catch {
    return null;
  }
}

// ---- Panel forms -----------------------------------------------------------

/** Persian and Arabic-Indic digits to ASCII, so typed numbers validate either way. */
export function toLatinDigits(value: string): string {
  return value.replace(/[۰-۹٠-٩]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit) >= 0 ? "۰۱۲۳۴۵۶۷۸۹".indexOf(digit) : "٠١٢٣٤٥٦٧٨٩".indexOf(digit)));
}

const text = (max: number, message: string) => z.string().trim().max(max, message);
const optionalText = (max: number, message: string) =>
  text(max, message).transform((value) => (value === "" ? null : value));

/** Empty, or an http(s) URL; anything else (e.g. `javascript:`) is rejected. */
const optionalUrl = z
  .string()
  .trim()
  .max(500, "پیوند طولانی است.")
  .refine((value) => value === "" || safeExternalUrl(value) !== null, "پیوند باید با https:// شروع شود.")
  .transform((value) => (value === "" ? null : value));

export const siteIdentitySchema = z
  .object({
    clinicName: text(80, "نام مطب طولانی است.").min(2, "نام مطب را بنویسید."),
    tagline: optionalText(120, "شعار کوتاه طولانی است."),
    specialtyTitle: optionalText(120, "عنوان تخصص طولانی است."),
    heroTitle: optionalText(90, "تیتر اصلی طولانی است."),
    heroSubtitle: optionalText(400, "زیرتیتر طولانی است."),
    aboutTitle: optionalText(80, "عنوان بخش معرفی طولانی است."),
    about: optionalText(6000, "متن معرفی طولانی است."),
    yearsOfExperience: z
      .string()
      .trim()
      .transform(toLatinDigits)
      .pipe(z.string().regex(/^\d{0,2}$/, "سال تجربه را با عدد بنویسید."))
      .transform((value) => (value === "" ? null : Number(value))),
  })
  .strict();

const PHONE = /^[0-9۰-۹+()\s-]{5,20}$/;

export const siteContactSchema = z
  .object({
    address: optionalText(400, "نشانی طولانی است."),
    city: optionalText(60, "نام شهر طولانی است."),
    mapUrl: optionalUrl,
    email: z
      .string()
      .trim()
      .transform((value) => (value === "" ? null : value))
      .pipe(z.union([z.null(), z.email("ایمیل نامعتبر است.").max(120)])),
    phones: z
      .array(z.string().trim())
      .transform((values) => values.filter((value) => value.length > 0))
      .pipe(z.array(z.string().regex(PHONE, "شمارهٔ تلفن نامعتبر است.")).max(3, "حداکثر سه شماره.")),
    instagram: optionalUrl,
    telegram: optionalUrl,
    whatsapp: optionalUrl,
  })
  .strict();

export const siteThemeSchema = z.object({ themePreset: z.enum(THEME_PRESETS, { error: "تم را انتخاب کنید." }) }).strict();

export const MODULE_FIELDS = [
  "bookingEnabled",
  "messagingEnabled",
  "careRecordsEnabled",
  "remindersEnabled",
  "serviceSearchEnabled",
] as const;

export const siteModulesSchema = z.object(
  Object.fromEntries(MODULE_FIELDS.map((field) => [field, z.boolean()])) as Record<
    (typeof MODULE_FIELDS)[number],
    z.ZodBoolean
  >,
).strict();

export const landingSectionsInputSchema = z
  .array(landingSectionSchema)
  .min(1)
  .max(LANDING_SECTION_KEYS.length)
  .refine((items) => new Set(items.map((item) => item.key)).size === items.length, "بخش تکراری است.");

export const credentialFormSchema = z
  .object({
    title: text(160, "عنوان طولانی است.").min(2, "عنوان را بنویسید."),
    institution: optionalText(160, "نام مؤسسه طولانی است."),
    year: optionalText(20, "سال طولانی است."),
  })
  .strict();

export const faqFormSchema = z
  .object({
    question: text(240, "پرسش طولانی است.").min(3, "پرسش را بنویسید."),
    answer: text(3000, "پاسخ طولانی است.").min(3, "پاسخ را بنویسید."),
    published: z.boolean(),
  })
  .strict();

export const testimonialFormSchema = z
  .object({
    body: text(1200, "متن طولانی است.").min(5, "متن نظر را بنویسید."),
    authorLabel: text(80, "نام نمایشی طولانی است.").min(2, "نام نمایشی را بنویسید (مثلاً «مراجع»)."),
    published: z.boolean(),
  })
  .strict();

/** Ids in their new display order. */
export const orderSchema = z.array(z.string().trim().min(1).max(64)).min(1).max(200);
