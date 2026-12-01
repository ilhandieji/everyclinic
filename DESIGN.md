---
name: سایت پزشک (store)
description: قالب فارسی و RTL سایت تک‌پزشک، ساخته‌شده مثل حیاط آفتابی و تمیز یک مطب با طاق، نوارهای فیروزه‌ای سبزآبی، جوهر دریایی و آبی آسمانی.
colors:
  clean-ground: "#f4f9f8"
  sea-ink-text: "#0f2629"
  card-white: "#ffffff"
  muted-mist: "#e7f1f0"
  muted-text: "#47605f"
  hairline-border: "#cfe2df"
  input-stroke: "#6d8a88"
  field-background: "#ffffff"
  band-mist: "#e9f4f2"
  primary: "#0d7a72"
  primary-foreground: "#f2fbfa"
  clay: "#0f6b66"
  clay-deep: "#0a4744"
  clay-foreground: "#eefaf8"
  clay-muted: "#a6dcd4"
  secondary: "#ddefec"
  secondary-foreground: "#0a4744"
  ink: "#0b2427"
  ink-foreground: "#eef7f6"
  ink-muted: "#a9c4c1"
  tile: "#5b4fd0"
  tile-deep: "#3e33a3"
  tile-soft: "#ece9fb"
  tile-foreground: "#ffffff"
  signal-open: "#a7f0cf"
  destructive: "#b42318"
  status-pending: "#fbe9c2"
  status-pending-foreground: "#5b3a05"
  status-reserved: "#d8ecf7"
  status-reserved-foreground: "#123f5c"
  status-accepted: "#d3f0e2"
  status-accepted-foreground: "#155238"
  status-closed: "#e6eeed"
  status-closed-foreground: "#4a5e5c"
typography:
  display:
    fontFamily: "Markazi Text Variable, Vazirmatn Variable, serif"
    fontSize: "clamp(2.6rem, 1.6rem + 4.6vw, 5.4rem)"
    fontWeight: 600
    lineHeight: 1.22
    letterSpacing: "-0.01em"
  headline:
    fontFamily: "Markazi Text Variable, Vazirmatn Variable, serif"
    fontSize: "clamp(2rem, 1.4rem + 2.4vw, 3.4rem)"
    fontWeight: 600
    lineHeight: 1.3
  page-title:
    fontFamily: "Markazi Text Variable, Vazirmatn Variable, serif"
    fontSize: "clamp(1.9rem, 1.5rem + 1.4vw, 2.6rem)"
    fontWeight: 600
    lineHeight: 1.25
  title:
    fontFamily: "Markazi Text Variable, Vazirmatn Variable, serif"
    fontSize: "clamp(1.45rem, 1.2rem + 0.9vw, 1.9rem)"
    fontWeight: 600
    lineHeight: 1.4
  stat:
    fontFamily: "Markazi Text Variable, Vazirmatn Variable, serif"
    fontSize: "3rem"
    fontWeight: 600
    lineHeight: 1
  body:
    fontFamily: "Vazirmatn Variable, Vazirmatn, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.8
    fontFeature: "\"ss01\""
  label:
    fontFamily: "Vazirmatn Variable, Vazirmatn, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1.7
  latin:
    fontFamily: "Inter Variable, Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
rounded:
  sm: "0.54rem"
  md: "0.72rem"
  lg: "0.9rem"
  xl: "1.26rem"
  2xl: "1.62rem"
  3xl: "1.98rem"
  arch-soft: "12rem"
  full: "9999px"
spacing:
  gutter-mobile: "16px"
  gutter-desktop: "32px"
  card-padding: "24px"
  grid-gap: "20px"
  section-y: "96px"
  section-y-lg: "128px"
  shell-max: "80rem"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.full}"
    padding: "0 16px"
    height: "40px"
  button-primary-lg:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.full}"
    padding: "0 24px"
    height: "48px"
  button-clay:
    backgroundColor: "{colors.clay-foreground}"
    textColor: "{colors.clay-deep}"
    rounded: "{rounded.full}"
    padding: "0 24px"
    height: "48px"
  button-clay-outline:
    textColor: "{colors.clay-foreground}"
    rounded: "{rounded.full}"
    padding: "0 24px"
    height: "48px"
  button-outline:
    backgroundColor: "{colors.card-white}"
    textColor: "{colors.sea-ink-text}"
    rounded: "{rounded.full}"
    padding: "0 16px"
    height: "40px"
  button-secondary:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.secondary-foreground}"
    rounded: "{rounded.full}"
    padding: "0 16px"
    height: "40px"
  input:
    backgroundColor: "{colors.field-background}"
    textColor: "{colors.sea-ink-text}"
    rounded: "{rounded.xl}"
    padding: "4px 14px"
    height: "44px"
  service-card:
    backgroundColor: "{colors.card-white}"
    textColor: "{colors.sea-ink-text}"
    rounded: "{rounded.arch-soft}"
    padding: "24px"
  panel:
    backgroundColor: "{colors.card-white}"
    textColor: "{colors.sea-ink-text}"
    rounded: "{rounded.3xl}"
    padding: "24px"
  stat-tile-alert:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.sea-ink-text}"
    rounded: "{rounded.3xl}"
    padding: "20px"
  nav-link-active:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.sea-ink-text}"
    rounded: "{rounded.full}"
    padding: "0 14px"
    height: "40px"
  account-tab-active:
    backgroundColor: "{colors.clean-ground}"
    textColor: "{colors.sea-ink-text}"
    rounded: "{rounded.full}"
    padding: "8px 16px"
  message-bubble-mine:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.3xl}"
    padding: "10px 16px"
  today-badge:
    backgroundColor: "{colors.clay-deep}"
    textColor: "{colors.clay-foreground}"
    rounded: "{rounded.full}"
    padding: "8px 16px"
---

# Design System: سایت پزشک (store)

## Overview

**Creative North Star: "حیاط آفتابی مطب"**

سایت مثل حیاط آفتابی و تمیز یک مطب ساخته شده است: زمین تقریباً سفید و خنک، نوارهای فیروزه‌ای سبزآبی (رنگی بین آبی و سبز که پاکی و تمیزی را می‌رساند) که کل یک بخش را در خود می‌گیرند، جوهر دریایی تیره برای عمق، و آبی آسمانی به‌عنوان تنها نت دوم. قاب‌ها و کارت‌ها طاق‌دار هستند (نیم‌دایره روی پایهٔ صاف)، تیترها با Markazi Text بزرگ و ادیتوریال نوشته می‌شوند و متن با Vazirmatn با سطربندی باز (۱٫۸) خوانده می‌شود.

صفحه از نوارهای تمام‌عرض پشت‌سرهم ساخته می‌شود، نه از کارت‌های شناور روی یک زمینهٔ یکدست: نوار فیروزه‌ای (hero، نظرها، سربرگ صفحات عمومی)، نوار فیروزه‌ای تیره (خط حقایق)، نوار مه‌آلود (خدمات، پرسش‌ها)، زمین روشن (دربارهٔ پزشک، ساعات، تماس) و نوار جوهری (مسیر درخواست، پانویس). خانوادهٔ فیروزه‌ای با preset قابل‌تعویض است (teal، sage، ocean، mint)؛ ساختار جهان ثابت می‌ماند. پنل مدیریت و حساب بیمار همان زمین، کارت سفید و تیتر Markazi را با چگالی بیشتر به کار می‌برند.

حرکت یک زبان واحد دارد: بالا آمدن نرم از حالت نیمه‌پیدا، باز شدن طاق با clip-path، خطی که با اسکرول کشیده می‌شود و یک marquee آرام CSS. هیچ محتوایی کاملاً پنهان شروع نمی‌شود و با `prefers-reduced-motion` همه چیز در حالت نهایی دیده می‌شود. جهان، لندینگ استوک پزشکی (عکس پزشک یک طرف، تیتر طرف دیگر، سه کارت ویژگی) و هیرو SaaS را رد می‌کند؛ و پالت قهوه‌ای/سفالی را کاربر برای سایت پزشک رد کرده است.

**Key Characteristics:**
- نوارهای رنگی تمام‌عرض به‌جای کارت‌های شناور؛ هر بخش زمینهٔ خودش را دارد.
- طاق (نیم‌دایرهٔ کامل یا نرم) تنها سیلوئت امضایی قاب‌ها و کارت‌ها.
- Markazi Text برای همهٔ تیترها و اعداد آماری؛ Vazirmatn برای همهٔ متن و کنترل‌ها؛ Inter فقط برای متن لاتین.
- خانوادهٔ فیروزه‌ای قابل‌تعویض (teal، sage، ocean، mint) و آبی آسمانی همیشه نت دوم آن.
- ستارهٔ هشت‌پر کاشی تنها ornament تکرارشونده (جداکننده، الگوی زمینه، نقطهٔ تأکید).
- عمق با سایه‌های نرم دریایی، نه با border سنگین یا glass.

## Colors

پالتی خنک و پاکیزه: زمین تقریباً سفید، فیروزه‌ای سبزآبی برای سطح و اقدام، جوهر دریایی برای عمق، و یک آبی آسمانی کوچک. همهٔ رنگ‌ها فقط از متغیرهای `src/app/globals.css` می‌آیند؛ preset با `data-theme` روی `<html>` و حالت تیره با `html.dark` اعمال می‌شود. نام توکن‌های `clay*` و `tile` تاریخی است و دیگر به سفال یا کاشی فیروزه‌ای اشاره نمی‌کند؛ نقش‌شان ثابت مانده است.

### Primary
- **فیروزه‌ای حیاط** (`primary`): دکمهٔ اصلی، حلقهٔ focus، caret و accent-color، خط پیشروندهٔ مسیر درخواست، شمارهٔ قدم‌ها، ساعت‌های دستور کار داشبورد، حباب پیام خود کاربر و آیکون service-tile. رنگ اقدام است، نه زمینه.
- **نوار فیروزه‌ای** (`clay`): زمینهٔ نوارهای رنگی (hero، نظرها، `PageBand`). سطح بزرگ و متعهد، همیشه با `clay-foreground` روی آن.
- **فیروزه‌ای عمیق** (`clay-deep`): نوار حقایق زیر hero، نشان «امروز پذیرش داریم» (با شفافیت ۵۵٪ و blur)، متن دکمهٔ `clay`.
- **متن روی نوار** (`clay-foreground`) و **فیروزه‌ای کم‌رنگ** (`clay-muted`): متن و جزئیات روی نوار؛ `clay-muted` برای ستاره‌ها و جداکننده‌های روی نوار.

### Secondary
- **بنفش‌آبی iris** (`tile`، `tile-deep`، `tile-soft`): رنگ دوم (۱۴۰۵/۰۹/۱۰). انتهای گرادیان نوارها، هالهٔ aurora، شمارهٔ قدم‌ها، سایهٔ `shadow-glow`، آخرین کلمهٔ تیتر hero (`text-gradient`) و ته‌رنگ کارت خدمت. جفت هر preset: teal→iris، sage→periwinkle، ocean→orchid، mint→indigo.
- **سبز باز بودن** (`signal-open`): فقط نقطهٔ وضعیت «امروز پذیرش داریم» روی نوار.
- **مه فیروزه‌ای** (`secondary`): پس‌زمینهٔ لینک فعال ناوبری، دکمهٔ ثانویه، کپسول «مشاهده و رزرو» کارت خدمت در حالت عادی، کاشی آمار هشداری داشبورد، آواتار حرفی گفتگو.

### Neutral
- **زمین روشن** (`clean-ground`): پس‌زمینهٔ بدنه و تب فعال حساب بیمار.
- **نوار مه‌آلود** (`band-mist`): زمینهٔ بخش‌های خدمات و پرسش‌ها، بدنهٔ رشتهٔ پیام و ردیف‌های ویرایش در پنل؛ یک پله تیره‌تر از زمین.
- **سفید** (`card-white`): کارت، پنل، popover، دکمهٔ outline، حباب پیام طرف مقابل.
- **مه کدر** (`muted-mist`) و **متن خاکستری‌سبز** (`muted-text`): سطوح خنثی (ریل تب‌های حساب) و متن ثانویه (کنتراست ≥ ۴٫۵:۱ روی زمین).
- **خط مو** (`hairline-border`): همهٔ borderها؛ **خط فیلد** (`input-stroke`) فقط برای stroke فیلدها؛ **زمینهٔ فیلد** (`field-background`) برای همهٔ input/textarea/select تا روی نوار رنگی هم سطح فیلد صاف بماند.
- **جوهر دریایی** (`ink`)، **متن روی جوهر** (`ink-foreground`)، **جوهر کدر** (`ink-muted`): نوار مسیر درخواست و پانویس.
- **جوهر متن** (`sea-ink-text`): رنگ متن اصلی.

### Status
چهار جفت پس‌زمینه/متن برای وضعیت درخواست: در انتظار (کهربایی)، رزروشده (آبی آسمانی کم‌رنگ)، پذیرفته (سبز نعنایی)، بسته (خاکستری‌سبز). هر کدام در حالت تیره جفت جداگانه دارد.

### Named Rules
**The One Teal Family Rule.** هر preset فقط خانوادهٔ فیروزه‌ای (`primary`، `clay*`، `secondary`، `accent`، `ring`) و `tile` را عوض می‌کند. زمین، جوهر، خنثی‌ها و رنگ‌های وضعیت بین presetها ثابت‌اند. preset جدید یعنی یک بلوک `[data-theme]` و یک بلوک `html.dark[data-theme]` با همین کلیدها، نه منبع رنگ دوم. رنگ اصلی هر preset بین آبی و سبز می‌ماند و رنگ دومش در طیف بنفش‌آبی؛ قرمز و قهوه‌ای ممنوع.

**The Committed Band Rule.** رنگ نوار به‌صورت سطح تمام‌عرض استفاده می‌شود، نه به‌صورت لکه‌های کوچک پراکنده روی زمینهٔ روشن. روی نوار فقط `clay-foreground` و مشتقات شفافش (۸۵٪، ۷۵٪) می‌نشیند.

**The Two-Voice Rule.** teal لنگر است و iris صدای دوم؛ هیچ‌کدام به‌صورت تخت روی کل صفحه پهن نمی‌شود. نوارها گرادیان teal→iris، بخش‌های روشن aurora یا شبکهٔ نقطه‌ای، و سایت در تم روشن می‌ماند (بخش تیرهٔ تمام‌عرض فقط فوتر).

## Typography

**Display Font:** Markazi Text Variable (با fallback Vazirmatn Variable، serif)
**Body Font:** Vazirmatn Variable (با fallback ui-sans-serif, system-ui)
**Label/Mono Font:** Inter Variable فقط برای متن لاتین (`:lang(en)`)؛ ارقام جدولی با کلاس `tabular`

**Character:** Markazi Text حس کتیبه و کتاب چاپ سنگی دارد و با وزن ۶۰۰ در اندازهٔ بزرگ صدای ادیتوریال سایت است؛ Vazirmatn آرام و خوانا کار متن و کنترل را می‌کند.

### Hierarchy
- **Display** (600، `clamp(2.6rem, 1.6rem + 4.6vw, 5.4rem)`، 1.22، ‎-0.01em): فقط تیتر hero، حداکثر حدود ۱۴ نویسه در سطر.
- **Headline** (600، `clamp(2rem, 1.4rem + 2.4vw, 3.4rem)`، 1.3): تیتر بخش‌های لندینگ (`SectionHeading`) و `PageBand` صفحات عمومی.
- **Page title** (600، `clamp(1.9rem, 1.5rem + 1.4vw, 2.6rem)`، leading-tight): تیتر صفحات اپ و پنل (`PageHeader`)؛ سلام داشبورد کمی بزرگ‌تر تا 2.8rem.
- **Title** (600، `clamp(1.45rem, 1.2rem + 0.9vw, 1.9rem)`، 1.4): تیتر قدم‌ها، زیربخش‌ها و پنل‌های داشبورد؛ تیتر کارت خدمت همین چهره با 1.5rem و نام طرف گفتگو با 1.25rem.
- **Stat** (600، 3rem، 1، ارقام جدولی فارسی): عدد کاشی‌های آمار داشبورد.
- **Body** (400، 1rem، 1.8، `ss01`): متن جاری؛ lede بخش‌ها 1.125rem، عرض متن حدود ۴۶ تا ۶۵ch.
- **Label** (500، 0.875rem، 1.7): دکمه‌ها، breadcrumb، نشان‌ها، تب‌ها.

### Named Rules
**The Display Face Carries Headings Rule.** هر تیتر (h1 تا h3، نام پزشک، شماره تلفن پانویس، خط حقایق، عدد آمار) با Markazi Text است. Vazirmatn هرگز در نقش تیتر بزرگ نمی‌نشیند.

**The Tall Persian Line Rule.** Markazi برای صعودهای فارسی سطر بلندتر می‌خواهد: Display زیر 1.2 و تیترهای h1–h4 زیر 1.25 نمی‌روند؛ متن جاری 1.8. تنها استثنا عدد تک‌سطری آمار است.

**The No Eyebrow Rule.** بالای تیتر بخش برچسب کوچک (eyebrow/kicker) نمی‌آید؛ `SectionHeading` فقط تیتر و lede دارد. حروف بزرگ و letter-spacing باز در این جهان وجود ندارد.

## Layout

یک پوستهٔ محتوای مشترک: حداکثر `80rem`، وسط‌چین، گاتر 16px در موبایل و 32px از `md` به بالا. ناوبری همان عرض را دارد. فرم‌های پنل `max-w-3xl`، پنل‌های کوتاه `max-w-2xl` و متن راهنما `max-w-prose`.

بخش‌های لندینگ نوارهای تمام‌عرض با فاصلهٔ عمودی 96px و در `lg` بین 112 تا 128px هستند؛ محتوای داخل هر نوار در پوسته می‌نشیند. ترتیب بخش‌ها از تنظیمات پزشک می‌آید (hero، حقایق، دربارهٔ پزشک، خدمات، مسیر درخواست، ساعات، نظرها، پرسش‌ها، تماس) و هر بخش زمینهٔ خودش را دارد تا ریتم فیروزه‌ای / مه / زمین روشن / جوهر حفظ شود.

hero روی ۱۲ ستون: ستون شروع (راست) ۷ ستون برای تیتر و دکمه‌ها، ستون پایان ۵ ستون برای قاب طاق با نسبت 4:5 که به لبهٔ پایین نوار می‌چسبد. گرید خدمات یک، دو (`sm`) و سه (`xl`) ستون با فاصلهٔ 20px. مسیر درخواست در موبایل یک ستون با خط عمودی در کنار، و از `md` دوستونه و یک‌درمیان حول خط مرکزی.

داشبورد پنل: ردیف کاشی‌های آمار دو ستون در موبایل و چهار ستون از `lg` (فاصلهٔ 16px)، سپس دو پنل با نسبت 1.4 به 1 از `xl`. صفحات پنل در همان پوسته با فاصلهٔ عمودی 40px.

همه چیز RTL و با CSS منطقی (`ms/me/ps/pe`، `start/end`، `inset-inline`) چیده می‌شود؛ متن لاتین، عدد، تلفن و ایمیل در `dir="ltr"`. `overflow-x: clip` روی `html` و `body`.

## Elevation & Depth

عمق ترکیبی است: زمینه‌ها با نوارهای تنالیته جدا می‌شوند و اجزای مستقل (کارت، قاب طاق، popover، نشان نام پزشک، حباب پیام، تب فعال) سایهٔ نرم دارند. سایه‌ها رنگ جوهر دریایی (`rgb(10 50 55)`) دارند، نه سیاه خالص؛ در حالت تیره به سیاه با شفافیت بیشتر می‌روند. دو لکهٔ blur بزرگ `clay-deep` در hero نور حیاط را می‌سازند و تنها گرادیان مجاز هستند. پنل‌های داشبورد در آرامش بدون سایه و فقط با خط مو هستند.

### Shadow Vocabulary
- **Soft** (`box-shadow: 0 1px 2px rgb(10 50 55 / 0.06), 0 12px 32px -14px rgb(10 50 55 / 0.24)`): حالت آرام کارت خدمت، قاب تماس، hover دکمهٔ اصلی و کاشی آمار، thumb سوییچ، حباب پیام، تب فعال حساب.
- **Lift** (`box-shadow: 0 2px 4px rgb(10 50 55 / 0.08), 0 28px 56px -24px rgb(10 50 55 / 0.36)`): hover کارت خدمت، قاب طاق hero و دربارهٔ پزشک، popoverها، کارت نام پزشک، hover دکمهٔ `clay`.

### Named Rules
**The Sea-Ink Shadow Rule.** فقط همین دو سایه، با رنگ جوهر دریایی. سایهٔ سیاه خالص، سایهٔ offset سخت و glow رنگی در این جهان نیست.

**The Lift On Approach Rule.** کارت‌ها در hover از soft به lift می‌روند و 6px بالا می‌آیند (500ms، `ease-out-expo`)؛ کاشی‌های آمار 4px با soft. بالا آمدن پاسخ به نزدیک شدن است، نه حالت پیش‌فرض.

## Shapes

شکل امضایی طاق است:
- **طاق کامل** (`arch`): گوشه‌های بالایی 999px (نیم‌دایره) روی پایهٔ صاف با گوشهٔ پایین 0.9rem. برای قاب‌های تصویر hero و دربارهٔ پزشک، طاق تزئینی `PageBand` و نمونهٔ رنگ preset.
- **طاق نرم** (`arch-soft`): گوشه‌های بالایی 12rem و پایین 1.26rem؛ برای کارت خدمت و قاب نقشهٔ تماس.

بقیهٔ اجزا: دکمه‌ها، لینک‌های ناوبری، تب‌های حساب، نشان‌ها و کپسول‌ها کاملاً گرد (کپسول)؛ فیلدها 1.26rem؛ popoverها 1.62rem؛ پنل‌ها، کاشی‌های آمار و حباب‌های پیام حدود 2rem (حباب در گوشهٔ سمت فرستنده 0.72rem)؛ service-tile آیکونی 1.26rem. پایهٔ شعاع `--radius: 0.9rem` است و همهٔ پله‌ها ضریبی از آن.

borderها خط موی یک‌پیکسلی‌اند؛ حالت خالی و جداکنندهٔ ردیف‌های دستور کار خط‌چین. قاب‌های طاق روی نوار رنگی border شش‌پیکسلی `clay-foreground` با شفافیت ۱۲ تا ۱۵٪ و بدون ضلع پایین دارند، مثل لبهٔ طاق.

ornament: ستارهٔ هشت‌پر کاشی (`TileStar`) به‌صورت پرشده یا خطی، ردیف سه‌ستاره‌ای با دو خط مو (`TileDivider`)، و الگوی ستاره‌ای زمینه (`TilePattern`) با شفافیت ۴ تا ۶٪ روی نوارهای رنگی و جوهری.

### Named Rules
**The Arch Is The Frame Rule.** هر قابی که تصویر یا شخص را نگه می‌دارد طاق است، نه مستطیل گرد یا دایره.

## Components

### Buttons
لمسی و مطمئن، همه کپسولی.
- **Shape:** کاملاً گرد (9999px)؛ ارتفاع 40px پیش‌فرض، 36px کوچک، 48px بزرگ.
- **Primary:** پس‌زمینهٔ `primary` با متن `primary-foreground`، سایهٔ ریز؛ در hover رنگ ۱۴٪ به سمت سیاه و سایهٔ soft.
- **Clay (روی نوار رنگی):** پس‌زمینهٔ `clay-foreground` با متن `clay-deep`؛ hover سفید با سایهٔ lift. دکمهٔ اصلی hero («رزرو نوبت»).
- **Clay outline:** border `clay-foreground` با ۴۵٪ شفافیت؛ hover border کامل و پس‌زمینهٔ ۱۰٪.
- **Outline / Secondary / Ghost:** سفید با خط مو / مه فیروزه‌ای / بی‌زمینه با hover مه کدر.
- **Hover / Focus:** انتقال 300ms با `ease-out-expo`؛ فشار `scale(0.97)`؛ focus با outline دوپیکسلی `ring` و فاصلهٔ 2px.

### Cards / Containers
- **Corner Style:** کارت خدمت طاق نرم (بالا 12rem، پایین 1.26rem)؛ پنل‌های پنل مدیریت حدود 2rem.
- **Background:** سفید (`card-white`) با خط مو.
- **Shadow Strategy:** کارت خدمت soft در آرامش و lift در hover؛ پنل‌ها بدون سایه (Elevation).
- **Internal Padding:** 24px (کاشی آمار 20px).
- **Behavior:** تصویر بالای کارت خدمت در hover ۴٪ بزرگ می‌شود (700ms)؛ کپسول اقدام از `secondary` به `primary` می‌رود و فلش 4px به سمت جلو (چپ) حرکت می‌کند. کل کارت یک لینک است.

### Stat Tiles (Dashboard)
کاشی لینک‌دار با برچسب Label و آیکون Lucide در بالا و عدد Stat با Markazi در پایین؛ سفید با خط مو، و در حالت هشدار (درخواست در انتظار بیش از صفر) زمینهٔ `secondary` با border `primary` ۴۰٪. فقط شمارش‌های واقعی از داده.

### Inputs / Fields
- **Style:** ارتفاع 44px، شعاع 1.26rem، stroke `input-stroke`، زمینهٔ همیشه `field-background` (حتی روی نوار رنگی)، متن 0.95rem.
- **Focus:** border به `ring` و حلقهٔ سه‌پیکسلی `ring` با ۲۰٪ شفافیت.
- **Error / Disabled:** border `destructive` با حلقهٔ ۲۰٪؛ غیرفعال ترکیب ۷۰٪ زمینهٔ فیلد با مه کدر و ۶۰٪ شفافیت.
- **Switch:** کپسول 48×28px، روشن با `primary`، thumb با سایهٔ soft.

### Navigation
- نوار بالا با همان عرض پوسته؛ لینک‌ها کپسولی 40px با متن 0.95rem `muted-text`. لینک فعال وزن ۶۰۰ و کپسول `secondary` دارد که با spring بین لینک‌ها می‌لغزد (`layoutId`).
- آیکون‌ها (Lucide) در دکمه‌های ghost 40px؛ popoverها سفید با شعاع 1.62rem و سایهٔ lift.
- موبایل: منوی دیالوگ با overlay `ink` ۴۰٪ و blur دوپیکسلی.
- تب‌های حساب بیمار: ریل کپسولی `muted-mist` با فاصلهٔ داخلی 4px؛ تب فعال زمین روشن با وزن ۶۰۰ و سایهٔ soft؛ در موبایل افقی اسکرول می‌شود.
- پانویس: نوار جوهری با الگوی ستاره، نام کلینیک و تلفن‌ها با Markazi.

### Message Thread
قاب سفید با شعاع 2rem و خط مو؛ سربرگ با آواتار حرفی دایره‌ای `secondary` و نام با Markazi؛ بدنه روی `band-mist` با برچسب روز کپسولی روی زمین روشن. حباب خود کاربر `primary`، حباب طرف مقابل سفید؛ هر دو با شعاع حدود 2rem، گوشهٔ کوچک سمت فرستنده و سایهٔ soft؛ حداکثر ۸۰٪ عرض.

### Teal Band (Signature)
نوار تمام‌عرض `clay` با الگوی ستاره (۶٪)، لکهٔ نور `clay-deep` و تیتر Display/Headline. در hero قاب طاق 4:5 با تصویرسازی خطی تخصص و نشان وضعیت امروز (کپسول `clay-deep` ۵۵٪ با نقطهٔ `signal-open` که فقط در حالت باز ping می‌کند). در صفحات عمومی همین زبان با `PageBand` و یک طاق تزئینی ادامه می‌یابد.

### Process Line (Signature)
نوار جوهری با چهار قدم؛ خط عمودی خط‌مو که نسخهٔ `primary` آن با اسکرول (`ScrollLine`، spring) کشیده می‌شود. هر قدم دایرهٔ 44px با border `primary` ۵۰٪ و آیکون، شمارهٔ فارسی «۱ از ۴» با Markazi، تیتر Title و متن `ink-muted`.

### Facts Line
نوار باریک `clay-deep` زیر hero: حقایق قابل‌راستی‌آزمایی از داده (سال تجربه، تعداد خدمات، مدارک، روزهای پذیرش، شهر) با Markazi 1.25–1.5rem، جداشده با ستارهٔ پرشده `clay-muted`. اگر داده‌ای نباشد، نوار رندر نمی‌شود.

### Motion
- **Rise** (`Reveal`/`Stagger`): از opacity 0.6 و 26px پایین‌تر به جای خود، 900ms با `cubic-bezier(0.16, 1, 0.3, 1)`، یک بار هنگام ورود به دید؛ فاصلهٔ stagger حدود 90ms.
- **Arch reveal** (`ArchReveal`): clip-path طاق از ۳۸٪ باز به کامل با scale از 1.04 به 1، 1300ms؛ برای قاب‌های دربارهٔ پزشک و تماس.
- **Marquee:** نوار کلمات بالای خدمات، 38s خطی، در RTL به سمت راست، با hover متوقف و با reduced-motion ثابت.

## Do's and Don'ts

### Do:
- **Do** هر رنگ را فقط از توکن‌های `globals.css` بخوان و preset جدید را با همان کلیدهای خانوادهٔ فیروزه‌ای و `tile`، در هر دو حالت روشن و تیره و در طیف بین آبی و سبز، تعریف کن.
- **Do** قاب تصویر و شخص را با `arch` یا `arch-soft` بساز.
- **Do** بخش جدید لندینگ را نوار تمام‌عرض با یکی از زمینه‌های موجود (زمین روشن، مه، فیروزه‌ای، فیروزه‌ای عمیق، جوهر) بساز و ریتم تناوب را حفظ کن.
- **Do** همهٔ تیترها و اعداد آماری را با Markazi Text (`text-display`، `text-title`، `text-subtitle`، `font-display`) و متن را با Vazirmatn و سطربندی 1.8 بنویس.
- **Do** حرکت را فقط از `src/components/motion/` بگیر، از حالت نیمه‌پیدا شروع کن و در reduced-motion حالت نهایی را نشان بده.
- **Do** برای ornament فقط ستارهٔ هشت‌پر کاشی (`TileStar`، `TileDivider`، `TilePattern`) استفاده کن.
- **Do** فیلدها را روی هر زمینه‌ای با `field-background` صاف نگه دار.

### Don't:
- **Don't** لندینگ استوک پزشکی (عکس پزشک یک طرف، تیتر طرف دیگر، سه کارت ویژگی) یا هیرو SaaS بساز.
- **Don't** رنگ قهوه‌ای، سفالی یا قرمز گرم را به‌عنوان سطح یا رنگ اقدام برگردان؛ کاربر آن را برای سایت پزشک رد کرده است.
- **Don't** بالای تیتر بخش eyebrow یا kicker کوچک بگذار؛ و متن را uppercase یا با letter-spacing باز ننویس.
- **Don't** iris (`tile`) را تخت روی سطح بزرگ بگذار؛ فقط در گرادیان، هاله یا ته‌رنگ `tile-soft`.
- **Don't** گرادیان متن را جز یک کلمهٔ تیتر hero به کار ببر.
- **Don't** سایه‌ای غیر از soft و lift، سایهٔ offset سخت، glow یا glassmorphism اضافه کن.
- **Don't** آمار، نظر، بیمار یا مدت ساختگی در نوار حقایق، کاشی‌های آمار یا کارت‌ها نشان بده؛ همه فقط از داده می‌خوانند.
- **Don't** محتوا را با opacity صفر یا clip کامل پنهان شروع کن.
- **Don't** از `row-reverse` یا جهت فیزیکی (left/right) برای چیدمان RTL استفاده کن.
