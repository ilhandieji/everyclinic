import { unstable_rethrow } from "next/navigation";
import type { ActionState } from "@/lib/actions/state";
import { resolveActionError, type ActionOptions } from "@/lib/action/resolve-error";

type FormAction = (prev: ActionState, formData: FormData) => Promise<ActionState>;

/**
 * Wraps a `useActionState` server action. The handler throws `AppError`s for
 * expected failures (auth, validation, conflicts); the wrapper turns them into
 * `ActionState`, maps listed Prisma errors, and hides everything else behind
 * the action's `failure` message. `redirect()`/`notFound()` pass through.
 */
export function createAction(
  options: ActionOptions & { handler: (formData: FormData) => Promise<ActionState | void> },
): FormAction {
  return async (_prev, formData) => {
    try {
      return (await options.handler(formData)) ?? { ok: true };
    } catch (error) {
      unstable_rethrow(error);
      return { ok: false, error: resolveActionError(error, options) };
    }
  };
}
