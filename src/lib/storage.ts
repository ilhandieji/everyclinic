import { randomBytes } from "node:crypto";
import { lstat, mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

const MAX_BYTES = 2 * 1024 * 1024;

export type ImageKind = "jpg" | "png" | "webp";

const KEY_PATTERN = /^[A-Za-z0-9_-]{20,80}\.(jpg|png|webp)$/;

const CONTENT_TYPES: Record<ImageKind, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

export function storageRoot(): string {
  return path.resolve(process.cwd(), "storage");
}

export function sniffImage(bytes: Uint8Array): ImageKind | null {
  if (
    bytes.length >= 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff
  ) {
    return "jpg";
  }
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "png";
  }
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "webp";
  }
  return null;
}

export function isImageKey(key: string): boolean {
  return KEY_PATTERN.test(key);
}

export function contentTypeForKey(key: string): string | null {
  if (!isImageKey(key)) {
    return null;
  }
  const ext = key.slice(key.lastIndexOf(".") + 1) as ImageKind;
  return CONTENT_TYPES[ext] ?? null;
}

function resolvedFile(key: string): string {
  if (!isImageKey(key)) {
    throw new Error("invalid image key");
  }
  const root = storageRoot();
  const full = path.resolve(root, key);
  if (full !== path.join(root, key)) {
    throw new Error("invalid image key");
  }
  return full;
}

/**
 * Where image bytes live. Key naming and content checks stay in this module,
 * so a new backend (for example Arvan S3) only implements these three calls.
 */
export type StorageProvider = {
  /** Stores new bytes; must fail rather than overwrite an existing key. */
  put(key: string, bytes: Uint8Array): Promise<void>;
  /** Returns the bytes, or throws when the key does not exist. */
  get(key: string): Promise<Uint8Array>;
  /** Removes the key; a missing key is not an error. */
  remove(key: string): Promise<void>;
};

const localDiskStorage: StorageProvider = {
  async put(key, bytes) {
    const full = resolvedFile(key);
    await mkdir(storageRoot(), { recursive: true });
    await writeFile(full, bytes, { flag: "wx" });
  },
  async get(key) {
    const full = resolvedFile(key);
    const info = await lstat(full);
    if (!info.isFile()) {
      throw new Error("missing image");
    }
    return readFile(full);
  },
  async remove(key) {
    const full = resolvedFile(key);
    const info = await lstat(full).catch(() => null);
    if (info?.isFile()) {
      await unlink(full);
    }
  },
};

const imageStorage: StorageProvider = localDiskStorage;

export async function writeImage(bytes: Uint8Array): Promise<string> {
  if (bytes.byteLength === 0 || bytes.byteLength > MAX_BYTES) {
    throw new Error("invalid image size");
  }
  const kind = sniffImage(bytes);
  if (!kind) {
    throw new Error("invalid image type");
  }
  const key = `${randomBytes(24).toString("base64url")}.${kind}`;
  await imageStorage.put(key, bytes);
  return key;
}

export async function readImage(key: string): Promise<Uint8Array> {
  if (!isImageKey(key)) {
    throw new Error("invalid image key");
  }
  return imageStorage.get(key);
}

export async function removeImage(key: string): Promise<void> {
  if (!isImageKey(key)) {
    return;
  }
  await imageStorage.remove(key);
}

export const MAX_IMAGE_BYTES = MAX_BYTES;
export const MAX_UPLOAD_BODY_BYTES = MAX_BYTES + 32 * 1024;
