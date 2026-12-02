<div align="center">

<img src="docs/screenshots/home-light.jpg" alt="EveryClinic public physician site" width="100%">

# EveryClinic

**A Persian-first (RTL) platform for a doctor's practice: public site, booking requests, care records and messaging.**

**سکوی فارسی و راست‌به‌چپ برای مطب پزشک: سایت عمومی، درخواست رزرو، پرونده‌ی درمان و پیام‌رسانی.**

[![CI](https://github.com/ilhandieji/everyclinic/actions/workflows/ci.yml/badge.svg)](https://github.com/ilhandieji/everyclinic/actions/workflows/ci.yml)
![Next.js](https://img.shields.io/badge/Next.js-16-000?logo=nextdotjs)
![React](https://img.shields.io/badge/React-19-149eca?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-7-2d3748?logo=prisma)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-17-4169e1?logo=postgresql&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-06b6d4?logo=tailwindcss&logoColor=white)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

[**English**](#english) · [**فارسی**](#فارسی) · [Screenshots](#screenshots)

</div>

> [!NOTE]
> Every name, service, price, patient and testimonial in this repository and its screenshots is **synthetic demo data**. This is a software portfolio project, not a medical product, and it gives no clinical advice.
>
> همه‌ی نام‌ها، خدمات، قیمت‌ها، بیماران و نظرات در این مخزن و تصاویر **داده‌ی نمایشی ساختگی** هستند. این پروژه نمونه‌کار نرم‌افزاری است، نه محصول پزشکی.

---

<a id="english"></a>

## English

### Overview

EveryClinic gives a single physician a complete online practice. Patients find the doctor on a public site and request a service in one of the doctor's booking windows. The doctor then runs the practice from a management panel: requests, schedule, patients, prescriptions, follow-up reminders, messages and site content.

The whole interface is Persian with a right-to-left layout, uses the Tehran time zone and Persian (Jalali) dates, and has light and dark themes.

### Features

| For patients | For the physician |
|---|---|
| Public site with the doctor's profile, services, FAQ, hours and contact info | Dashboard with today's visits, pending requests and an 8-week chart |
| Service search and service detail pages | Requests: accept, decline, set the exact visit time, mark *completed* or *no-show* |
| Book a whole booking window for a service; cancel while pending | Weekly booking windows, copy a week, calendar view, walk-in visits |
| "My care" timeline: requests, prescriptions, medication status, reminders | Patient records: summary, request history, prescriptions, medication events, reminders |
| Messages with the clinic and an in-app notification inbox | Two-way messaging with patients |
| Register, log in, "remember me"; sessions are revocable server-side | Manage services (prices, sections, images), site content, theme preset and page sections |

### Tech stack

| Layer | Tools |
|---|---|
| Framework | Next.js 16 (App Router, Server Actions, `cacheComponents`), React 19 |
| Language | TypeScript (strict, no `any`) |
| Data | PostgreSQL 17, Prisma 7 (`prisma-client` generator, `@prisma/adapter-pg`), SQL migrations with CHECK constraints and partial unique indexes |
| Validation | Zod 4, shared by forms and server actions |
| Auth | NextAuth v4 credentials, JWT backed by a revocable `Session` row |
| UI | Tailwind CSS 4, shadcn/ui on Radix, Lucide icons, Framer Motion (respects `prefers-reduced-motion`) |
| Fonts | Vazirmatn (Persian), Inter (Latin), Markazi Text (display) |
| Tooling | ESLint (with import-boundary rules), `node:test` via `tsx`, Docker Compose, GitHub Actions |

### Architecture

```mermaid
flowchart LR
    B[Browser<br/>RTL React UI] -->|form / server action| A[Server actions<br/>createAction wrapper]
    B -->|GET| P[Server components<br/>pages]
    B -->|JSON| R[Route handlers<br/>/api/*, /media/*]
    A --> G[Access guards<br/>currentPhysician · currentPatient ·<br/>requirePhysicianPatient]
    P --> G
    R --> G
    A --> Z[Zod validators]
    G --> DB[(PostgreSQL<br/>via Prisma 7)]
    A --> DB
    R --> S[StorageProvider<br/>local disk → S3-ready]
```

- **Every query and mutation is authorized on the server** (`src/lib/access.ts`) and scoped to the signed-in user's own profile id. IDs sent by the browser are never trusted as permission.
- **One action wrapper** (`src/lib/action/create-action.ts`) turns expected domain errors (`AppError`, `ForbiddenError`, `ConflictError`, ...) and Prisma errors (`mapPrismaError`) into a typed `ActionState`. Unexpected errors return a generic Persian message and log only a fixed event name.
- **Storage is behind an interface** (`src/lib/storage.ts`), so the local-disk adapter can be swapped for S3-compatible storage without touching business code.
- **ESLint enforces layer boundaries**: client and UI components cannot import Prisma, auth, env or storage modules.

### Domain model (simplified)

```mermaid
erDiagram
    User ||--o| PhysicianProfile : "is"
    User ||--o| PatientProfile : "is"
    PhysicianProfile ||--o{ MedicalService : offers
    PhysicianProfile ||--o{ BookingDay : schedules
    BookingDay ||--o{ BookingWindow : has
    PatientProfile ||--o{ ServiceRequest : sends
    MedicalService ||--o{ ServiceRequest : "requested as"
    BookingWindow |o--o| ServiceRequest : reserves
    PhysicianProfile ||--o{ CareRelationship : ""
    PatientProfile ||--o{ CareRelationship : ""
    PatientProfile ||--o{ Prescription : receives
    Prescription ||--o{ MedicationStatusEvent : "append-only"
    PatientProfile ||--o{ FollowUpReminder : has
    User ||--o{ Notification : receives
    Conversation ||--o{ Message : contains
```

Design choices worth noting:

- A **service request is not an appointment**. The patient reserves a whole booking window; the doctor accepts and then sets the exact visit time.
- **Prescriptions and medication history are append-only.** Stopping a medication adds a status event; nothing is deleted. Clinical writes record their author and time.
- **Database constraints back the business rules**: exactly one physician row (`physician_profiles_singleton_is_one`), price bounds (`medical_services_price_bounds`), and at most one pending request per patient and service (`service_requests_one_pending`).
- The physician cannot be created from the app. Logging in proves identity only; the physician role is a database row.

### Service request lifecycle

```mermaid
stateDiagram-v2
    [*] --> pending: patient books a window
    pending --> cancelled: patient cancels
    pending --> declined: physician declines
    pending --> accepted: physician accepts
    accepted --> completed: visit happened
    accepted --> no_show: patient did not attend
    completed --> [*]
    no_show --> [*]
    declined --> [*]
    cancelled --> [*]
```

Status changes use conditional updates (`updateMany ... where status = "pending"`), so two concurrent clicks cannot both succeed.

### Security

- Server-side authorization and Zod validation on every input
- Rate limiting for login (per IP and per email) and registration
- No account enumeration by timing: a dummy password hash is verified for unknown emails
- Revocable sessions: each JWT points at a `Session` row; logout deletes it
- Uploads: allow-listed image types detected from the file bytes, a real byte cap while streaming the body, unguessable keys, and unpublished images served only to their owner
- Content-Security-Policy, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`
- Environment variables validated with Zod (`src/lib/env.ts`); no secrets in the repository
- Safe callback URLs (no protocol-relative or backslash redirects)

### Getting started

**Requirements:** Node.js 24, pnpm, PostgreSQL 17 (or Docker).

```bash
git clone https://github.com/ilhandieji/everyclinic.git
cd everyclinic
cp .env.example .env   # then set DATABASE_URL and NEXTAUTH_SECRET
```

```bash
pnpm install
pnpm exec prisma generate --config prisma7.config.ts
pnpm db:migrate
pnpm db:seed
pnpm dev
```

Open <http://localhost:3000>.

**Or with Docker** (Postgres + dev server; Postgres is published on `localhost:5433`):

```bash
docker compose up --build
```

```bash
docker compose exec app pnpm db:seed
```

#### Demo accounts (created by `pnpm db:seed`)

| Role | Email | Password |
|---|---|---|
| Physician | `doctor@example.test` | `local-demo` |
| Patient | `demo.patient.one@example.test` | `local-demo` |

Set `SEED_DEMO_PASSWORD` in `.env` to use a different password.

### Quality checks

```bash
pnpm lint
pnpm exec tsc --noEmit
pnpm test
pnpm build
```

The unit tests (`tests/`) cover pricing, request eligibility, booking windows and availability, schedule math, Tehran time conversion, rate limiting, upload sniffing and stream limits, validators and the action error wrapper. CI runs all four checks on every push.

### Project structure

```text
prisma/            schema, SQL migrations, demo seed
src/app/           routes: public site, /services, /care, /requests, /messages, /manage/*
src/app/api/       auth, registration, uploads, search, notifications
src/components/    ui (shadcn primitives), site, layout, manage, motion, auth
src/lib/           access guards, auth, actions, validators, booking & schedule logic, storage, errors
src/branding/      specialty text and artwork (swap for another specialty)
tests/             unit tests for the pure business rules
docs/              architecture, domain model, roadmap, screenshots
```

### Known limitations and roadmap

This is an honest list of what is **not** built yet:

- **Payments and installments** are designed (amounts in integer rials, `PENDING/PAID/FAILED`, idempotent verify, ZarinPal and Jibit behind one interface) but not implemented.
- **Reminder delivery**: reminders are stored and shown in the app, but no scheduler sends them by SMS, email or push yet.
- **Rate limiting is in-memory** and trusts `X-Forwarded-For`, which is fine for one process behind a trusted proxy. A multi-instance deploy needs a shared store.
- **CSP still allows `'unsafe-inline'`**; a nonce-based CSP is planned.
- The Docker setup is for **local development**, not production.
- **No end-to-end tests yet** (Playwright is the planned tool).
- Single-physician tenant by design; uploaded images keep their EXIF metadata until image re-encoding is added.

See [docs/roadmap.md](docs/roadmap.md) and [docs/ai/domain-model.md](docs/ai/domain-model.md) for details (in Persian).

---

<a id="فارسی"></a>

<div dir="rtl">

## فارسی

### معرفی

EveryClinic یک مطب آنلاین کامل برای یک پزشک است. بیمار پزشک را در سایت عمومی پیدا می‌کند و برای یک خدمت، یکی از بازه‌های پذیرش پزشک را رزرو می‌کند. پزشک مطب را از پنل مدیریت می‌گرداند: درخواست‌ها، زمان‌بندی، بیماران، نسخه‌ها، یادآورهای پیگیری، پیام‌ها و محتوای سایت.

کل رابط فارسی و راست‌به‌چپ است، با منطقه‌ی زمانی تهران و تاریخ شمسی، و تم روشن و تاریک دارد.

### امکانات

| برای بیمار | برای پزشک |
|---|---|
| سایت عمومی با معرفی پزشک، خدمات، پرسش‌های متداول، ساعت کاری و تماس | داشبورد با ویزیت‌های امروز، درخواست‌های در انتظار و نمودار ۸ هفته |
| جستجوی خدمات و صفحه‌ی جزئیات هر خدمت | درخواست‌ها: پذیرش، رد، تعیین ساعت دقیق ویزیت، ثبت «انجام شد» یا «نیامد» |
| رزرو یک بازه‌ی کامل برای خدمت و لغو تا پیش از پذیرش | بازه‌های پذیرش هفتگی، کپی هفته، نمای تقویم، ثبت نوبت حضوری |
| خط زمانی «درمان من»: درخواست‌ها، نسخه‌ها، وضعیت دارو، یادآورها | پرونده‌ی بیمار: خلاصه، سابقه‌ی درخواست، نسخه، رویدادهای دارو، یادآور |
| پیام به مطب و صندوق اعلان درون‌برنامه‌ای | پیام‌رسانی دوطرفه با بیماران |
| ثبت‌نام، ورود، «مرا به خاطر بسپار»، باطل‌شدن نشست | مدیریت خدمات (قیمت، بخش‌ها، تصویر)، محتوای سایت، تم رنگی و بخش‌های صفحه |

### فناوری‌ها

| لایه | ابزار |
|---|---|
| فریم‌ورک | Next.js 16 (App Router، Server Actions، `cacheComponents`)، React 19 |
| زبان | TypeScript با `strict` و بدون `any` |
| داده | PostgreSQL 17، Prisma 7 با `@prisma/adapter-pg`، migrationهای SQL با CHECK constraint و ایندکس یکتای جزئی |
| اعتبارسنجی | Zod 4، مشترک بین فرم و server action |
| احراز هویت | NextAuth v4 (credentials)، JWT متکی به ردیف قابل‌باطل‌شدن `Session` |
| رابط کاربری | Tailwind CSS 4، shadcn/ui روی Radix، آیکون Lucide، Framer Motion با رعایت `prefers-reduced-motion` |
| فونت | Vazirmatn (فارسی)، Inter (لاتین)، Markazi Text (تیتر) |
| ابزار | ESLint با قواعد مرز import، تست با `node:test` و `tsx`، Docker Compose، GitHub Actions |

### معماری

نمودار معماری، مدل داده و چرخه‌ی وضعیت درخواست در [بخش انگلیسی](#architecture) آمده است. نکات اصلی:

- **هر query و mutation روی سرور مجوز می‌گیرد** (`src/lib/access.ts`) و به شناسه‌ی پروفایل خود کاربر محدود می‌شود. شناسه‌ای که مرورگر می‌فرستد هرگز مجوز حساب نمی‌شود.
- **یک wrapper برای همه‌ی actionها** (`src/lib/action/create-action.ts`) خطاهای دامنه (`AppError` و زیرکلاس‌ها) و خطاهای Prisma را به `ActionState` تایپ‌شده تبدیل می‌کند. خطای غیرمنتظره فقط پیام عمومی فارسی برمی‌گرداند.
- **ذخیره‌سازی پشت یک interface است** (`src/lib/storage.ts`) و آداپتر دیسک محلی بدون تغییر کد بیزینسی با S3 جایگزین‌پذیر است.
- **ESLint مرز لایه‌ها را اجبار می‌کند**: کامپوننت کلاینت به Prisma، auth، env و storage دسترسی ندارد.

تصمیم‌های دامنه:

- **درخواست خدمت ≠ نوبت قطعی.** بیمار یک بازه‌ی کامل رزرو می‌کند و پزشک بعد از پذیرش، ساعت دقیق را تعیین می‌کند.
- **نسخه و سابقه‌ی دارو append-only هستند.** قطع دارو یک رویداد وضعیت اضافه می‌کند و چیزی پاک نمی‌شود. هر نوشتن بالینی نویسنده و زمان دارد.
- **قواعد بیزینسی در خود دیتابیس هم تضمین شده‌اند**: فقط یک ردیف پزشک، سقف و کف قیمت، و حداکثر یک درخواست در انتظار برای هر بیمار و خدمت.
- تغییر وضعیت با update شرطی انجام می‌شود تا دو کلیک همزمان هر دو موفق نشوند.

### امنیت

- مجوز سمت سرور و اعتبارسنجی Zod برای هر ورودی
- rate limit برای ورود (بر اساس IP و ایمیل) و ثبت‌نام
- جلوگیری از تشخیص وجود ایمیل از روی زمان پاسخ ورود
- نشست قابل‌باطل‌شدن: هر JWT به یک ردیف `Session` اشاره می‌کند
- آپلود: تشخیص نوع تصویر از بایت‌ها، سقف واقعی حجم هنگام خواندن stream، کلید غیرقابل‌حدس، و نمایش تصویر منتشرنشده فقط به صاحبش
- هدرهای CSP، `X-Frame-Options`، `Referrer-Policy` و `Permissions-Policy`
- اعتبارسنجی متغیرهای محیطی با Zod و نبود هیچ secret در مخزن

### راه‌اندازی

پیش‌نیاز: Node.js 24، pnpm و PostgreSQL 17 (یا Docker). دستورها همان دستورهای [بخش انگلیسی](#getting-started) هستند:

</div>

```bash
cp .env.example .env
pnpm install
pnpm exec prisma generate --config prisma7.config.ts
pnpm db:migrate
pnpm db:seed
pnpm dev
```

<div dir="rtl">

سپس <span dir="ltr">`http://localhost:3000`</span> را باز کنید. حساب‌های نمایشی:

| نقش | ایمیل | رمز |
|---|---|---|
| پزشک | <span dir="ltr">`doctor@example.test`</span> | <span dir="ltr">`local-demo`</span> |
| بیمار | <span dir="ltr">`demo.patient.one@example.test`</span> | <span dir="ltr">`local-demo`</span> |

### محدودیت‌ها و نقشه‌ی راه

آنچه هنوز ساخته **نشده** است:

- **پرداخت و اقساط** طراحی شده (مبلغ به ریال و عدد صحیح، وضعیت `PENDING/PAID/FAILED`، تأیید idempotent، زرین‌پال و جیبیت پشت یک interface) ولی پیاده نشده است.
- **ارسال یادآور**: یادآورها ذخیره و در برنامه نمایش داده می‌شوند، ولی هنوز با پیامک، ایمیل یا push ارسال نمی‌شوند.
- **rate limit درون‌حافظه‌ای** است و برای یک پردازه پشت proxy مطمئن کافی است؛ برای چند instance به store مشترک نیاز دارد.
- CSP هنوز `'unsafe-inline'` دارد؛ CSP مبتنی بر nonce در برنامه است.
- Docker فعلی برای **توسعه‌ی محلی** است، نه production.
- **تست end-to-end** هنوز نوشته نشده است (ابزار برنامه‌ریزی‌شده: Playwright).

جزئیات بیشتر: [نقشه‌ی ارتقا](docs/roadmap.md) و [مدل دامنه](docs/ai/domain-model.md).

</div>

---

<a id="screenshots"></a>

## Screenshots · تصاویر

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/home-light.jpg" alt="Public site, light theme"><br><sub>Public site · سایت عمومی</sub></td>
    <td width="50%"><img src="docs/screenshots/home-dark.jpg" alt="Public site, dark theme"><br><sub>Dark theme · تم تاریک</sub></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/manage-dashboard.jpg" alt="Physician dashboard"><br><sub>Physician dashboard · داشبورد پزشک</sub></td>
    <td><img src="docs/screenshots/manage-requests.jpg" alt="Booking requests"><br><sub>Booking requests · درخواست‌های رزرو</sub></td>
  </tr>
</table>

<details>
<summary><b>More screenshots · تصاویر بیشتر</b></summary>

<br>

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/services.jpg" alt="Services"><br><sub>Services · خدمات</sub></td>
    <td width="50%"><img src="docs/screenshots/service-detail.jpg" alt="Service detail"><br><sub>Service detail and booking · جزئیات خدمت و رزرو</sub></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/manage-schedule.jpg" alt="Booking windows"><br><sub>Booking windows · بازه‌های پذیرش</sub></td>
    <td><img src="docs/screenshots/manage-calendar.jpg" alt="Calendar"><br><sub>Calendar · تقویم</sub></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/manage-patients.jpg" alt="Patients"><br><sub>Patients · بیماران</sub></td>
    <td><img src="docs/screenshots/manage-patient-record.jpg" alt="Patient record"><br><sub>Patient record · پرونده‌ی بیمار</sub></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/manage-messages.jpg" alt="Messages"><br><sub>Messages · پیام‌ها</sub></td>
    <td><img src="docs/screenshots/manage-settings.jpg" alt="Site settings"><br><sub>Theme and site settings · تنظیمات سایت</sub></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/patient-care.jpg" alt="Patient care timeline"><br><sub>Patient: my care · بیمار: درمان من</sub></td>
    <td><img src="docs/screenshots/patient-requests.jpg" alt="Patient requests"><br><sub>Patient: my requests · بیمار: درخواست‌های من</sub></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/manage-dashboard-dark.jpg" alt="Dashboard, dark theme"><br><sub>Dashboard, dark · داشبورد، تاریک</sub></td>
    <td><img src="docs/screenshots/patient-notifications.jpg" alt="Notifications"><br><sub>Notifications · اعلان‌ها</sub></td>
  </tr>
</table>

<p align="center">
  <img src="docs/screenshots/mobile-home-light.jpg" alt="Mobile, light" width="30%">
  &nbsp;
  <img src="docs/screenshots/mobile-home-dark.jpg" alt="Mobile, dark" width="30%">
</p>

</details>

---

## License

[MIT](LICENSE) © 2026 Ilhan Dieji
