import { NextResponse } from "next/server";
import { readStreamWithin } from "@/lib/limited-body";
import {
  MAX_IMAGE_BYTES,
  MAX_UPLOAD_BODY_BYTES,
  writeImage,
} from "@/lib/storage";

const TOO_LARGE = "حجم فایل بیش از حد مجاز است.";

/** Parses multipart form data without buffering more than `MAX_UPLOAD_BODY_BYTES`. */
export async function readUploadForm(request: Request): Promise<
  | { ok: true; form: FormData }
  | { ok: false; response: NextResponse }
> {
  const tooLarge = () => ({
    ok: false as const,
    response: NextResponse.json({ error: TOO_LARGE }, { status: 413 }),
  });

  const declared = Number(request.headers.get("content-length") ?? "");
  if (Number.isFinite(declared) && declared > MAX_UPLOAD_BODY_BYTES) {
    return tooLarge();
  }

  const body = await readStreamWithin(request.body, MAX_UPLOAD_BODY_BYTES);
  if (!body) {
    return tooLarge();
  }

  try {
    const form = await new Request(request.url, {
      method: "POST",
      headers: { "content-type": request.headers.get("content-type") ?? "" },
      body,
    }).formData();
    return { ok: true, form };
  } catch {
    return {
      ok: false,
      response: NextResponse.json({ error: "فایل دریافت نشد." }, { status: 400 }),
    };
  }
}

export async function bytesFromFile(file: FormDataEntryValue | null): Promise<
  | { ok: true; bytes: Uint8Array }
  | { ok: false; response: NextResponse }
> {
  if (!(file instanceof File)) {
    return {
      ok: false,
      response: NextResponse.json({ error: "فایل را انتخاب کنید." }, { status: 400 }),
    };
  }
  if (file.size <= 0 || file.size > MAX_IMAGE_BYTES) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "حجم تصویر باید حداکثر ۲ مگابایت باشد." },
        { status: 413 },
      ),
    };
  }
  return { ok: true, bytes: new Uint8Array(await file.arrayBuffer()) };
}

export async function storeUpload(bytes: Uint8Array) {
  try {
    return { ok: true as const, key: await writeImage(bytes) };
  } catch {
    return {
      ok: false as const,
      response: NextResponse.json(
        { error: "فقط تصویر jpeg، png یا webp پذیرفته می‌شود." },
        { status: 400 },
      ),
    };
  }
}
