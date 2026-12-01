import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/app/generated/prisma/client";
import { specialty } from "../src/branding/specialty";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { hashPassword } from "../src/lib/password";
import { removeImage, writeImage } from "../src/lib/storage";
import { addCivilDays, civilToUtcDate, saturdayWeekIndex, tehranCivilDate } from "../src/lib/tehran";
import { defaultLandingSections } from "../src/lib/validators/site-settings";

const PHYSICIAN_EMAIL = "doctor@example.test";
const PHYSICIAN_USERNAME = "doctor-demo";
const PHYSICIAN_NAME = "ایلحان دیه جی";
const PHYSICIAN_DISPLAY_NAME = "دکتر ایلحان دیه جی";
const DEFAULT_PASSWORD = "local-demo";
const PROFILE_BIO =
  "روانپزشک و متخصص مغز و اعصاب. ویزیت بزرگسال برای مرور خواب، خلق، تمرکز و نشانه‌های عصبی. این معرفی نمونهٔ محلی است و به پزشک واقعی اشاره ندارد.";

const services = [
  {
    title: "ویزیت روانپزشکی",
    description:
      "گفت‌وگوی اولیه برای مرور خواب، خلق و تمرکز. این شرح نمونهٔ محلی است و تشخیص یا نسخه نیست.",
    priceMin: 800000,
    priceMax: 1200000,
    currencyLabel: "تومان",
    published: true,
    sortOrder: 0,
    sections: [
      {
        title: "پیش از مراجعه",
        body: "فهرست داروهای فعلی و گزارش‌های قبلی را همراه داشته باشید.",
      },
      {
        title: "مدت گفت‌وگو",
        body: "جلسهٔ اول معمولاً حدود چهل و پنج دقیقه است. وقت قطعی بعد از پذیرش درخواست هماهنگ می‌شود.",
      },
    ],
  },
  {
    title: "ویزیت مغز و اعصاب",
    description:
      "بررسی شرح‌حال نشانه‌های عصبی مانند سردرد یا اختلال تعادل. نتیجهٔ تصویربرداری قبلی را همراه بیاورید.",
    priceMin: 900000,
    priceMax: 1400000,
    currencyLabel: "تومان",
    published: true,
    sortOrder: 1,
    sections: [
      {
        title: "مدارک مفید",
        body: "تصویربرداری یا آزمایش قبلی را بیاورید. این صفحه جایگزین معاینه نیست.",
      },
    ],
  },
  {
    title: "جلسه پیگیری",
    description:
      "مرور کوتاه روند قبلی برای کسی که یک بار ویزیت شده است. تغییر دارو فقط در ویزیت و با نظر پزشک ثبت می‌شود.",
    priceMin: 400000,
    priceMax: 600000,
    currencyLabel: "تومان",
    published: true,
    sortOrder: 2,
    sections: [
      {
        title: "مناسب چه زمانی است",
        body: "وقتی سؤال تازه‌ای دربارهٔ روند پیگیری دارید، نه برای شروع ارزیابی اول.",
      },
    ],
  },
  {
    title: "ارزیابی تکمیلی",
    description:
      "جلسهٔ طولانی‌تر برای مرور همان شرح‌حال، وقتی وقت اول کافی نبوده است. این خدمت در سایت عمومی پنهان است.",
    priceMin: 1500000,
    priceMax: 1800000,
    currencyLabel: "تومان",
    published: false,
    sortOrder: 3,
    sections: [
      {
        title: "نمایش",
        body: "تا وقتی پزشک آن را منتشر نکند، در فهرست عمومی خدمات دیده نمی‌شود.",
      },
    ],
  },
] as const;

const patients = [
  {
    email: "demo.patient.one@example.test",
    username: "kian-maradi",
    name: "کیان مرادی",
    requests: [
      {
        serviceTitle: "ویزیت روانپزشکی",
        status: "accepted" as const,
        note: "نمونهٔ محلی: درخواست ویزیت اول پذیرفته شده است.",
      },
      {
        serviceTitle: "جلسه پیگیری",
        status: "pending" as const,
        note: "نمونهٔ محلی: می‌خواهم زمان پیگیری را هماهنگ کنیم.",
      },
    ],
  },
  {
    email: "demo.patient.two@example.test",
    username: "neda-ahmadi",
    name: "ندا احمدی",
    requests: [
      {
        serviceTitle: "ویزیت مغز و اعصاب",
        status: "declined" as const,
        note: "نمونهٔ محلی: این درخواست رد شده است.",
      },
    ],
  },
  {
    email: "demo.patient.three@example.test",
    username: "parsa-nemati",
    name: "پارسا نعمتی",
    requests: [
      {
        serviceTitle: "جلسه پیگیری",
        status: "cancelled" as const,
        note: "نمونهٔ محلی: این درخواست لغو شده است.",
      },
    ],
  },
  {
    email: "demo.patient.four@example.test",
    username: "hasti-rad",
    name: "هستی راد",
    requests: [
      {
        serviceTitle: "ویزیت مغز و اعصاب",
        status: "accepted" as const,
        note: "نمونهٔ محلی: درخواست ویزیت مغز و اعصاب پذیرفته شده است.",
      },
    ],
  },
];

type SeedClient = InstanceType<typeof PrismaClient>;

/** Clinic settings and landing content from the specialty defaults. */
async function seedSiteContent(prisma: SeedClient) {
  const settings = {
    clinicName: specialty.clinicName,
    tagline: specialty.tagline,
    specialtyTitle: specialty.specialtyTitle,
    heroTitle: specialty.heroTitle,
    heroSubtitle: specialty.heroSubtitle,
    aboutTitle: specialty.aboutTitle,
    about: PROFILE_BIO,
    yearsOfExperience: specialty.yearsOfExperience,
    city: specialty.city,
    address: specialty.address,
    phones: ["021 1234 5678"],
    email: "clinic@example.test",
    instagram: "https://instagram.com/example",
    telegram: "https://t.me/example",
    landingSections: defaultLandingSections(),
  };
  await prisma.siteSettings.upsert({
    where: { singleton: 1 },
    update: settings,
    create: settings,
  });

  await prisma.credential.deleteMany();
  await prisma.credential.createMany({
    data: specialty.credentials.map((item, sortOrder) => ({ ...item, sortOrder })),
  });
  await prisma.faqItem.deleteMany();
  await prisma.faqItem.createMany({
    data: specialty.faq.map((item, sortOrder) => ({ ...item, sortOrder })),
  });
  await prisma.testimonial.deleteMany();
  await prisma.testimonial.createMany({
    data: specialty.testimonials.map((item, sortOrder) => ({ ...item, sortOrder, published: true })),
  });
}

const DEMO_WINDOWS = [
  { startTime: "10:00", endTime: "11:00" },
  { startTime: "16:00", endTime: "17:00" },
  { startTime: "17:00", endTime: "18:00" },
  { startTime: "18:00", endTime: "19:00" },
];
const FRIDAY_INDEX = 6;

/** Open windows for the next two weeks (Fridays closed) so booking can be tried. */
async function seedBookingWindows(prisma: SeedClient, physicianProfileId: string) {
  const today = tehranCivilDate();
  for (let offset = 0; offset < 14; offset += 1) {
    const civil = addCivilDays(today, offset);
    const date = civil ? civilToUtcDate(civil) : null;
    if (!civil || !date) {
      continue;
    }
    const closed = saturdayWeekIndex(civil) === FRIDAY_INDEX;
    const day = await prisma.bookingDay.upsert({
      where: { physicianProfileId_date: { physicianProfileId, date } },
      update: {},
      create: { physicianProfileId, date, closed },
      select: { id: true, _count: { select: { windows: true } } },
    });
    if (!closed && day._count.windows === 0) {
      await prisma.bookingWindow.createMany({
        data: DEMO_WINDOWS.map((window) => ({ bookingDayId: day.id, ...window })),
      });
    }
  }
}

/**
 * Sample photos (AI-generated, fictional) so the demo site looks lived-in.
 * The doctor replaces them from the panel; old files are removed when unused.
 */
const SEED_PHOTOS_DIR = path.resolve(process.cwd(), "prisma/seed-assets");
const SERVICE_PHOTOS: Record<string, string> = {
  "ویزیت روانپزشکی": "consult-room.webp",
  "ویزیت مغز و اعصاب": "neurology-desk.webp",
  "جلسه پیگیری": "followup-tablet.webp",
};

async function storeSeedPhoto(file: string) {
  return writeImage(await readFile(path.join(SEED_PHOTOS_DIR, file)));
}

async function dropIfUnused(prisma: SeedClient, key: string | null) {
  if (!key) return;
  const [services, photos] = await Promise.all([
    prisma.medicalService.count({ where: { imageKey: key } }),
    prisma.physicianProfile.count({ where: { photoKey: key } }),
  ]);
  if (services + photos === 0) await removeImage(key);
}

async function seedPhotos(prisma: SeedClient, physicianProfileId: string, serviceIds: Map<string, string>) {
  const profile = await prisma.physicianProfile.findUniqueOrThrow({
    where: { id: physicianProfileId },
    select: { photoKey: true },
  });
  const photoKey = await storeSeedPhoto("doctor-portrait.webp");
  await prisma.physicianProfile.update({ where: { id: physicianProfileId }, data: { photoKey } });
  await dropIfUnused(prisma, profile.photoKey);

  for (const [title, file] of Object.entries(SERVICE_PHOTOS)) {
    const id = serviceIds.get(title);
    if (!id) continue;
    const before = await prisma.medicalService.findUniqueOrThrow({ where: { id }, select: { imageKey: true } });
    const imageKey = await storeSeedPhoto(file);
    await prisma.medicalService.update({ where: { id }, data: { imageKey } });
    await dropIfUnused(prisma, before.imageKey);
  }
}

async function main() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is not set.");
  }

  const password = process.env.SEED_DEMO_PASSWORD ?? DEFAULT_PASSWORD;
  if (!process.env.SEED_DEMO_PASSWORD) {
    console.log("SEED_DEMO_PASSWORD نبود؛ رمز محلی حساب‌های نمونه: local-demo");
  }

  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: databaseUrl }),
  });

  try {
    const passwordHash = await hashPassword(password);

    const existingPhysicianUser = await prisma.user.findUnique({
      where: { email: PHYSICIAN_EMAIL },
      select: { id: true },
    });
    const physicianUser = existingPhysicianUser
      ? await prisma.user.update({
          where: { email: PHYSICIAN_EMAIL },
          data: { name: PHYSICIAN_NAME, username: PHYSICIAN_USERNAME },
        })
      : await prisma.user.create({
          data: {
            email: PHYSICIAN_EMAIL,
            username: PHYSICIAN_USERNAME,
            name: PHYSICIAN_NAME,
            passwordHash,
          },
        });

    const singletonProfile = await prisma.physicianProfile.findFirst({
      select: { id: true, userId: true },
    });

    const physician = singletonProfile
      ? await prisma.physicianProfile.update({
          where: { id: singletonProfile.id },
          data: {
            userId: physicianUser.id,
            displayName: PHYSICIAN_DISPLAY_NAME,
            gender: "مرد",
            bio: PROFILE_BIO,
          },
        })
      : await prisma.physicianProfile.create({
          data: {
            userId: physicianUser.id,
            displayName: PHYSICIAN_DISPLAY_NAME,
            gender: "مرد",
            bio: PROFILE_BIO,
          },
        });

    const owner = await prisma.user.findUniqueOrThrow({
      where: { id: physician.userId },
      select: { id: true, email: true },
    });

    const serviceIds = new Map<string, string>();
    for (const service of services) {
      const found = await prisma.medicalService.findFirst({
        where: { physicianProfileId: physician.id, title: service.title },
        select: { id: true },
      });
      const saved = found
        ? await prisma.medicalService.update({
            where: { id: found.id },
            data: {
              description: service.description,
              priceMin: service.priceMin,
              priceMax: service.priceMax,
              currencyLabel: service.currencyLabel,
              published: service.published,
              sortOrder: service.sortOrder,
            },
          })
        : await prisma.medicalService.create({
            data: {
              physicianProfileId: physician.id,
              title: service.title,
              description: service.description,
              priceMin: service.priceMin,
              priceMax: service.priceMax,
              currencyLabel: service.currencyLabel,
              published: service.published,
              sortOrder: service.sortOrder,
            },
          });
      await prisma.serviceSection.deleteMany({ where: { serviceId: saved.id } });
      await prisma.serviceSection.createMany({
        data: service.sections.map((section, index) => ({
          serviceId: saved.id,
          title: section.title,
          body: section.body,
          sortOrder: index,
        })),
      });
      serviceIds.set(service.title, saved.id);
    }

    await seedSiteContent(prisma);
    await seedPhotos(prisma, physician.id, serviceIds);
    await seedBookingWindows(prisma, physician.id);

    const demoUserIds = [physicianUser.id, owner.id];

    for (const patient of patients) {
      const user = await prisma.user.upsert({
        where: { email: patient.email },
        update: { passwordHash, name: patient.name, username: patient.username },
        create: {
          email: patient.email,
          username: patient.username,
          name: patient.name,
          passwordHash,
        },
      });
      demoUserIds.push(user.id);
      const profile = await prisma.patientProfile.upsert({
        where: { userId: user.id },
        update: {},
        create: { userId: user.id },
      });

      let accepted = false;
      for (const request of patient.requests) {
        const serviceId = serviceIds.get(request.serviceTitle);
        if (!serviceId) {
          throw new Error(`missing service ${request.serviceTitle}`);
        }
        const found = await prisma.serviceRequest.findFirst({
          where: {
            patientProfileId: profile.id,
            serviceId,
            note: request.note,
          },
          select: { id: true },
        });
        if (found) {
          await prisma.serviceRequest.update({
            where: { id: found.id },
            data: { status: request.status },
          });
        } else {
          await prisma.serviceRequest.create({
            data: {
              patientProfileId: profile.id,
              serviceId,
              status: request.status,
              note: request.note,
            },
          });
        }
        if (request.status === "accepted") {
          accepted = true;
        }
      }

      if (accepted) {
        await prisma.careRelationship.upsert({
          where: {
            physicianProfileId_patientProfileId: {
              physicianProfileId: physician.id,
              patientProfileId: profile.id,
            },
          },
          update: {},
          create: {
            physicianProfileId: physician.id,
            patientProfileId: profile.id,
          },
        });
      }
    }

    const accountUsers = [...new Set(demoUserIds)];
    for (const userId of accountUsers) {
      await prisma.account.upsert({
        where: {
          provider_providerAccountId: {
            provider: "seed",
            providerAccountId: userId,
          },
        },
        update: { type: "credentials" },
        create: {
          userId,
          type: "credentials",
          provider: "seed",
          providerAccountId: userId,
        },
      });

      const sessionToken = `seed-local-${userId}`;
      await prisma.session.upsert({
        where: { sessionToken },
        update: { expires: new Date(Date.now() + 24 * 60 * 60 * 1000) },
        create: {
          sessionToken,
          userId,
          expires: new Date(Date.now() + 24 * 60 * 60 * 1000),
        },
      });
    }

    const expiredToken = "seed-expired";
    await prisma.verificationToken.deleteMany({ where: { token: expiredToken } });
    await prisma.verificationToken.create({
      data: {
        identifier: owner.email,
        token: expiredToken,
        expires: new Date(Date.now() - 24 * 60 * 60 * 1000),
      },
    });

    console.log(`پزشک صاحب پروفایل: ${owner.email}`);
    for (const patient of patients) {
      console.log(`بیمار نمونه: ${patient.email}`);
    }
    console.log("نشست‌های نمونه کوکی ورود نیستند.");
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "seed failed");
  process.exit(1);
});
