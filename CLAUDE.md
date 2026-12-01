@AGENTS.md

# store — دستورالعمل پروژه

این فایل منبع اصلی قوانین این مخزن است. «استانداردهای پروژه» در `~/Projects/CLAUDE.md` (master prompt) هم لود می‌شود؛ رابطه‌ی آن با این پروژه در بخش ۱ آمده و هر جا تضاد بود، **این فایل مقدم است**.

## ۰. مشخصات پروژه

- نام: `store` (تغییر نام بسته/مخزن تصمیم باز است)
- معماری: **A تطبیق‌یافته** — Next.js 16 App Router + Server Actions + Prisma 7 + PostgreSQL، بدون لایه‌ی `src/services`
- دامنه: سکوی فارسی و RTL پزشک–بیمار: سایت عمومی پزشک، خدمات پزشکی، درخواست رزرو، رابطه‌ی درمان، نسخه و سابقه‌ی دارو، یادآور پیگیری، اعلان درون‌برنامه‌ای. **فروشگاه نیست.**
- مرجع‌ها: دامنه و تصمیم‌های باز [docs/ai/domain-model.md](docs/ai/domain-model.md) · نقشه‌ی پوشه‌ها [docs/architecture.md](docs/architecture.md) · طراحی [DESIGN.md](DESIGN.md) و brief لندینگ `.impeccable/surfaces/` · محصول [PRODUCT.md](PRODUCT.md) · ارتقا [docs/roadmap.md](docs/roadmap.md)
- منبع حقیقت نسخه‌ها: `package.json` + `pnpm-lock.yaml` (جدول نسخه اینجا نگه داشته نمی‌شود). مدیر بسته فقط `pnpm`.

## ۱. رابطه با master prompt

| وضعیت | موارد |
|---|---|
| **اعمال شده** | `AppError` و زیرکلاس‌ها + `mapPrismaError` در `src/lib/errors.ts`؛ wrapper `createAction` در `src/lib/action/` برای همه‌ی actionهای فرم (خروجی همان `ActionState`)؛ اعتبارسنجی env با Zod در `src/lib/env.ts`؛ `StorageProvider` در `src/lib/storage.ts`؛ قاعده‌ی ESLint برای مرز importها |
| **اعمال می‌شود** (برای کد جدید) | هر سرویس خارجی پشت یک interface؛ پرداخت: مبلغ به **ریال** و عدد صحیح، رکورد `Payment` با `PENDING/PAID/FAILED`، `verify` idempotent، درگاه‌ها **ZarinPal و Jibit**؛ پیامک: **sms.ir**؛ رنگ‌ها فقط از CSS variables؛ چک‌لیست تحویل (بخش ۹) |
| **تطبیق داده می‌شود** | آداپترها **آبجکت/تابع** هستند، نه class و نه DI container. Prisma در page (server)، route handler و action مجاز است؛ در client component و `components/ui` ممنوع. Storage پشت `StorageProvider`: آداپتر فعلی دیسک محلی، Arvan S3 آداپتر بعدی. قیمت خدمات `BIGINT` است (سقف `1000000000000`). |
| **اعمال نمی‌شود** (تصمیم کاربر، 2026-11-30) | لاگ ساختاریافته (`pino`) و جدول `AuditLog`. لاگ فقط همان `console.error` با نام رویداد ثابت. نوشتن بالینی با فیلدهای author و زمان روی خود رکورد ردیابی می‌شود. |
| **فعلاً نه** (هر کدام milestone جدا با تأیید) | RBAC و permission keys (فعلاً پزشک = داشتن `PhysicianProfile`)؛ ورود OTP موبایل (NextAuth credentials حفظ می‌شود)؛ blog-kit و StaticPage/SiteSetting؛ Media Library کامل؛ لایه‌ی `src/services`. |

نصب هر پکیج جدید (SDK درگاه، sms، S3، ...) فقط با توضیح و تأیید کاربر.

## ۲. دامنه‌ی پزشکی

- **خدمت پزشکی** پیشنهاد قابل‌تنظیم پزشک است؛ کالا، موجودی یا آیتم سبد نیست. خدمت از پیش‌تعریف‌شده یا seed ساختگی ممنوع.
- **درخواست خدمت** (`ServiceRequest`) ≠ نوبت قطعی. بیمار یک **window کامل** از `BookingDay/BookingWindow` را رزرو می‌کند؛ پزشک بعد از accept زمان دقیق (`exactVisitAt`) را تعیین می‌کند. موجودیت جدای Appointment هنوز ساخته نشده.
- **نسخه** و **سابقه‌ی دارو** append-only هستند؛ قطع دارو نسخه را پاک نمی‌کند. **یادآور پیگیری** ≠ یادآور نوبت؛ ردیف یادآور یا اعلان ≠ تحویل‌شدن.
- **پرداخت** ≠ وضعیت نوبت. پیام موفقیت کلاینت یا callback تأییدنشده اثبات پرداخت نیست. قیمت عمومی، مبلغ بدهی، تلاش پرداخت، پرداخت تأییدشده و قسط‌بندی رکوردهای جدا هستند.
- نام `Product`، `Cart` یا `Order` برای موجودیت پزشکی ممنوع. نام‌گذاری فایل/جدول/فیلد موجود را بدون درخواست تغییر نده.
- تنظیمات سایت عمومی ساختاریافته و اعتبارسنجی‌شده است (ناوبری، بخش‌ها، کارت خدمت، تماس). HTML یا اسکریپت دلخواه پذیرفته نمی‌شود. یک اپلیکیشن برای همه.
- تصمیم‌های باز جدول آخر `domain-model.md` را حدس نزن؛ قبل از پیاده‌سازی بپرس.
- عامل نسخه نمی‌نویسد، دوز انتخاب نمی‌کند و توصیه‌ی بالینی نمی‌دهد. ادعای انطباق با مقررات ایران نکن.

## ۳. احراز هویت و دسترسی

- NextAuth v4 credentials در `src/lib/auth.ts` (JWT + ردیف `Session` در DB). جایگزینی یا ارتقا به Auth.js v5 بدون تأیید ممنوع.
- `User` ستون نقش ندارد. ورود فقط هویت را ثابت می‌کند. پزشک = ردیف `PhysicianProfile` (singleton = 1، فقط با insert مستقیم در DB؛ `src/lib/prisma.ts` ساختنش را بلاک می‌کند). ثبت‌نام = `User` + `PatientProfile`.
- Tenant این نسخه همان پزشک singleton است. جدول clinic یا practice اضافه نکن.
- authorization روی سرور برای هر query و mutation: `currentPhysician` / `currentPatient` / `requirePhysicianPatient` از `src/lib/access.ts`، سپس scope کوئری با همان id. شناسه‌ی ارسالی مرورگر (`patientId`, `doctorId`, ...) هرگز مجوز نیست. پنهان‌کردن در UI کنترل دسترسی نیست.
- middleware/proxy مرکزی نداریم؛ هر page و action خودش guard می‌کند.

## ۴. معماری و importها

- `src/app/` routeها · `src/components/ui/` primitiveها (بدون action، Prisma، next-auth) · `src/components/site/` UI سایت پزشک (action و Zod مجاز، Prisma ممنوع) · `layout/`، `auth/`، `providers/`
- `src/lib/actions/` server actionها (نوع نتیجه `ActionState` در `state.ts`). هر action فرم با `createAction({ name, failure, prismaMessages?, handler })` ساخته می‌شود. handler برای خطای مورد انتظار `AppError` می‌اندازد (`assertPhysician`/`assertUser`/`assertPhysicianPatient` از `access.ts`، `parseInput` از `errors.ts`، `ConflictError`, ...) و `redirect()` داخل آن مجاز است. try/catch و `console.error` دستی در action ننویس. · `src/lib/validators/` Zod (بدون Prisma/React) · `access.ts`، `auth.ts`، `prisma.ts`، `physician-site.ts` (`findPublicPhysician`)، `money.ts` (`displayPrices`)، `storage.ts`/`uploads.ts`
- client component هرگز `prisma.ts`، `auth.ts`، `access.ts`، `storage.ts`، `env.ts` یا `physician-site.ts` را import نمی‌کند (ESLint برای `components/site` و `components/ui` اجباری‌اش کرده؛ `components/ui` اجازه‌ی import action هم ندارد).
- env فقط از `serverEnv()` در `src/lib/env.ts` خوانده شود؛ متغیر جدید = افزودن به schema آن و `.env.example`.
- با `cacheComponents` فعال، خواندن cookies/headers/DB در سرور `connection()` از `next/server` را صدا می‌زند؛ بخش داینامیک داخل `<Suspense>`.
- قیمت به‌صورت `number` و فقط از طریق `displayPrices` وارد client component می‌شود.
- فایل‌ها kebab-case؛ barrel `index.ts` برای هر پوشه نساز؛ پوشه‌ی `features/` نساز.
- کامپوننت یک workflow دارد؛ کامپوننتی که فقط یک‌جا استفاده می‌شود کنار page می‌ماند و در استفاده‌ی دوم به `components/` منتقل می‌شود (کپی ممنوع).
- قواعد بیزینسی (درخواست، قیمت، مالکیت) در action + Zod؛ اعتبارسنجی کلاینت فقط بازخورد است.
- قبل از bugfix: فراخواننده، ورودی و نتیجه‌ی قابل‌مشاهده را نام ببر و آن را حفظ کن مگر خودش باگ باشد.

## ۵. امنیت و داده‌ی حساس

- همه‌ی ورودی‌های نامطمئن با Zod 4 روی سرور. خطای غیرمنتظره: پیام عمومی فارسی به کاربر + نام رویداد ثابت در لاگ؛ بدنه‌ی درخواست، SQL یا stack به کلاینت نمی‌رود.
- یادداشت بالینی، نسخه، سابقه‌ی دارو و شناسه‌ی بیمار در لاگ، analytics، fixture، اسکرین‌شات یا prompt نمی‌آیند. فقط داده‌ی مصنوعی. نوشتن بالینی author و زمان دارد.
- آپلود: فقط کاربر مجاز؛ نوع از روی بایت‌ها، سقف حجم، کلید غیرقابل‌حدس؛ فایل عمومی خدمت و پیوست بالینی دو دامنه‌ی دسترسی جدا (پیوست بالینی فعلاً ساخته نمی‌شود)؛ DB و فایل همگام بمانند.
- secrets فقط در `.env`؛ مقدار آن‌ها را چاپ یا گزارش نکن. `.env.example` به‌روز بماند.

## ۶. Prisma و migration

- Prisma 7: generator `prisma-client`، خروجی `src/app/generated/prisma`، singleton `PrismaPg` در `src/lib/prisma.ts`، کانفیگ **`prisma7.config.ts`** (به همه‌ی دستورهای CLI `--config prisma7.config.ts` بده).
- تغییر schema = migration جدید. SQL اعمال‌شده را ویرایش نکن (`20261022180000_nextauth_credentials` عمداً `SELECT 1` است). این‌ها را برای ساکت‌کردن diff حذف نکن: `service_requests_one_pending`، `medical_services_price_bounds`، `physician_profiles_singleton_is_one`.
- `migrate dev/reset`، `db push` یا هر دستور مخرب DB فقط با درخواست صریح کاربر.
- الگوهای قدیمی ممنوع: Prisma 5/6 init، Auth.js v5، Zod 3، Tailwind 3 JS config. Runtime پیش‌فرض Node؛ `runtime = 'edge'` بدون دلیل نه.

## ۷. UI، فارسی و RTL

- `lang="fa-IR"` و `dir="rtl"`؛ RTL از ابتدا با CSS منطقی (`ms-/me-/ps-/pe-`، `inset-inline`، `text-start`). `row-reverse` برای جهت ممنوع. متن لاتین/عدد/تلفن/ایمیل در span با `dir="ltr"`.
- همه‌ی متن‌های کاربر به فارسی طبیعی. فونت: Vazirmatn Variable (فارسی) + Inter Variable (فقط لاتین با `lang="en"`) از Fontsource.
- دنیای بصری (به خواست کاربر، ۱۴۰۵/۰۹/۱۰): پاک و آبی‌سبز، نه قهوه‌ای یا قرمز. طاق (کلاس `arch`)، نوار فیروزه‌ای (`bg-clay` — نام توکن تاریخی است، رنگش teal است)، جوهر دریایی (`bg-ink`)، رنگ دوم بنفش‌آبی iris (توکن تاریخی `tile`، با `tile-deep`/`tile-soft`؛ به خواست کاربر ۱۴۰۵/۰۹/۱۰ برای زنده‌تر شدن و خروج از تک‌رنگی)، تم روشن با نوار گرادیان teal→iris (`bg-brand-gradient`)، زمینهٔ aurora (`bg-aurora`، `bg-aurora-soft`) و شبکهٔ نقطه‌ای (`bg-dots` + `mask-fade`)، دکمهٔ `variant="gradient"` برای CTA اصلی، presetها `teal/sage/ocean/mint` (هر کدام جفت رنگ دوم خودش)، فونت display Markazi Text (`font-display`، `text-display/title/subtitle`). رنگ فقط از توکن‌های `src/app/globals.css`؛ preset تم با `data-theme` روی `<html>`. منبع رنگ دوم نساز. عرض محتوا `80rem` مشترک. asset و متن پیش‌فرض تخصص فقط در `src/branding/`.
- حرکت با `framer-motion` از `src/components/motion/` (`Reveal`، `Stagger`، `ArchReveal`، `ScrollLine`، `Marquee`)؛ محتوا هرگز کاملاً پنهان شروع نمی‌شود و `prefers-reduced-motion` رعایت می‌شود.
- پایه shadcn (`components.json`: `radix-lyra`، `mist`، Lucide، `rtl: true`) در `src/components/ui`. Radix Themes و styled-components حذف شده‌اند؛ دوباره اضافه نکن. قبل از ساخت primitive جدید، موجودها را ببین.
- کیفیت: HTML معنایی، کیبورد و focus قابل‌مشاهده، label، حالت‌های loading/empty/error/success/تأیید حذف، واکنش‌گرا در موبایل/تبلت/دسکتاپ، کنتراست ≥ ۴٫۵:۱، `prefers-reduced-motion`.
- بدون UI «هوش مصنوعی‌وار»: گرادیان/glow/glass بی‌دلیل، کارت تودرتو، ایموجی به‌جای آیکون، آمار/بیمار/نظر/خدمت ساختگی. حرکت یک زبان واحد دارد (ورود از پایین، باز شدن طاق، خط پیمایش)، نه افکت پراکنده روی هر عنصر.
- کارت خدمت یک `Button` واقعی به `/services/[id]` با «درخواست رزرو» دارد؛ مدت، تعداد بیمار یا قیمت ساختگی نشان نده. متن «فروشگاه» برنگردد.
- واحد پول نمایشی از `currencyLabel` هر خدمت؛ تقویم یا کتابخانه‌ی i18n بدون تأیید اضافه نشود.

## ۸. محیط محلی

- دو حالت: **Native** (`pnpm dev`) و **Docker** (`compose.yml`). همزمان اجرا نکن (هر دو پورت 3000). Native می‌تواند فقط Postgres Compose را روی `localhost:5433` استفاده کند.
- سرویس `app` در Compose با `user: "${UID:-1000}:${GID:-1000}"`؛ `.next`، `node_modules` و `storage` volume نام‌دار هستند و `volume-init` فقط آن‌ها را chown می‌کند. bind mount را از کانتینر chown نکن.
- حذف volume (`pgdata`، `uploads`)، `docker compose down -v` یا پاک‌کردن DB فقط با اجازه‌ی صریح. deploy ابری جزو کار روزمره نیست.
- اجرای موفق native ≠ تأیید Docker و برعکس.

## ۹. روند کار و چک‌لیست تحویل

- قبل از ویرایش: `git status`، فایل‌های درگیر به‌همراه importها و فراخواننده‌ها را کامل بخوان؛ کد عامل قبلی را درست فرض نکن. برای کار دامنه `domain-model.md` را بخوان.
- کوچک‌ترین تغییر لازم؛ refactor جانبی و گسترش به بازنویسی معماری بدون تأیید ممنوع.
- روی branch فعلی کار کن. commit، push یا deploy فقط با درخواست صریح (تأیید plan ≠ تأیید commit). `git config` را تغییر نده.
- بعد از تغییر کد اجرا و گزارش کن: `pnpm lint`، `pnpm test`، `pnpm exec tsc --noEmit`. خطا را suppress نکن. تست‌های قواعد خالص فقط در `tests/` (و اضافه‌کردن فایل جدید به اسکریپت `test` در `package.json`).
- تغییر UI را در مرورگر (Browser pane یا Playwright) در سه عرض بررسی کن؛ در غیر این صورت بگو چه چیزی بررسی نشد. بین «پیاده‌سازی شد» و «تأیید شد» فرق بگذار.

چک‌لیست:
- [ ] authorization سمت سرور و scope با id خود کاربر
- [ ] ورودی با Zod روی سرور
- [ ] نوشتن بالینی/مالی author و زمان دارد
- [ ] migration جدید، بدون حذف constraintهای SQL
- [ ] متن، رنگ و لوگوی قابل‌تنظیم هاردکد نشده؛ RTL و فارسی طبیعی
- [ ] کامپوننت اختصاصی کنار page و مشترک در `components/`
- [ ] lint، tsc و test پاس؛ موارد بررسی‌نشده گزارش شده

## ۱۰. skillها، subagentها و ابزارها

Skillهای پروژه (`.claude/skills/`، محلی):

| skill | زمان استفاده |
|---|---|
| `implement-feature` | افزودن یا تغییر رفتار برنامه |
| `admin-crud` | تنظیمات خدمات و سایت عمومی (نه سابقه‌ی بالینی) |
| `secure-uploads` | آپلود، جایگزینی و حذف فایل |
| `appointment-lifecycle` | زمان‌بندی، window، وضعیت نوبت، یادآور نوبت |
| `clinical-records` | یادداشت، نسخه، سابقه‌ی دارو، یادآور پیگیری |
| `payments-and-installments` | قیمت، بدهی، پرداخت، قسط |
| `review-changes` | بعد از تغییر یا درخواست بازبینی |
| `docker-verify` | تأیید اجرای Compose |
| `prisma-cli`، `prisma-client-api`، `prisma-driver-adapter-implementation`، `prisma-database-setup` | کار با Prisma 7 |

طراحی UI: پلاگین `impeccable` (تنظیمات در `.impeccable/config.json`). مستندات کتابخانه‌ها: context7 MCP، به‌ویژه برای Next 16 که با دانسته‌های قبلی فرق دارد (`node_modules/next/dist/docs/`).

Subagentهای فقط‌خواندنی (`.claude/agents/`): `architecture-reviewer`، `security-auditor`، `medical-domain-reviewer`، `scheduling-payments-reviewer`، `ui-rtl-reviewer`، `implementation-verifier`. برای تغییرهای چندلایه، حساس امنیتی یا دامنه‌ای استفاده شوند، نه برای اصلاح متن یا استایل جزئی. ویرایش فقط توسط agent اصلی.

MCPهای پروژه (`.mcp.json`): `shadcn` (رجیستری کامپوننت) و `prisma` (CLI/migrate status).
