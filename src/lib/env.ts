import { z } from "zod";

const serverEnvSchema = z.object({
  DATABASE_URL: z.url({
    protocol: /^postgres(ql)?$/,
    error: "must be a postgres:// URL",
  }),
  NEXTAUTH_SECRET: z.string().min(1, "is required"),
  NEXTAUTH_URL: z.url().optional(),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

/** Validates server environment variables; reports names only, never values. */
export function parseServerEnv(source: Record<string, string | undefined>): ServerEnv {
  const parsed = serverEnvSchema.safeParse(source);
  if (!parsed.success) {
    const problems = parsed.error.issues.map(
      (issue) => `${issue.path.join(".")} ${issue.message}`,
    );
    throw new Error(`Invalid server environment:\n- ${problems.join("\n- ")}`);
  }
  return parsed.data;
}

let cached: ServerEnv | undefined;

/** Lazily validated, so builds and tests that never touch the server do not need these variables. */
export function serverEnv(): ServerEnv {
  cached ??= parseServerEnv(process.env);
  return cached;
}
