"use client";

import { useOptimistic, useState, useTransition, type ReactNode } from "react";
import { AnimatePresence, m } from "framer-motion";
import { ArrowDown, ArrowUp, PencilLine, Plus, Trash2 } from "lucide-react";
import { useToast } from "@/components/providers/toast-provider";
import { Button } from "@/components/ui/button";
import type { ActionState } from "@/lib/actions/state";
import { saveContentOrder } from "@/lib/actions/site-content";
import { cn } from "@/lib/utils";

export type ListRow = { id: string; title: string; detail?: string | null; hidden?: boolean };

type ServerAction = (prev: ActionState, formData: FormData) => Promise<ActionState>;

/**
 * An ordered list with inline editing: each row opens its own form, rows move
 * up and down, and deletes ask once. The editor form is supplied by the page.
 */
export function EditableList({
  kind,
  rows,
  addLabel,
  emptyLabel,
  remove,
  renderEditor,
}: {
  kind: "credential" | "faq" | "testimonial";
  rows: ListRow[];
  addLabel: string;
  emptyLabel: string;
  remove: ServerAction;
  renderEditor: (id: string | null, close: () => void) => ReactNode;
}) {
  const { toast } = useToast();
  const [editing, setEditing] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [ordered, setOptimistic] = useOptimistic(rows);

  const run = (action: ServerAction, formData: FormData, done: string) =>
    startTransition(async () => {
      const result = await action(null, formData);
      toast(result?.ok ? done : (result?.ok === false ? result.error : "انجام نشد."));
    });

  const move = (index: number, delta: number) => {
    const next = [...ordered];
    const target = index + delta;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    const formData = new FormData();
    formData.set("kind", kind);
    formData.set("ids", JSON.stringify(next.map((row) => row.id)));
    startTransition(async () => {
      setOptimistic(next);
      const result = await saveContentOrder(null, formData);
      if (result?.ok === false) toast(result.error);
    });
  };

  const del = (id: string) => {
    if (!window.confirm("این مورد حذف شود؟")) return;
    const formData = new FormData();
    formData.set("id", id);
    run(remove, formData, "حذف شد.");
  };

  const close = () => setEditing(null);

  return (
    <div className="flex flex-col gap-3">
      {ordered.length === 0 && editing !== "new" ? (
        <p className="rounded-xl border border-dashed border-border p-6 text-center text-muted-foreground">{emptyLabel}</p>
      ) : null}
      <ol className={cn("flex flex-col gap-2", pending && "opacity-80")}>
        {ordered.map((row, index) => (
          <li key={row.id} className="overflow-hidden rounded-xl border border-border bg-background">
            <div className="flex items-center gap-3 px-4 py-3">
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">
                  {row.title}
                  {row.hidden ? <span className="ms-2 rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">پنهان</span> : null}
                </p>
                {row.detail ? <p className="truncate text-sm text-muted-foreground">{row.detail}</p> : null}
              </div>
              <Button type="button" variant="ghost" size="icon-sm" aria-label="بالاتر" disabled={index === 0 || pending} onClick={() => move(index, -1)}>
                <ArrowUp aria-hidden />
              </Button>
              <Button type="button" variant="ghost" size="icon-sm" aria-label="پایین‌تر" disabled={index === ordered.length - 1 || pending} onClick={() => move(index, 1)}>
                <ArrowDown aria-hidden />
              </Button>
              <Button type="button" variant="ghost" size="icon-sm" aria-label="ویرایش" aria-expanded={editing === row.id} onClick={() => setEditing(editing === row.id ? null : row.id)}>
                <PencilLine aria-hidden />
              </Button>
              <Button type="button" variant="ghost" size="icon-sm" aria-label="حذف" className="text-destructive" disabled={pending} onClick={() => del(row.id)}>
                <Trash2 aria-hidden />
              </Button>
            </div>
            <AnimatePresence initial={false}>
              {editing === row.id ? (
                <m.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className="border-t border-border bg-band"
                >
                  <div className="p-4">{renderEditor(row.id, close)}</div>
                </m.div>
              ) : null}
            </AnimatePresence>
          </li>
        ))}
      </ol>
      <AnimatePresence initial={false}>
        {editing === "new" ? (
          <m.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden rounded-xl border border-primary/40 bg-band"
          >
            <div className="p-4">{renderEditor(null, close)}</div>
          </m.div>
        ) : null}
      </AnimatePresence>
      {editing !== "new" ? (
        <Button type="button" variant="outline" className="self-start" onClick={() => setEditing("new")}>
          <Plus aria-hidden />
          {addLabel}
        </Button>
      ) : null}
    </div>
  );
}
