"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { Wordmark } from "@/components/ui/logo";
import { ButtonLink } from "@/components/ui/button";
import { cn } from "@/lib/cn";

const links = [
  { href: "/features", label: "Product" },
  { href: "/pricing", label: "Pricing" },
  { href: "/creators", label: "Creators" },
  { href: "/tools", label: "Free tools" },
  { href: "/blog", label: "Blog" },
];

export function MarketingNav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [open]);
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className={cn("sticky top-0 z-40 border-b backdrop-blur-md transition-[background-color,border-color,box-shadow] duration-300", scrolled || open ? "border-zinc-200 bg-white/90 shadow-[0_8px_24px_-16px_rgba(0,0,0,0.18)]" : "border-transparent bg-white/70")}>
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" aria-label="CreatorLens home" onClick={() => setOpen(false)}><Wordmark /></Link>
        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          {links.map((l) => {
            const active = isActive(l.href);
            return (
              <Link key={l.href} href={l.href} aria-current={active ? "page" : undefined} className={cn("group relative rounded-control px-3 py-2 text-sm transition-colors duration-200", active ? "text-zinc-950" : "text-zinc-600 hover:text-zinc-950")}>
                {l.label}
                <span aria-hidden className={cn("absolute inset-x-3 -bottom-px h-0.5 origin-left rounded-full bg-lens-500 transition-transform duration-300 ease-out", active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100 group-hover:bg-zinc-300")} />
              </Link>
            );
          })}
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          <ButtonLink href="/login" variant="ghost" size="sm">Log in</ButtonLink>
          <ButtonLink href="/login" size="sm">Try the demo</ButtonLink>
        </div>
        <button className="relative size-10 rounded-md text-zinc-700 transition-colors hover:bg-zinc-100 md:hidden" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen((o) => !o)}>
          <Menu className={cn("absolute left-2.5 top-2.5 size-5 transition-[opacity,transform] duration-200", open ? "rotate-90 scale-75 opacity-0" : "opacity-100")} />
          <X className={cn("absolute left-2.5 top-2.5 size-5 transition-[opacity,transform] duration-200", open ? "opacity-100" : "-rotate-90 scale-75 opacity-0")} />
        </button>
      </div>
      <div id="mobile-menu" className={cn("grid transition-[grid-template-rows,visibility] duration-300 ease-out md:hidden", open ? "visible grid-rows-[1fr]" : "invisible grid-rows-[0fr]")} inert={!open}>
        <div className="overflow-hidden">
          <div className="border-t border-zinc-200 px-4 pb-4">
            <nav className="flex flex-col py-2" aria-label="Mobile">
              {links.map((l, i) => (
                <Link key={l.href} href={l.href} onClick={() => setOpen(false)} aria-current={isActive(l.href) ? "page" : undefined}
                  className={cn("flex items-center justify-between rounded-control px-3 py-3 text-base font-medium transition-[opacity,transform,background-color] duration-300 hover:bg-zinc-100", open ? "translate-y-0 opacity-100" : "-translate-y-1 opacity-0", isActive(l.href) ? "text-zinc-950" : "text-zinc-700")}
                  style={{ transitionDelay: open ? `${60 + i * 40}ms` : "0ms" }}>
                  {l.label}{isActive(l.href) && <span className="size-1.5 rounded-full bg-lens-500" aria-hidden />}
                </Link>
              ))}
            </nav>
            <div className="grid grid-cols-2 gap-2 pt-2">
              <ButtonLink href="/login" variant="secondary" onClick={() => setOpen(false)}>Log in</ButtonLink>
              <ButtonLink href="/login" onClick={() => setOpen(false)}>Try the demo</ButtonLink>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
