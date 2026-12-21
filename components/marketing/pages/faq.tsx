"use client";
import { useId, useState } from "react";
import { Plus } from "lucide-react";
import { cn } from "@/lib/cn";

/** Disclosure list. Height animates with the grid-rows 0fr -> 1fr trick; the plus rotates into a cross. */
export function Faq({ items }: { items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState<number | null>(0);
  const id = useId();
  return (
    <div className="divide-y divide-zinc-200 border-y border-zinc-200">
      {items.map((f, i) => {
        const isOpen = open === i;
        return (
          <div key={f.q}>
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={`${id}-${i}`}
              onClick={() => setOpen(isOpen ? null : i)}
              className="group flex w-full items-start justify-between gap-6 py-5 text-left font-medium transition-colors hover:text-zinc-600"
            >
              <span>{f.q}</span>
              <span className={cn("mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border border-zinc-300 text-zinc-600 transition-[transform,background-color,border-color,color] duration-300 ease-out group-hover:border-zinc-900", isOpen && "rotate-45 border-zinc-900 bg-zinc-900 text-white")}>
                <Plus className="size-3.5" aria-hidden />
              </span>
            </button>
            <div id={`${id}-${i}`} role="region" className={cn("grid transition-[grid-template-rows,opacity] duration-300 ease-out", isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
              <div className="overflow-hidden">
                <p className="max-w-xl pb-5 leading-relaxed text-zinc-600">{f.a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
