"use client";

import { Accordion } from "radix-ui";
import { Plus } from "lucide-react";

export function FaqList({ items }: { items: { id: string; question: string; answer: string }[] }) {
  return (
    <Accordion.Root type="single" collapsible className="flex flex-col divide-y divide-border border-y border-border">
      {items.map((item) => (
        <Accordion.Item key={item.id} value={item.id}>
          <Accordion.Header>
            <Accordion.Trigger className="group focus-ring flex w-full items-center justify-between gap-6 py-6 text-start outline-none">
              <span className="font-display text-xl font-semibold sm:text-2xl">{item.question}</span>
              <span className="grid size-10 shrink-0 place-items-center rounded-full border border-border transition-[background-color,transform,color] duration-500 ease-out-expo group-hover:border-primary group-data-[state=open]:rotate-45 group-data-[state=open]:bg-primary group-data-[state=open]:text-primary-foreground">
                <Plus className="size-4" aria-hidden />
              </span>
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content className="overflow-hidden data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down">
            <p className="max-w-[65ch] pb-7 text-lg leading-[2] text-muted-foreground">{item.answer}</p>
          </Accordion.Content>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  );
}
