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

وضعیت در 2026-11-30:

انجام‌شده:
- `src/lib/errors.ts`:
  - `AppError` و زیرکلاس‌ها
  - `parseInput`
  - `mapPrismaError`
- `src/lib/action/create-action.ts`:
  - همه‌ی ۱۸ action فرم در ۶ فایل به این wrapper منتقل شدند.
  - actionهای اعلان که مستقیم صدا زده می‌شوند و `ActionState` برنمی‌گردانند، بیرون ماندند.
- `src/lib/env.ts`: اعتبارسنجی lazy که Prisma از آن استفاده می‌کند.
- `StorageProvider` در `src/lib/storage.ts`، با آداپتر دیسک محلی.
- قاعده‌ی ESLint برای جلوگیری از import ماژول‌های سرور در `components/site` و `components/ui`.
- تست‌های واحد برای خطاها، wrapper و env.

حذف از برنامه (تصمیم کاربر):
- `pino`
- `AuditLog`

باقی‌مانده:
- تست integration برای actionها و authorization با DB مصنوعی

## بازطراحی و پنل (۱۴۰۵/۰۹/۱۰)

انجام شد:
- **ظاهر:** design system تازه با طاق، رنگ آبی‌سبزِ پاک (presetهای teal/sage/ocean/mint)، فونت Markazi Text برای تیترها، motion با framer-motion، و لندینگ داده‌محور با ۹ بخش قابل مرتب‌سازی.
- **پنل مدیریت:** sidebar و tab bar موبایل، و صفحه‌های محتوای سایت (تیترها، سوابق، FAQ، نظرات) و تنظیمات (تم، تماس، قابلیت‌ها، ترتیب بخش‌ها). ماژول خاموش‌شده در سرور هم بسته می‌شود.
- **داشبورد:** آمار، برنامهٔ امروز، نمودار ۸ هفته و تازه‌ترین درخواست‌ها.
- **تقویم:** نمای هفتگی و دکمه‌های «انجام شد / نیامد».
- **رزرو و درخواست:** ثبت نوبت حضوری یا تلفنی، و وضعیت‌های `completed` و `no_show`. پس از `completed` می‌شود دوباره درخواست داد.
- **بیماران:** فهرست کامل با جستجو، و پرونده با چهار تب (خلاصه، درخواست‌ها، دارو، نمای بیمار).
- **پیام‌رسانی:** گفت‌وگو بین پزشک و بیمار، با polling، اعلان، rate limit و نشان «خوانده شد».
- **حساب بیمار:** تب‌های مشترک، و فیلتر دسته در اعلان‌ها.
- **سایت از نگاه پزشک:** پزشک صفحه‌های عمومی را با نوار «نمای بازدیدکننده» می‌بیند.

باقی‌مانده:
- runner زمان‌بندی‌شده برای ارسال یادآور (`deliverDueReminders`) و پیامک sms.ir
- پرداخت آنلاین (ZarinPal/Jibit)
- Media Library
- تصویرسازی اختصاصی برای هر خدمت و برای بخش روند رزرو (پیشنهاد بازبینی طراحی)
- ارتقای Next.js 16.4.2، که هشدار امنیتی دارد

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
