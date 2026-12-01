import { z } from "zod";

export const MESSAGE_MAX_LENGTH = 2000;

/** Plain text only; leading/trailing whitespace is trimmed and empty messages rejected. */
export const messageFormSchema = z
  .object({
    body: z
      .string()
      .trim()
      .min(1, "متن پیام را بنویسید.")
      .max(MESSAGE_MAX_LENGTH, "پیام طولانی است."),
    patientProfileId: z.string().trim().max(64).optional(),
  })
  .strict();
