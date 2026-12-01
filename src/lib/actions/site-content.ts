"use server";

import { revalidatePath, updateTag } from "next/cache";
import { createAction } from "@/lib/action/create-action";
import { formFlag, formJson, formText } from "@/lib/actions/form-data";
import { assertPhysician } from "@/lib/access";
import { CACHE_TAGS } from "@/lib/cache/tags";
import { NotFoundError, parseInput } from "@/lib/errors";
import prisma from "@/lib/prisma";
import {
  credentialFormSchema,
  faqFormSchema,
  orderSchema,
  testimonialFormSchema,
} from "@/lib/validators/site-settings";

function refreshLanding() {
  updateTag(CACHE_TAGS.landingContent);
  revalidatePath("/");
  revalidatePath("/manage/content");
}

/** Optional id of the row being edited; empty means "create". */
function editedId(formData: FormData): string | null {
  const id = formText(formData, "id").trim();
  return id.length > 0 && id.length <= 64 ? id : null;
}

/** Next sort position, so new rows land at the end of the list. */
async function nextOrder(count: () => Promise<number>) {
  return (await count()) + 1;
}

// ---- Credentials ------------------------------------------------------------

export const saveCredential = createAction({
  name: "content.credential.save",
  failure: "ذخیرهٔ سابقه انجام نشد.",
  prismaMessages: { P2025: "این مورد پیدا نشد." },
  handler: async (formData) => {
    await assertPhysician();
    const data = parseInput(credentialFormSchema, {
      title: formText(formData, "title"),
      institution: formText(formData, "institution"),
      year: formText(formData, "year"),
    });
    const id = editedId(formData);
    if (id) {
      await prisma.credential.update({ where: { id }, data });
    } else {
      const sortOrder = await nextOrder(() => prisma.credential.count());
      await prisma.credential.create({ data: { ...data, sortOrder } });
    }
    refreshLanding();
  },
});

export const deleteCredential = createAction({
  name: "content.credential.delete",
  failure: "حذف انجام نشد.",
  handler: async (formData) => {
    await assertPhysician();
    const { count } = await prisma.credential.deleteMany({ where: { id: formText(formData, "id") } });
    if (count === 0) {
      throw new NotFoundError("این مورد پیدا نشد.");
    }
    refreshLanding();
  },
});

// ---- FAQ --------------------------------------------------------------------

export const saveFaqItem = createAction({
  name: "content.faq.save",
  failure: "ذخیرهٔ پرسش انجام نشد.",
  prismaMessages: { P2025: "این مورد پیدا نشد." },
  handler: async (formData) => {
    await assertPhysician();
    const data = parseInput(faqFormSchema, {
      question: formText(formData, "question"),
      answer: formText(formData, "answer"),
      published: formFlag(formData, "published"),
    });
    const id = editedId(formData);
    if (id) {
      await prisma.faqItem.update({ where: { id }, data });
    } else {
      const sortOrder = await nextOrder(() => prisma.faqItem.count());
      await prisma.faqItem.create({ data: { ...data, sortOrder } });
    }
    refreshLanding();
  },
});

export const deleteFaqItem = createAction({
  name: "content.faq.delete",
  failure: "حذف انجام نشد.",
  handler: async (formData) => {
    await assertPhysician();
    const { count } = await prisma.faqItem.deleteMany({ where: { id: formText(formData, "id") } });
    if (count === 0) {
      throw new NotFoundError("این مورد پیدا نشد.");
    }
    refreshLanding();
  },
});

// ---- Testimonials -------------------------------------------------------------

export const saveTestimonial = createAction({
  name: "content.testimonial.save",
  failure: "ذخیرهٔ نظر انجام نشد.",
  prismaMessages: { P2025: "این مورد پیدا نشد." },
  handler: async (formData) => {
    await assertPhysician();
    const data = parseInput(testimonialFormSchema, {
      body: formText(formData, "body"),
      authorLabel: formText(formData, "authorLabel"),
      published: formFlag(formData, "published"),
    });
    const id = editedId(formData);
    if (id) {
      await prisma.testimonial.update({ where: { id }, data });
    } else {
      const sortOrder = await nextOrder(() => prisma.testimonial.count());
      await prisma.testimonial.create({ data: { ...data, sortOrder } });
    }
    refreshLanding();
  },
});

export const deleteTestimonial = createAction({
  name: "content.testimonial.delete",
  failure: "حذف انجام نشد.",
  handler: async (formData) => {
    await assertPhysician();
    const { count } = await prisma.testimonial.deleteMany({ where: { id: formText(formData, "id") } });
    if (count === 0) {
      throw new NotFoundError("این مورد پیدا نشد.");
    }
    refreshLanding();
  },
});

// ---- Ordering -----------------------------------------------------------------

const ORDERABLE = {
  credential: (id: string, sortOrder: number) => prisma.credential.update({ where: { id }, data: { sortOrder } }),
  faq: (id: string, sortOrder: number) => prisma.faqItem.update({ where: { id }, data: { sortOrder } }),
  testimonial: (id: string, sortOrder: number) => prisma.testimonial.update({ where: { id }, data: { sortOrder } }),
} as const;

export const saveContentOrder = createAction({
  name: "content.order",
  failure: "ذخیرهٔ ترتیب انجام نشد.",
  prismaMessages: { P2025: "فهرست تغییر کرده است؛ صفحه را تازه کنید." },
  handler: async (formData) => {
    await assertPhysician();
    const kind = formText(formData, "kind");
    if (!(kind in ORDERABLE)) {
      throw new NotFoundError();
    }
    const ids = parseInput(orderSchema, formJson(formData, "ids"), "ترتیب نامعتبر است.");
    const update = ORDERABLE[kind as keyof typeof ORDERABLE];
    await prisma.$transaction(ids.map((id, index) => update(id, index + 1)));
    refreshLanding();
  },
});
