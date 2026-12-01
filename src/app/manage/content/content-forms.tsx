"use client";

import { ActionForm } from "@/components/form/action-form";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  deleteCredential,
  deleteFaqItem,
  deleteTestimonial,
  saveCredential,
  saveFaqItem,
  saveTestimonial,
} from "@/lib/actions/site-content";
import { saveSiteIdentity } from "@/lib/actions/site-settings";
import type { SiteSettingsView } from "@/lib/site-settings";
import { EditableList } from "./editable-list";

export function IdentityForm({ settings }: { settings: SiteSettingsView }) {
  return (
    <ActionForm action={saveSiteIdentity} successMessage="متن‌های سایت ذخیره شد.">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field>
          <FieldLabel htmlFor="clinicName">نام مطب</FieldLabel>
          <Input id="clinicName" name="clinicName" required defaultValue={settings.clinicName} maxLength={80} />
        </Field>
        <Field>
          <FieldLabel htmlFor="tagline">شعار کوتاه زیر نام</FieldLabel>
          <Input id="tagline" name="tagline" defaultValue={settings.tagline ?? ""} maxLength={120} />
        </Field>
        <Field>
          <FieldLabel htmlFor="specialtyTitle">عنوان تخصص</FieldLabel>
          <Input id="specialtyTitle" name="specialtyTitle" defaultValue={settings.specialtyTitle ?? ""} maxLength={120} />
        </Field>
        <Field>
          <FieldLabel htmlFor="yearsOfExperience">سال‌های تجربه</FieldLabel>
          <Input id="yearsOfExperience" name="yearsOfExperience" inputMode="numeric" defaultValue={settings.yearsOfExperience?.toString() ?? ""} />
        </Field>
        <Field className="sm:col-span-2">
          <FieldLabel htmlFor="heroTitle">تیتر بزرگ صفحهٔ اصلی</FieldLabel>
          <Input id="heroTitle" name="heroTitle" defaultValue={settings.heroTitle} maxLength={90} />
          <FieldDescription>کوتاه و آرام؛ حدود ۵ تا ۸ کلمه بهتر دیده می‌شود.</FieldDescription>
        </Field>
        <Field className="sm:col-span-2">
          <FieldLabel htmlFor="heroSubtitle">زیرتیتر</FieldLabel>
          <Textarea id="heroSubtitle" name="heroSubtitle" defaultValue={settings.heroSubtitle ?? ""} maxLength={400} rows={3} />
        </Field>
        <Field>
          <FieldLabel htmlFor="aboutTitle">عنوان بخش معرفی</FieldLabel>
          <Input id="aboutTitle" name="aboutTitle" defaultValue={settings.aboutTitle} maxLength={80} />
        </Field>
        <Field className="sm:col-span-2">
          <FieldLabel htmlFor="about">متن معرفی پزشک</FieldLabel>
          <Textarea id="about" name="about" defaultValue={settings.about ?? ""} maxLength={6000} rows={7} />
          <FieldDescription>بین پاراگراف‌ها یک خط خالی بگذارید.</FieldDescription>
        </Field>
      </div>
    </ActionForm>
  );
}

type Credential = { id: string; title: string; institution: string | null; year: string | null };

export function CredentialsEditor({ items }: { items: Credential[] }) {
  return (
    <EditableList
      kind="credential"
      rows={items.map((item) => ({ id: item.id, title: item.title, detail: [item.institution, item.year].filter(Boolean).join(" · ") }))}
      addLabel="افزودن سابقه یا مدرک"
      emptyLabel="هنوز سابقه‌ای ثبت نشده است."
      remove={deleteCredential}
      renderEditor={(id, close) => {
        const item = items.find((row) => row.id === id);
        return (
          <ActionForm action={saveCredential} compact onSuccess={close} successMessage="سابقه ذخیره شد.">
            {id ? <input type="hidden" name="id" value={id} /> : null}
            <div className="grid gap-4 sm:grid-cols-[2fr_2fr_1fr]">
              <Input name="title" aria-label="عنوان" placeholder="مثلاً: دستیاری تخصصی روانپزشکی" required defaultValue={item?.title ?? ""} />
              <Input name="institution" aria-label="مؤسسه" placeholder="دانشگاه یا انجمن" defaultValue={item?.institution ?? ""} />
              <Input name="year" aria-label="سال" placeholder="۱۳۹۲" defaultValue={item?.year ?? ""} />
            </div>
          </ActionForm>
        );
      }}
    />
  );
}

type Faq = { id: string; question: string; answer: string; published: boolean };

export function FaqEditor({ items }: { items: Faq[] }) {
  return (
    <EditableList
      kind="faq"
      rows={items.map((item) => ({ id: item.id, title: item.question, detail: item.answer, hidden: !item.published }))}
      addLabel="افزودن پرسش"
      emptyLabel="هنوز پرسشی ثبت نشده است."
      remove={deleteFaqItem}
      renderEditor={(id, close) => {
        const item = items.find((row) => row.id === id);
        return (
          <ActionForm action={saveFaqItem} compact onSuccess={close} successMessage="پرسش ذخیره شد.">
            {id ? <input type="hidden" name="id" value={id} /> : null}
            <Input name="question" aria-label="پرسش" placeholder="پرسش" required defaultValue={item?.question ?? ""} />
            <Textarea name="answer" aria-label="پاسخ" placeholder="پاسخ" required rows={3} defaultValue={item?.answer ?? ""} />
            <label className="flex items-center gap-3 text-sm">
              <Switch name="published" defaultChecked={item?.published ?? true} />
              نمایش در سایت
            </label>
          </ActionForm>
        );
      }}
    />
  );
}

type Testimonial = { id: string; body: string; authorLabel: string; published: boolean };

export function TestimonialsEditor({ items }: { items: Testimonial[] }) {
  return (
    <EditableList
      kind="testimonial"
      rows={items.map((item) => ({ id: item.id, title: item.body, detail: item.authorLabel, hidden: !item.published }))}
      addLabel="افزودن نظر"
      emptyLabel="هنوز نظری ثبت نشده است."
      remove={deleteTestimonial}
      renderEditor={(id, close) => {
        const item = items.find((row) => row.id === id);
        return (
          <ActionForm action={saveTestimonial} compact onSuccess={close} successMessage="نظر ذخیره شد.">
            {id ? <input type="hidden" name="id" value={id} /> : null}
            <Textarea name="body" aria-label="متن نظر" placeholder="متن نظر، با رضایت مراجع" required rows={3} defaultValue={item?.body ?? ""} />
            <Input name="authorLabel" aria-label="نام نمایشی" placeholder="مثلاً: مراجع، تهران" required defaultValue={item?.authorLabel ?? ""} />
            <label className="flex items-center gap-3 text-sm">
              <Switch name="published" defaultChecked={item?.published ?? false} />
              نمایش در سایت
            </label>
          </ActionForm>
        );
      }}
    />
  );
}
