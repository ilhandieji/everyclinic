"use client";

import { startTransition, useActionState, useEffect, useRef, type FormEvent, type ReactNode } from "react";
import { useToast } from "@/components/providers/toast-provider";
import { Button } from "@/components/ui/button";
import type { ActionState } from "@/lib/actions/state";
import { cn } from "@/lib/utils";

type FormAction = (prev: ActionState, formData: FormData) => Promise<ActionState>;

/**
 * A form bound to a `createAction` server action: pending label, inline error,
 * and a toast on success. Fields stay uncontrolled (`defaultValue`).
 */
export function ActionForm({
  action,
  children,
  submitLabel = "ذخیره",
  successMessage = "ذخیره شد.",
  className,
  submitVariant = "default",
  compact = false,
  onSuccess,
}: {
  action: FormAction;
  children: ReactNode;
  submitLabel?: string;
  successMessage?: string;
  className?: string;
  submitVariant?: "default" | "outline" | "destructive" | "ghost";
  compact?: boolean;
  onSuccess?: () => void;
}) {
  const [state, formAction, pending] = useActionState(action, null);
  const { toast } = useToast();

  // React to each new result once, even if the callbacks change identity.
  const handled = useRef<ActionState>(null);
  useEffect(() => {
    if (state?.ok && handled.current !== state) {
      handled.current = state;
      toast(successMessage);
      onSuccess?.();
    }
  }, [state, toast, successMessage, onSuccess]);

  // Submitting through a transition (not `<form action>`) keeps what the user
  // typed or toggled on screen; React would otherwise reset fields to their
  // stale defaults after the action and hide what was actually saved.
  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => formAction(formData));
  };

  return (
    <form onSubmit={onSubmit} aria-busy={pending} className={cn("flex flex-col gap-5", className)}>
      {children}
      <div className={cn("flex flex-wrap items-center gap-3", compact ? "" : "border-t border-border pt-5")}>
        <Button type="submit" variant={submitVariant} size={compact ? "sm" : "default"} disabled={pending}>
          {pending ? "در حال ذخیره…" : submitLabel}
        </Button>
        {state?.ok === false ? (
          <p role="alert" className="text-sm text-destructive">
            {state.error}
          </p>
        ) : null}
      </div>
    </form>
  );
}
