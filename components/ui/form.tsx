"use client";
import { cn } from "@/lib/cn";
import { Check, ChevronDown } from "lucide-react";
import { useId } from "react";

const control =
  "h-10 w-full rounded-control border border-zinc-300 bg-white px-3 text-sm text-zinc-900 placeholder:text-zinc-400 shadow-[0_1px_1px_rgb(0_0_0/0.03)] transition-[border-color,box-shadow,background-color] duration-150 hover:border-zinc-400 focus:border-zinc-900 focus:outline-none focus:ring-[3px] focus:ring-zinc-900/10 disabled:opacity-50";

export function Input({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(control, className)} {...props} />;
}
export function Textarea({ className, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(control, "h-auto min-h-24 py-2", className)} {...props} />;
}
export function Select({ className, children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="relative">
      <select className={cn(control, "appearance-none pr-9", className)} {...props}>{children}</select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-zinc-400" />
    </div>
  );
}
export function Label({ className, ...props }: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return <label className={cn("mb-1.5 block text-[13px] font-medium text-zinc-700", className)} {...props} />;
}

export function Checkbox({
  label,
  className,
  ...props
}: { label?: React.ReactNode } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "type">) {
  const id = useId();
  return (
    <label htmlFor={id} className={cn("inline-flex cursor-pointer items-center gap-2 text-sm text-zinc-700", className)}>
      <span className="relative inline-flex size-4 shrink-0">
        <input id={id} type="checkbox" className="peer size-4 cursor-pointer appearance-none rounded-[4px] border border-zinc-300 bg-white transition-[background-color,border-color,transform] duration-150 hover:border-zinc-500 active:scale-90 checked:border-zinc-950 checked:bg-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lens-500" {...props} />
        <Check className="pointer-events-none absolute inset-0 m-auto size-3 scale-50 text-white opacity-0 transition-[opacity,transform] duration-150 ease-out peer-checked:scale-100 peer-checked:opacity-100" strokeWidth={3.5} />
      </span>
      {label}
    </label>
  );
}

export function Slider({
  className,
  ...props
}: Omit<React.InputHTMLAttributes<HTMLInputElement>, "type">) {
  return <input type="range" className={cn("h-2 w-full cursor-pointer accent-lens-500", className)} {...props} />;
}
