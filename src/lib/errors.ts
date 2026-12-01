import type { z } from "zod";

// Domain errors. Their `message` is safe, user-facing Persian text; anything
// that is not an AppError is treated as unexpected and never shown to users.

export class AppError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly status = 400,
  ) {
    super(message);
    this.name = new.target.name;
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = "ابتدا وارد حساب خود شوید.") {
    super("UNAUTHORIZED", message, 401);
  }
}

export class ForbiddenError extends AppError {
  constructor(message = "اجازه این کار را ندارید.") {
    super("FORBIDDEN", message, 403);
  }
}

export class NotFoundError extends AppError {
  constructor(message = "یافت نشد.") {
    super("NOT_FOUND", message, 404);
  }
}

export class ValidationError extends AppError {
  constructor(message = "اطلاعات نامعتبر است.") {
    super("VALIDATION", message, 422);
  }
}

/** The request is valid but conflicts with the current state of the record. */
export class ConflictError extends AppError {
  constructor(message = "این تغییر با وضعیت فعلی سازگار نیست.") {
    super("CONFLICT", message, 409);
  }
}

const PERSIAN_TEXT = /[؀-ۿ]/;

/**
 * The first issue's message when a schema set a Persian one; otherwise
 * undefined, so Zod's built-in English defaults never reach users.
 */
export function userFacingIssue(error: z.ZodError): string | undefined {
  const message = error.issues[0]?.message;
  return message && PERSIAN_TEXT.test(message) ? message : undefined;
}

/** Parses untrusted input or throws a ValidationError with a user-facing message. */
export function parseInput<S extends z.ZodType>(
  schema: S,
  input: unknown,
  fallback?: string,
): z.infer<S> {
  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    throw new ValidationError(fallback ?? userFacingIssue(parsed.error));
  }
  return parsed.data;
}

type KnownPrismaCode = "P2002" | "P2003" | "P2025";

/** Per-action messages for known Prisma failures. P2002 may depend on the violated target. */
export type PrismaMessages = {
  P2002?: string | ((target: string) => string);
  P2003?: string;
  P2025?: string;
};

type PrismaKnownError = { code: string; meta?: { target?: unknown } };

// Duck-typed so this module stays free of the generated Prisma client.
function asPrismaKnownError(error: unknown): PrismaKnownError | null {
  if (
    error instanceof Error &&
    error.name === "PrismaClientKnownRequestError" &&
    "code" in error &&
    typeof error.code === "string"
  ) {
    return error as unknown as PrismaKnownError;
  }
  return null;
}

/** Maps a known Prisma error to a ConflictError when the action supplied a message for it. */
export function mapPrismaError(error: unknown, messages: PrismaMessages = {}): AppError | null {
  const known = asPrismaKnownError(error);
  if (!known || !(known.code in messages)) {
    return null;
  }
  const message = messages[known.code as KnownPrismaCode];
  if (typeof message === "function") {
    const target = known.meta?.target;
    return new ConflictError(message(Array.isArray(target) ? target.join(" ") : String(target ?? "")));
  }
  return message ? new ConflictError(message) : null;
}
