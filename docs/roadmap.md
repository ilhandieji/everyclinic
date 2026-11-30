# نقشه‌ی ارتقا

بر اساس بازبینی کد در 2026-11-30. هر بند یک کار جدا است و قبل از اجرا تأیید می‌خواهد. ترتیب milestoneهای محصول از [docs/ai/domain-model.md](ai/domain-model.md) می‌آید و رابطه با master prompt در [CLAUDE.md](../CLAUDE.md) بخش ۱ آمده است.

## وضعیت فعلی

ساخته‌شده:
- صفحه‌ی عمومی پزشک (singleton)، خدمات و جزئیات خدمت
- درخواست خدمت با رزرو یک window کامل
- مدیریت خدمات، پروفایل، درخواست‌ها و برنامه‌ی زمانی
- رابطه‌ی درمان، نسخه‌ی immutable و رویدادهای وضعیت دارو
- یادآور پیگیری و اعلان درون‌برنامه‌ای
- آپلود تصویر روی دیسک محلی
- NextAuth v4 credentials

ساخته‌نشده:
- موجودیت Appointment
- Encounter
- پرداخت و اقساط
- ارسال یادآور: نه زمان‌بندی دارد و نه کانال SMS، ایمیل یا push
- نقش ادمین/staff
- تست‌های integration و e2e

## P0: ریسک امنیتی و درستی (کوچک)

وضعیت در 2026-11-30: انجام شده‌ها:
- rate limit درون‌حافظه‌ای (`src/lib/rate-limit.ts`)
- سقف واقعی body آپلود (`src/lib/limited-body.ts`)
- محدودیت طول `q` در جستجو
- security headers و CSP (فعلاً با `unsafe-inline`)
- رفع race در یادآور
- try/catch برای `removeServiceImage`
- cache عمومی برای تصاویر عمومی
- پاک‌سازی Session‌های منقضی هنگام ورود
- حذف `getSessionMaxAge`، `ui-classes.ts` و سه server action بلااستفاده‌ی اعلان

باقی‌مانده‌ها:
- **EXIF:** نیاز به `sharp` دارد.
- **dependencyهای بلااستفاده:** حذف آن‌ها تأیید می‌خواهد.
- **پیام 409 ثبت‌نام:** عمداً نگه داشته شد. تا وقتی ایمیل تأیید نمی‌شود، پیام عمومی فقط کاربر را گیج می‌کند. rate limit جلوی شمارش انبوه ایمیل‌ها را می‌گیرد.
- **`completed`:** منتظر milestone Appointment است.
- **`DATABASE_URL`:** بررسی آن در P1 با `env.ts` انجام می‌شود.

| مورد | محل | پیشنهاد |
|---|---|---|
| نبود rate limit روی login و register | `src/lib/auth.ts` (authorize)، `src/app/api/register/route.ts` | محدودیت بر اساس IP و ایمیل؛ ذخیره در DB یا حافظه |
| لو رفتن وجود ایمیل در ثبت‌نام | `api/register/route.ts` (پاسخ 409) | پیام عمومی |
| محدودیت حجم آپلود فقط به `content-length` تکیه دارد؛ `request.formData()` بدنه‌ی بدون محدودیت را بافر می‌کند | `src/lib/uploads.ts`، `api/uploads/*` | خواندن stream با سقف بایت |
| EXIF و متادیتا حذف نمی‌شود | `src/lib/storage.ts` | re-encode، مثلاً با `sharp` (نیاز به تأیید dependency) |
| طول `q` نامحدود است و در ILIKE استفاده می‌شود | `src/app/api/services/search/route.ts` | Zod با `max` |
| security headers و CSP وجود ندارد | `next.config.ts` | `headers()` با CSP، `frame-ancestors`، `Referrer-Policy` |
| race در به‌روزرسانی وضعیت یادآور (check-then-update) | `src/lib/actions/reminders.ts` | `updateMany` شرطی روی `status: "pending"` |
| `removeServiceImage` خطای DB را نمی‌گیرد | `src/lib/actions/services.ts` | try/catch مثل بقیه‌ی actionها |
| تصاویر عمومی با `Cache-Control: private` سرو می‌شوند و هر بار پزشک را از DB می‌خوانند | `src/app/media/[key]/route.ts` | `public, max-age` برای تصاویر منتشرشده |
| ردیف‌های `Session` هیچ‌وقت پاک نمی‌شوند | `src/lib/auth.ts` | پاک‌سازی ردیف‌های منقضی |
| بیمار بعد از یک درخواست accepted دیگر نمی‌تواند همان خدمت را درخواست کند | `src/lib/request-eligibility.ts` | وضعیت `completed`، که به Appointment گره خورده است |
| نبود بررسی `DATABASE_URL` در بوت | `src/lib/prisma.ts` | `src/lib/env.ts` با Zod (بند P1) |

کد مرده:
- `deliverDueReminders` هیچ‌جا صدا زده نمی‌شود.
- `unreadNotificationSummary`، `openNotification` و `markNotificationRead` استفاده نمی‌شوند.
- `getSessionMaxAge` استفاده نمی‌شود.
- `src/lib/ui-classes.ts` import نمی‌شود.

Dependencyهای بلااستفاده (حذف فقط با تأیید):
- بدون import در `src/`: `axios`، `class-validator`، `classnames`، `framer-motion`، `@hookform/resolvers` (`react-hook-form` نصب نیست)، `@prisma/extension-accelerate`
- `styled-components` فقط در `sky-toggle.tsx` استفاده شده، ولی به خاطر همین یک مورد registry و گزینه‌ی compiler هم لازم شده‌اند.

## P1: زیرساخت (از master prompt، تطبیق‌یافته)

1. **`src/lib/errors.ts`:**
   - `AppError` و زیرکلاس‌ها
   - `mapPrismaError`، که جایگزین نگاشت پراکنده‌ی P2002/P2003 در actionها می‌شود
2. **`src/lib/action/create-action.ts`:**
   - مراحل: auth، Zod، تبدیل خطا و لاگ
   - خروجی سازگار با `ActionState`
   - مهاجرت تدریجی actionها، فایل به فایل
3. **`src/lib/env.ts`:** اعتبارسنجی env با Zod در زمان بوت.
4. **لاگ با `pino`** (نیاز به تأیید):
   - `requestId`
   - redact برای داده‌ی بالینی و secrets
   - جایگزین `console.error`
5. **مدل `AuditLog`** و `audit.ts`، برای این عملیات:
   - نوشتن نسخه و وضعیت دارو
   - accept/decline درخواست
   - تغییر پروفایل و خدمت
6. **`StorageProvider`:** interface برای storage؛ `storage.ts` فعلی آداپتر local آن می‌شود.
7. **ESLint `no-restricted-imports`:** جلوگیری از import کردن `prisma`، `auth`، `storage` و `physician-site` در client componentها و `components/ui`.
8. **تست:** پوشش actionها و authorization (`access.ts`)، همراه با یک DB تست مصنوعی.

## P2: milestoneهای محصول

1. **Appointment:**
   - موجودیت جدا با مدت و وضعیت
   - constraint ضدهمپوشانی در DB (exclusion روی بازه‌ی زمانی)
   - وضعیت‌های completed و no-show
   - پیش‌نیاز: تصمیم‌های باز وضعیت نوبت
2. **ارسال یادآور:**
   - runner زمان‌بندی‌شده (cron یا route محافظت‌شده)
   - `SmsProvider` با آداپتر sms.ir
   - ثبت تلاش‌های ارسال با retry و idempotency
3. **تنظیمات سایت:**
   - `SiteSetting`: عنوان، توضیح، لوگو، رنگ‌های تم
   - `StaticPage`: درباره، تماس، قوانین، شرایط
   - مدیریت هر دو از پنل `/manage`
4. **پرداخت و اقساط:**
   - مدل‌های `Obligation`، `Payment` (`PENDING/PAID/FAILED`، ریال) و `Installment`
   - `PaymentGateway` با ZarinPal و Jibit، `verify` idempotent و callback route
   - پیش‌نیاز: سیاست پرداخت (زمان سررسید، شرایط قسط)
5. **بعدتر:**
   - ورود OTP موبایل: provider دوم NextAuth در کنار credentials، با شماره‌ی نرمال‌شده و کد هش‌شده
   - RBAC و حساب staff
   - Media Library
   - Arvan S3
   - فونت و تقویم شمسی
   - تست e2e
