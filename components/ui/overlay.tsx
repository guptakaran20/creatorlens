"use client";
import { cn } from "@/lib/cn";
import { X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Drives a native <dialog>: opens with showModal, animates out (data-closing) before close(),
 * and routes Esc through onClose so the exit animation always plays.
 */
export function useDialog(open: boolean, onClose: () => void) {
  const ref = useRef<HTMLDialogElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const onCloseRef = useRef(onClose);
  useEffect(() => { onCloseRef.current = onClose; });
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    clearTimeout(timer.current);
    if (open) {
      d.removeAttribute("data-closing");
      if (!d.open) d.showModal();
    } else if (d.open) {
      d.setAttribute("data-closing", "");
      timer.current = setTimeout(() => { d.close(); d.removeAttribute("data-closing"); }, 190);
    }
    return () => clearTimeout(timer.current);
  }, [open]);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    const cancel = (e: Event) => { e.preventDefault(); onCloseRef.current(); };
    d.addEventListener("cancel", cancel);
    return () => d.removeEventListener("cancel", cancel);
  }, []);
  return ref;
}

export function Dialog({ open, onClose, title, description, children, className }: { open: boolean; onClose: () => void; title: string; description?: string; children: React.ReactNode; className?: string }) {
  const ref = useDialog(open, onClose);
  return (
    <dialog
      ref={ref}
      onClick={(e) => e.target === ref.current && onClose()}
      className={cn("ui-dialog m-auto w-[calc(100%-2rem)] max-w-lg rounded-card border border-zinc-200 bg-white p-0 shadow-pop", className)}
    >
      <div className="flex items-start justify-between gap-4 border-b border-zinc-100 px-5 py-4">
        <div>
          <h2 className="text-base font-semibold">{title}</h2>
          {description && <p className="mt-0.5 text-sm text-zinc-500">{description}</p>}
        </div>
        <button onClick={onClose} aria-label="Close" className="-mr-1 rounded-md p-1.5 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900"><X className="size-4" /></button>
      </div>
      <div className="p-5">{children}</div>
    </dialog>
  );
}

export function Sheet({ open, onClose, title, children, side = "right" }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode; side?: "right" | "left" }) {
  const ref = useDialog(open, onClose);
  return (
    <dialog
      ref={ref}
      data-side={side}
      onClick={(e) => e.target === ref.current && onClose()}
      className={cn("ui-sheet m-0 h-dvh max-h-none w-[min(24rem,100vw)] max-w-none bg-white p-0 shadow-pop", side === "right" ? "ml-auto" : "mr-auto")}
    >
      <div className="flex items-center justify-between border-b border-zinc-100 px-5 py-4">
        <h2 className="text-base font-semibold">{title}</h2>
        <button onClick={onClose} aria-label="Close" className="-mr-1 rounded-md p-1.5 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900"><X className="size-4" /></button>
      </div>
      <div className="thin-scroll h-[calc(100dvh-4rem)] overflow-y-auto p-5">{children}</div>
    </dialog>
  );
}

export function DropdownMenu({ trigger, children, align = "right", label = "Menu" }: { trigger: React.ReactNode; children: React.ReactNode; align?: "left" | "right" | "up-right"; label?: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useEffect(() => {
    if (!open) return;
    const down = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && close();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") { close(); (ref.current?.querySelector("button[aria-haspopup]") as HTMLElement | null)?.focus(); }
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        const items = [...(menu.current?.querySelectorAll<HTMLElement>("a,button") ?? [])];
        if (!items.length) return;
        e.preventDefault();
        const i = items.indexOf(document.activeElement as HTMLElement);
        items[(i + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length].focus();
      }
    };
    document.addEventListener("mousedown", down);
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("mousedown", down); document.removeEventListener("keydown", key); };
  }, [open, close]);
  return (
    <div className="relative" ref={ref}>
      <button type="button" aria-haspopup="menu" aria-label={label} aria-expanded={open} onClick={() => setOpen((o) => !o)} className="rounded-full transition-transform active:scale-95">
        {trigger}
      </button>
      <div
        ref={menu}
        role="menu"
        data-open={open}
        onClick={close}
        className={cn(
          "absolute z-50 min-w-52 rounded-card border border-zinc-200 bg-white p-1 shadow-pop transition-[opacity,transform,visibility] duration-150 ease-out",
          "data-[open=false]:invisible data-[open=false]:scale-95 data-[open=false]:opacity-0 data-[open=true]:scale-100 data-[open=true]:opacity-100",
          align === "right" && "right-0 mt-2 origin-top-right",
          align === "left" && "left-0 mt-2 origin-top-left",
          align === "up-right" && "bottom-0 left-full ml-3 origin-bottom-left",
        )}
      >
        {children}
      </div>
    </div>
  );
}
export function MenuItem({ className, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button role="menuitem" type="button" className={cn("flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950 focus-visible:bg-zinc-100 focus-visible:outline-none", className)} {...props} />;
}

export function Tooltip({ label, children, side = "top", disabled, className }: { label: string; children: React.ReactNode; side?: "top" | "right"; disabled?: boolean; className?: string }) {
  return (
    <span className={cn("group/tt relative inline-flex", className)}>
      {children}
      {!disabled && (
        <span
          role="tooltip"
          className={cn(
            "pointer-events-none absolute z-50 whitespace-nowrap rounded-md border border-zinc-200 bg-zinc-100 px-2 py-1 text-xs font-medium text-zinc-950 opacity-0 shadow-pop transition-[opacity,transform] duration-150 group-hover/tt:opacity-100 group-focus-within/tt:opacity-100",
            side === "top" && "bottom-full left-1/2 mb-1.5 -translate-x-1/2 translate-y-1 group-hover/tt:translate-y-0 group-focus-within/tt:translate-y-0",
            side === "right" && "left-full top-1/2 ml-2 -translate-x-1 -translate-y-1/2 group-hover/tt:translate-x-0 group-focus-within/tt:translate-x-0",
          )}
        >
          {label}
        </span>
      )}
    </span>
  );
}
