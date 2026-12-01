"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createAction } from "@/lib/action/create-action";
import { assertPhysician } from "@/lib/access";
import { parseInput } from "@/lib/errors";
import prisma from "@/lib/prisma";
import { emptyToNull, profileFormSchema } from "@/lib/validators/site";

export const saveProfile = createAction({
  name: "profile.save",
  failure: "ذخیره پروفایل انجام نشد.",
  handler: async (formData) => {
    const physician = await assertPhysician();
    const data = parseInput(profileFormSchema, {
      displayName: formData.get("displayName"),
      gender: formData.get("gender"),
      bio: formData.get("bio"),
      phone: formData.get("phone"),
    });

    await prisma.physicianProfile.update({
      where: { id: physician.id },
      data: {
        displayName: emptyToNull(data.displayName),
        gender: data.gender,
        bio: emptyToNull(data.bio),
        phone: data.phone,
      },
    });

    revalidatePath("/", "layout");
    revalidatePath("/manage");
    redirect("/manage");
  },
});
