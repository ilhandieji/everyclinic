"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createAction } from "@/lib/action/create-action";
import { assertPhysician } from "@/lib/access";
import { ConflictError, ForbiddenError, userFacingIssue, ValidationError } from "@/lib/errors";
import prisma from "@/lib/prisma";
import { removeImage } from "@/lib/storage";
import { serviceFormSchema } from "@/lib/validators/site";

const SAVE_FAILED = "ذخیره خدمت انجام نشد.";

function revalidateServices(id?: string) {
  revalidatePath("/", "layout");
  revalidatePath("/services");
  revalidatePath("/manage/services");
  if (id) {
    revalidatePath(`/services/${id}`);
    revalidatePath(`/manage/services/${id}`);
  }
}

function readServiceForm(formData: FormData) {
  let sections: unknown = [];
  const raw = formData.get("sections");
  if (typeof raw === "string" && raw.trim().length > 0) {
    try {
      sections = JSON.parse(raw) as unknown;
    } catch {
      sections = null;
    }
  }

  const parsed = serviceFormSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
    priceMin: formData.get("priceMin") ?? "",
    priceMax: formData.get("priceMax") ?? "",
    currencyLabel: formData.get("currencyLabel") ?? "",
    published: formData.get("published") === "on",
    sortOrder: formData.get("sortOrder") ?? "0",
    sections,
  });
  if (!parsed.success) {
    throw new ValidationError(userFacingIssue(parsed.error));
  }
  return parsed.data;
}

async function assertOwnedService(serviceId: string) {
  const physician = await assertPhysician();
  const service = await prisma.medicalService.findFirst({
    where: { id: serviceId, physicianProfileId: physician.id },
    select: { id: true, imageKey: true },
  });
  if (!service) {
    throw new ForbiddenError();
  }
  return service;
}

/** Deletes a stored image once no service or profile photo references it. */
async function removeImageIfUnused(key: string) {
  const [services, photos] = await Promise.all([
    prisma.medicalService.count({ where: { imageKey: key } }),
    prisma.physicianProfile.count({ where: { photoKey: key } }),
  ]);
  if (services + photos === 0) {
    await removeImage(key);
  }
}

export const createService = createAction({
  name: "service.create",
  failure: SAVE_FAILED,
  handler: async (formData) => {
    const physician = await assertPhysician();
    const data = readServiceForm(formData);

    const created = await prisma.medicalService.create({
      data: {
        physicianProfileId: physician.id,
        title: data.title,
        description: data.description,
        priceMin: data.priceMin,
        priceMax: data.priceMax,
        currencyLabel: data.currencyLabel,
        published: data.published,
        sortOrder: data.sortOrder,
        sections: {
          create: data.sections.map((section, index) => ({
            title: section.title,
            body: section.body,
            sortOrder: index,
          })),
        },
      },
      select: { id: true },
    });

    revalidateServices(created.id);
    redirect(`/manage/services/${created.id}`);
  },
});

export const updateService = createAction({
  name: "service.update",
  failure: SAVE_FAILED,
  handler: async (formData) => {
    const service = await assertOwnedService(String(formData.get("id") ?? ""));
    const data = readServiceForm(formData);

    await prisma.$transaction(async (tx) => {
      await tx.medicalService.update({
        where: { id: service.id },
        data: {
          title: data.title,
          description: data.description,
          priceMin: data.priceMin,
          priceMax: data.priceMax,
          currencyLabel: data.currencyLabel,
          published: data.published,
          sortOrder: data.sortOrder,
        },
      });
      await tx.serviceSection.deleteMany({ where: { serviceId: service.id } });
      if (data.sections.length > 0) {
        await tx.serviceSection.createMany({
          data: data.sections.map((section, index) => ({
            serviceId: service.id,
            title: section.title,
            body: section.body,
            sortOrder: index,
          })),
        });
      }
    });

    revalidateServices(service.id);
  },
});

export const removeServiceImage = createAction({
  name: "service.removeImage",
  failure: "حذف تصویر انجام نشد.",
  handler: async (formData) => {
    const service = await assertOwnedService(String(formData.get("id") ?? ""));
    const key = service.imageKey;
    if (!key) {
      return;
    }

    await prisma.medicalService.update({
      where: { id: service.id },
      data: { imageKey: null },
    });
    await removeImageIfUnused(key);

    revalidateServices(service.id);
  },
});

export const deleteService = createAction({
  name: "service.delete",
  failure: "حذف خدمت انجام نشد.",
  prismaMessages: { P2003: "این خدمت را نمی‌توان حذف کرد." },
  handler: async (formData) => {
    const service = await assertOwnedService(String(formData.get("id") ?? ""));

    const requests = await prisma.serviceRequest.count({
      where: { serviceId: service.id },
    });
    if (requests > 0) {
      throw new ConflictError(
        "این خدمت درخواست دارد و حذف نمی‌شود. نمایش عمومی را خاموش کنید.",
      );
    }

    await prisma.medicalService.delete({ where: { id: service.id } });
    if (service.imageKey) {
      await removeImageIfUnused(service.imageKey);
    }

    revalidateServices(service.id);
    redirect("/manage/services");
  },
});
