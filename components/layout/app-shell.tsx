"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { BarChart3, FileText, GitCompare, Home, Keyboard, ListChecks, LogOut, Megaphone, Menu, Search, Settings, Sparkles, Upload } from "lucide-react";
import { cn } from "@/lib/cn";
import { Wordmark, LogoMark } from "@/components/ui/logo";
import { Avatar } from "@/components/ui/misc";
import { DropdownMenu, MenuItem, Sheet, Tooltip } from "@/components/ui/overlay";
import { CommandPalette } from "./command-palette";
import { NavProgress } from "./nav-progress";
import { ShortcutsDialog, useShortcuts } from "./shortcuts";

const NAV = [
  { href: "/app", label: "Home", icon: Home, key: "h" },
  { href: "/app/discover", label: "Discover", icon: Search, key: "d" },
  { href: "/app/ai", label: "AI Search", icon: Sparkles, key: "a" },
  { href: "/app/lists", label: "Lists", icon: ListChecks, key: "l" },
  { href: "/app/campaigns", label: "Campaigns", icon: Megaphone, key: "c" },
  { href: "/app/compare", label: "Compare", icon: GitCompare, key: "o" },
  { href: "/app/reports", label: "Reports", icon: FileText, key: "r" },
  { href: "/app/settings", label: "Settings", icon: Settings, key: "s" },
  { href: "/app/import", label: "Data Import", icon: Upload, key: "i" },
];

const isActive = (href: string, path: string) => (href === "/app" ? path === "/app" : path.startsWith(href));

/** Desktop: a slim icon rail. Labels live in tooltips; the active page is a light tile. */
function Rail({ onSearch }: { onSearch: () => void }) {
  const path = usePathname();
  return (
    <nav className="flex flex-col items-center gap-1" aria-label="Main">
      <Tooltip label="Search  ⌘K" side="right">
        <button
          type="button"
          onClick={onSearch}
          aria-label="Search creators or jump to a page"
          className="mb-3 grid size-11 place-items-center rounded-2xl border border-zinc-200 text-zinc-600 transition-colors hover:border-zinc-300 hover:text-zinc-950"
        >
          <Search className="size-[18px]" strokeWidth={1.9} />
        </button>
      </Tooltip>
      {NAV.map(({ href, label, icon: Icon }) => {
        const active = isActive(href, path);
        return (
          <Tooltip key={href} label={label} side="right">
            <Link
              href={href}
              aria-label={label}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative grid size-11 place-items-center rounded-2xl transition-[background-color,color,transform] duration-200 active:scale-95",
                active ? "bg-lens-100 text-lens-700" : "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-950",
              )}
            >
              {active && <span aria-hidden className="absolute -left-4 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-lens-500" />}
              <Icon className="size-[19px]" strokeWidth={1.9} />
            </Link>
          </Tooltip>
        );
      })}
    </nav>
  );
}

/** Mobile sheet: icons with labels. */
function SheetNav({ onNavigate }: { onNavigate: () => void }) {
  const path = usePathname();
  return (
    <nav className="flex flex-col gap-1" aria-label="Main">
      {NAV.map(({ href, label, icon: Icon }) => {
        const active = isActive(href, path);
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn("flex h-11 items-center gap-3 rounded-2xl px-3.5 text-[15px] transition-colors", active ? "bg-lens-100 font-medium text-lens-700" : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950")}
          >
            <Icon className="size-[18px]" strokeWidth={1.9} />{label}
          </Link>
        );
      })}
    </nav>
  );
}

function AccountMenu({ user, orgName, onLogout, onHelp, align }: { user: { name: string; email: string }; orgName: string; onLogout: () => Promise<void>; onHelp: () => void; align: "right" | "up-right" }) {
  const item = "flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-zinc-700 transition-colors hover:bg-zinc-100 focus-visible:bg-zinc-100 focus-visible:outline-none";
  return (
    <DropdownMenu label="Account menu" align={align} trigger={<Avatar name={user.name} size={40} />}>
      <div className="px-3 py-2.5">
        <p className="label-mono">Workspace</p>
        <p className="font-display text-[15px] font-bold">{orgName}</p>
        <p className="mt-1.5 text-sm">{user.name}</p>
        <p className="text-xs text-zinc-500">{user.email}</p>
      </div>
      <div className="my-1 h-px bg-zinc-200" />
      <Link role="menuitem" href="/app/settings" className={item}><Settings className="size-4" />Settings</Link>
      <Link role="menuitem" href="/app/reports" className={item}><BarChart3 className="size-4" />Reports</Link>
      <MenuItem onClick={onHelp} className="rounded-xl"><Keyboard className="size-4" />Keyboard shortcuts<span className="kbd ml-auto">?</span></MenuItem>
      <MenuItem onClick={() => onLogout()} className="rounded-xl"><LogOut className="size-4" />Log out</MenuItem>
    </DropdownMenu>
  );
}

export function AppShell({ user, orgName, onLogout, children }: { user: { name: string; email: string }; orgName: string; onLogout: () => Promise<void>; children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [palette, setPalette] = useState(false);
  const [pk, setPk] = useState(0); // remount the palette on each open so its query resets
  const [help, setHelp] = useState(false);
  const path = usePathname();
  const openPalette = useCallback(() => { setPk((k) => k + 1); setPalette(true); }, []);
  const openHelp = useCallback(() => setHelp(true), []);
  useShortcuts({ nav: NAV, onSearch: openPalette, onHelp: openHelp });

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setPalette((p) => { if (!p) setPk((k) => k + 1); return !p; }); }
    };
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, []);

  return (
    <div data-app-root data-theme="lavender" className="flex min-h-dvh">
      <NavProgress />
      <aside className="sticky top-0 z-40 hidden h-dvh w-[76px] shrink-0 flex-col items-center border-r border-zinc-200/70 py-5 lg:flex">
        <Link href="/app" aria-label="CreatorLens home" className="mb-5 transition-transform active:scale-95"><LogoMark app className="size-10" /></Link>
        <Rail onSearch={openPalette} />
        <div className="mt-auto">
          <AccountMenu user={user} orgName={orgName} onLogout={onLogout} onHelp={openHelp} align="up-right" />
        </div>
      </aside>

      <Sheet open={mobileOpen} onClose={() => setMobileOpen(false)} title="Menu" side="left">
        <SheetNav onNavigate={() => setMobileOpen(false)} />
      </Sheet>
      <CommandPalette key={pk} open={palette} onClose={() => setPalette(false)} nav={NAV} />
      <ShortcutsDialog open={help} onClose={() => setHelp(false)} nav={NAV} />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b border-zinc-200/70 bg-appbg/80 px-4 backdrop-blur-md sm:px-6 lg:hidden">
          <button className="grid size-10 place-items-center rounded-xl text-zinc-600 transition-colors hover:bg-zinc-100" aria-label="Open menu" onClick={() => setMobileOpen(true)}>
            <Menu className="size-5" />
          </button>
          <Link href="/app" aria-label="CreatorLens home"><Wordmark app /></Link>
          <div className="ml-auto flex items-center gap-2">
            <button type="button" onClick={openPalette} aria-label="Search creators or jump to a page" className="grid size-10 place-items-center rounded-xl border border-zinc-200 text-zinc-600 transition-colors hover:text-zinc-950">
              <Search className="size-[18px]" />
            </button>
            <AccountMenu user={user} orgName={orgName} onLogout={onLogout} onHelp={openHelp} align="right" />
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-8 sm:py-9">
          <div key={path} className="page-in">{children}</div>
        </main>
      </div>
    </div>
  );
}
