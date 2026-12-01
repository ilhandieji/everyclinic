import assert from "node:assert/strict";
import { describe, it, mock } from "node:test";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createAction } from "../src/lib/action/create-action";
import { resolveActionError } from "../src/lib/action/resolve-error";
import { parseServerEnv } from "../src/lib/env";
import {
  ConflictError,
  ForbiddenError,
  mapPrismaError,
  parseInput,
  ValidationError,
} from "../src/lib/errors";

function prismaError(code: string, target?: string[]) {
  const error = new Error("db") as Error & { code: string; meta?: { target?: string[] } };
  error.name = "PrismaClientKnownRequestError";
  error.code = code;
  error.meta = { target };
  return error;
}

const options = { name: "test.action", failure: "انجام نشد." };

describe("parseInput", () => {
  const schema = z.object({ title: z.string().min(1, "عنوان لازم است.") });

  it("returns parsed data", () => {
    assert.deepEqual(parseInput(schema, { title: "x" }), { title: "x" });
  });

  it("throws the first issue message, or the fallback", () => {
    assert.throws(() => parseInput(schema, { title: "" }), new ValidationError("عنوان لازم است."));
    assert.throws(() => parseInput(schema, {}, "نامعتبر"), new ValidationError("نامعتبر"));
  });

  it("replaces Zod's English default messages with the generic Persian one", () => {
    assert.throws(() => parseInput(schema, { title: null }), new ValidationError("اطلاعات نامعتبر است."));
  });
});

describe("mapPrismaError", () => {
  it("maps only codes the action listed", () => {
    assert.equal(mapPrismaError(prismaError("P2003"), { P2003: "در حال استفاده" })?.message, "در حال استفاده");
    assert.equal(mapPrismaError(prismaError("P2002"), { P2003: "x" }), null);
    assert.equal(mapPrismaError(new Error("other"), { P2002: "x" }), null);
  });

  it("passes the unique target to a message function", () => {
    const message = (target: string) => (target.includes("booking_window") ? "گرفته شده" : "تکراری");
    assert.equal(mapPrismaError(prismaError("P2002", ["booking_window_id"]), { P2002: message })?.message, "گرفته شده");
    assert.equal(mapPrismaError(prismaError("P2002", ["service_id"]), { P2002: message })?.message, "تکراری");
  });
});

describe("resolveActionError", () => {
  it("shows AppError messages and hides unexpected errors", () => {
    const log = mock.method(console, "error", () => {});
    assert.equal(resolveActionError(new ForbiddenError(), options), "اجازه این کار را ندارید.");
    assert.equal(resolveActionError(new Error("SQL details"), options), "انجام نشد.");
    assert.deepEqual(log.mock.calls.map((call) => call.arguments), [["test.action failed"]]);
    log.mock.restore();
  });
});

describe("createAction", () => {
  const form = new FormData();

  it("returns ok when the handler returns nothing", async () => {
    const action = createAction({ ...options, handler: async () => {} });
    assert.deepEqual(await action(null, form), { ok: true });
  });

  it("turns domain errors into ActionState", async () => {
    const action = createAction({
      ...options,
      handler: async () => {
        throw new ConflictError("این بازه رزرو شده است.");
      },
    });
    assert.deepEqual(await action(null, form), { ok: false, error: "این بازه رزرو شده است." });
  });

  it("lets redirect() through", async () => {
    const action = createAction({
      ...options,
      handler: async () => {
        redirect("/manage");
      },
    });
    await assert.rejects(action(null, form), (error: unknown) =>
      String((error as { digest?: string }).digest).startsWith("NEXT_REDIRECT"),
    );
  });
});

describe("parseServerEnv", () => {
  const valid = { DATABASE_URL: "postgresql://u:p@localhost:5432/db", NEXTAUTH_SECRET: "s" };

  it("accepts a complete environment", () => {
    assert.equal(parseServerEnv(valid).DATABASE_URL, valid.DATABASE_URL);
  });

  it("names missing or malformed variables without echoing values", () => {
    assert.throws(
      () => parseServerEnv({ DATABASE_URL: "mysql://secret-host/db" }),
      (error: Error) =>
        error.message.includes("DATABASE_URL") &&
        error.message.includes("NEXTAUTH_SECRET") &&
        !error.message.includes("secret-host"),
    );
  });
});
