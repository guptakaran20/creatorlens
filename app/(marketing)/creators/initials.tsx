import { cn } from "@/lib/cn";

export const initialsOf = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("");

/** Monochrome initials tile. */
export function Initials({ name, className }: { name: string; className?: string }) {
  return <span aria-hidden className={cn("inline-grid shrink-0 place-items-center bg-zinc-950 font-display text-white", className)}>{initialsOf(name)}</span>;
}
