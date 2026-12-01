import { AppError, mapPrismaError, type PrismaMessages } from "@/lib/errors";

export type ActionOptions = {
  /** Static event name, used in the log line for unexpected failures. */
  name: string;
  /** User-facing message for unexpected failures. */
  failure: string;
  prismaMessages?: PrismaMessages;
};

/** Returns the user-facing message for an error thrown by an action handler. */
export function resolveActionError(error: unknown, options: ActionOptions): string {
  if (error instanceof AppError) {
    return error.message;
  }
  const mapped = mapPrismaError(error, options.prismaMessages);
  if (mapped) {
    return mapped.message;
  }
  // Static event name only: request bodies may hold clinical data.
  console.error(`${options.name} failed`);
  return options.failure;
}
