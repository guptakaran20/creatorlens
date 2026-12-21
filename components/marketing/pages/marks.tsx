import { Check, Minus, X } from "lucide-react";
import { cn } from "@/lib/cn";

export const CheckMark = ({ className, dark }: { className?: string; dark?: boolean }) => (
  <span className={cn("inline-grid size-5 shrink-0 place-items-center rounded-full", dark ? "bg-lens-500 text-white" : "bg-lens-50 text-lens-600", className)} aria-hidden><Check className="size-3" strokeWidth={3} /></span>
);
export const CrossMark = ({ className }: { className?: string }) => (
  <span className={cn("inline-grid size-5 shrink-0 place-items-center rounded-full bg-zinc-100 text-zinc-400", className)} aria-hidden><X className="size-3" strokeWidth={2.5} /></span>
);
export const DashMark = () => <Minus className="size-4 text-zinc-300" aria-label="Not included" />;
