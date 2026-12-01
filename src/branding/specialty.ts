// Specialty layer: the only file (with the SVG art beside it) that changes when
// this template is delivered to a physician of another specialty. It seeds the
// database defaults; after delivery the physician edits everything in /manage.

export const specialty = {
  key: "psychiatry",
  clinicName: "مطب دکتر ایلحان دیه جی",
  tagline: "روانپزشکی و مغز و اعصاب",
  specialtyTitle: "روانپزشک و متخصص مغز و اعصاب",
  heroTitle: "آرامشِ ذهن، با همراهیِ یک متخصص",
  heroSubtitle:
    "ویزیت بزرگسال برای خواب، خلق، تمرکز و نشانه‌های عصبی. زمان مراجعه را آنلاین انتخاب کنید؛ هماهنگی نهایی با مطب است.",
  aboutTitle: "دربارهٔ پزشک",
  /** Sample clinic photos (AI-generated, fictional); swap for the real clinic on delivery. */
  clinicPhotos: {
    about: { src: "/branding/clinic-waiting-room.webp", alt: "فضای انتظار مطب" },
    auth: { src: "/branding/clinic-reception.webp", alt: "پذیرش مطب" },
    fallback: { src: "/branding/clinic-consult-room.webp", alt: "اتاق گفت‌وگوی مطب" },
  },
  yearsOfExperience: 12,
  city: "تهران",
  address: "نشانی نمونه: خیابان ولیعصر، کوچهٔ نمونه، پلاک ۱۰، طبقهٔ دوم",
  /** Words that scroll in the services marquee. */
  focusAreas: ["خواب", "اضطراب", "خلق", "تمرکز", "سردرد", "حافظه", "استرس", "تعادل"],
  credentials: [
    { title: "دکترای حرفه‌ای پزشکی", institution: "دانشگاه علوم پزشکی (نمونه)", year: "۱۳۸۸" },
    { title: "دستیاری تخصصی روانپزشکی", institution: "بیمارستان آموزشی (نمونه)", year: "۱۳۹۲" },
    { title: "عضو انجمن روانپزشکان", institution: "انجمن علمی (نمونه)", year: "۱۳۹۳" },
  ],
  faq: [
    {
      question: "ثبت درخواست یعنی نوبت قطعی؟",
      answer:
        "خیر. شما یک بازهٔ زمانی را درخواست می‌کنید. پس از بررسی مطب، درخواست پذیرفته می‌شود و ساعت دقیق ویزیت به شما اعلام می‌شود.",
    },
    {
      question: "برای ویزیت اول چه همراه داشته باشم؟",
      answer: "فهرست داروهای فعلی، نتایج آزمایش یا تصویربرداری قبلی و هر گزارش پزشکی مرتبط.",
    },
    {
      question: "می‌توانم درخواستم را لغو کنم؟",
      answer: "تا وقتی درخواست در انتظار بررسی است، از صفحهٔ «درخواست‌های من» آن را لغو کنید.",
    },
    {
      question: "پرداخت چطور انجام می‌شود؟",
      answer: "فعلاً هزینه در مطب دریافت می‌شود. پرداخت آنلاین به‌زودی اضافه می‌شود.",
    },
  ],
  testimonials: [
    {
      body: "متن نمونه: فضای آرام مطب و توضیح دقیق روند درمان برایم ارزشمند بود.",
      authorLabel: "مراجع نمونه",
    },
    {
      body: "متن نمونه: رزرو آنلاین ساده بود و ساعت ویزیت به‌موقع اعلام شد.",
      authorLabel: "مراجع نمونه",
    },
  ],
} as const;
