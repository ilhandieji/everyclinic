"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Eye, EyeOff, Lock } from "lucide-react";
import { ActionForm } from "@/components/form/action-form";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import {
  saveLandingSections,
  saveSiteContact,
  saveSiteModules,
  saveSiteTheme,
} from "@/lib/actions/site-settings";
import type { SiteSettingsView } from "@/lib/site-settings";
import {
  LANDING_SECTION_LABELS,
  THEME_PRESET_LABELS,
  THEME_PRESETS,
  type LandingSection,
} from "@/lib/validators/site-settings";
import { cn } from "@/lib/utils";

export function ContactForm({ settings }: { settings: SiteSettingsView }) {
  const phones = [...settings.phones, "", "", ""].slice(0, 3);
  return (
    <ActionForm action={saveSiteContact} successMessage="اطلاعات تماس ذخیره شد.">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field>
          <FieldLabel htmlFor="city">شهر</FieldLabel>
          <Input id="city" name="city" defaultValue={settings.city ?? ""} maxLength={60} />
        </Field>
        <Field>
          <FieldLabel htmlFor="email">ایمیل مطب</FieldLabel>
          <Input id="email" name="email" type="email" dir="ltr" defaultValue={settings.email ?? ""} />
        </Field>
        <Field className="sm:col-span-2">
          <FieldLabel htmlFor="address">نشانی کامل</FieldLabel>
          <Input id="address" name="address" defaultValue={settings.address ?? ""} maxLength={400} />
        </Field>
        <Field className="sm:col-span-2">
          <FieldLabel htmlFor="mapUrl">پیوند مسیریابی</FieldLabel>
          <Input id="mapUrl" name="mapUrl" dir="ltr" placeholder="https://neshan.org/maps/..." defaultValue={settings.mapUrl ?? ""} />
          <FieldDescription>پیوند مکان مطب در نشان، بلد یا گوگل‌مپ. دکمهٔ «مسیریابی» در صفحهٔ اصلی به آن می‌رود.</FieldDescription>
        </Field>
      </div>
      <fieldset className="grid gap-3 sm:grid-cols-3">
        <legend className="mb-2 text-sm font-medium">شماره‌های تماس</legend>
        {phones.map((phone, index) => (
          <Input key={index} name="phones" dir="ltr" inputMode="tel" aria-label={`شمارهٔ ${index + 1}`} defaultValue={phone} />
        ))}
      </fieldset>
      <fieldset className="grid gap-3 sm:grid-cols-3">
        <legend className="mb-2 text-sm font-medium">شبکه‌های اجتماعی</legend>
        <Input name="instagram" dir="ltr" placeholder="https://instagram.com/..." aria-label="اینستاگرام" defaultValue={settings.social.instagram ?? ""} />
        <Input name="telegram" dir="ltr" placeholder="https://t.me/..." aria-label="تلگرام" defaultValue={settings.social.telegram ?? ""} />
        <Input name="whatsapp" dir="ltr" placeholder="https://wa.me/..." aria-label="واتس‌اپ" defaultValue={settings.social.whatsapp ?? ""} />
      </fieldset>
    </ActionForm>
  );
}

export function ThemePicker({ current }: { current: SiteSettingsView["themePreset"] }) {
  const [selected, setSelected] = useState(current);
  return (
    <ActionForm action={saveSiteTheme} successMessage="تم سایت عوض شد." submitLabel="اعمال تم">
      <div role="radiogroup" aria-label="تم رنگی" className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {THEME_PRESETS.map((preset) => (
          <label
            key={preset}
            data-theme={preset}
            className={cn(
              "group relative flex cursor-pointer flex-col overflow-hidden rounded-xl border-2 bg-card transition-[border-color,box-shadow] duration-300 has-focus-visible:ring-3 has-focus-visible:ring-ring/30",
              selected === preset ? "border-primary shadow-soft" : "border-border hover:border-primary/50",
            )}
          >
            <input
              type="radio"
              name="themePreset"
              value={preset}
              checked={selected === preset}
              onChange={() => setSelected(preset)}
              className="sr-only"
            />
            <span className="relative flex h-20 items-end gap-2 bg-clay p-3 sm:h-28">
              <span className="h-16 w-12 arch bg-clay-muted/80" />
              <span className="h-10 w-8 arch bg-tile" />
              <span className="ms-auto rounded-full bg-clay-foreground px-2.5 py-1 text-xs whitespace-nowrap text-clay-deep">رزرو نوبت</span>
            </span>
            <span className="flex items-center justify-between gap-2 p-3 sm:p-4">
              <span className="font-medium">{THEME_PRESET_LABELS[preset]}</span>
              <span className={cn("size-4 rounded-full border-2", selected === preset ? "border-primary bg-primary" : "border-border")} />
            </span>
          </label>
        ))}
      </div>
    </ActionForm>
  );
}

const MODULES: { field: string; key: keyof SiteSettingsView["modules"]; title: string; body: string }[] = [
  { field: "bookingEnabled", key: "booking", title: "رزرو آنلاین", body: "بیماران از صفحهٔ هر خدمت، بازهٔ آزاد را درخواست می‌دهند." },
  { field: "messagingEnabled", key: "messaging", title: "پیام‌رسانی با بیمار", body: "گفت‌وگوی متنی بین شما و بیماران." },
  { field: "careRecordsEnabled", key: "careRecords", title: "پرونده و نسخه", body: "ثبت دارو و سابقهٔ درمان برای بیماران تحت مراقبت." },
  { field: "remindersEnabled", key: "reminders", title: "یادآور پیگیری", body: "یادآوری‌هایی که برای بیمار زمان‌بندی می‌کنید." },
  { field: "serviceSearchEnabled", key: "serviceSearch", title: "جستجوی خدمات", body: "کادر جستجو در نوار بالای سایت." },
];

export function ModulesForm({ modules }: { modules: SiteSettingsView["modules"] }) {
  return (
    <ActionForm action={saveSiteModules} successMessage="قابلیت‌ها به‌روز شد.">
      <ul className="-my-3 flex flex-col divide-y divide-border">
        {MODULES.map((module) => (
          <li key={module.field} className="flex items-center justify-between gap-6 py-4">
            <label htmlFor={module.field} className="flex cursor-pointer flex-col gap-1">
              <span className="font-medium">{module.title}</span>
              <span className="text-sm text-muted-foreground">{module.body}</span>
            </label>
            <Switch id={module.field} name={module.field} defaultChecked={modules[module.key]} />
          </li>
        ))}
      </ul>
    </ActionForm>
  );
}

export function LandingSectionsForm({ sections }: { sections: LandingSection[] }) {
  const [items, setItems] = useState(sections);
  const move = (index: number, delta: number) => {
    setItems((current) => {
      const next = [...current];
      const target = index + delta;
      if (target < 1 || target >= next.length) {
        return current;
      }
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };
  const toggle = (index: number) =>
    setItems((current) => current.map((item, i) => (i === index ? { ...item, visible: !item.visible } : item)));

  return (
    <ActionForm action={saveLandingSections} successMessage="چیدمان صفحهٔ اصلی ذخیره شد.">
      <input type="hidden" name="sections" value={JSON.stringify(items)} />
      <ol className="flex flex-col gap-2">
        {items.map((item, index) => {
          const locked = item.key === "hero";
          return (
            <li
              key={item.key}
              className={cn(
                "flex items-center gap-3 rounded-xl border border-border bg-background px-4 py-2.5 transition-opacity",
                !item.visible && "opacity-55",
              )}
            >
              <span className="tabular w-6 text-center font-display text-lg text-primary">{(index + 1).toLocaleString("fa-IR")}</span>
              <span className="flex-1 font-medium">{LANDING_SECTION_LABELS[item.key]}</span>
              {locked ? (
                <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                  <Lock className="size-3.5" aria-hidden />
                  همیشه اول
                </span>
              ) : (
                <span className="flex items-center gap-1">
                  <Button type="button" variant="ghost" size="icon-sm" aria-label="بالاتر" disabled={index <= 1} onClick={() => move(index, -1)}>
                    <ArrowUp aria-hidden />
                  </Button>
                  <Button type="button" variant="ghost" size="icon-sm" aria-label="پایین‌تر" disabled={index === items.length - 1} onClick={() => move(index, 1)}>
                    <ArrowDown aria-hidden />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-pressed={item.visible}
                    aria-label={item.visible ? "پنهان کردن" : "نمایش"}
                    onClick={() => toggle(index)}
                  >
                    {item.visible ? <Eye aria-hidden /> : <EyeOff aria-hidden />}
                  </Button>
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </ActionForm>
  );
}
