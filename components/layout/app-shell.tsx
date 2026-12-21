"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BarChart3, Building2, ChevronLeft, FileText, GitCompare, Home, ListChecks, Megaphone, Menu, Search, Settings, Sparkles, Upload, LogOut } from "lucide-react";
import { cn } from "@/lib/cn";
import { Wordmark, LogoMark } from "@/components/ui/logo";
import { Avatar } from "@/components/ui/misc";
import { DropdownMenu, MenuItem, Sheet, Tooltip } from "@/components/ui/overlay";
import { CommandPalette } from "./command-palette";
import { NavProgress } from "./nav-progress";

const NAV = [
  { href: "/app", label: "Home", icon: Home },
  { href: "/app/discover", label: "Discover", icon: Search },
  { href: "/app/ai", label: "AI Search", icon: Sparkles },
  { href: "/app/lists", label: "Lists", icon: ListChecks },
  { href: "/app/campaigns", label: "Campaigns", icon: Megaphone },
  { href: "/app/compare", label: "Compare", icon: GitCompare },
  { href: "/app/reports", label: "Reports", icon: FileText },
  { href: "/app/settings", label: "Settings", icon: Settings },
  { href: "/app/import", label: "Data Import", icon: Upload },
];

const isActive = (href: string, path: string) => (href === "/app" ? path === "/app" : path.startsWith(href));

function NavList({ collapsed, onNavigate }: { collapsed?: boolean; onNavigate?: () => void }) {
  const path = usePathname();
  const idx = NAV.findIndex((n) => isActive(n.href, path));
  return (
    <nav className="relative flex flex-col gap-0.5 px-3" aria-label="Main">
      {/* Sliding active pill: items are 36px tall with a 2px gap */}
      <span
        aria-hidden
        className="absolute left-3 right-3 top-0 h-9 rounded-control bg-zinc-950 shadow-[0_1px_2px_rgb(0_0_0/0.2)] transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)]"
        style={{ transform: `translateY(${Math.max(idx, 0) * 38}px)`, opacity: idx < 0 ? 0 : 1 }}
      >
        <span className="absolute left-0 top-2.5 h-4 w-[3px] rounded-r-full bg-lens-500" />
      </span>
      {NAV.map(({ href, label, icon: Icon }) => {
        const active = isActive(href, path);
        return (
          <Tooltip key={href} label={label} side="right" disabled={!collapsed} className="w-full">
            <Link
              href={href}
              onClick={onNavigate}
              aria-label={collapsed ? label : undefined}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative flex h-9 w-full items-center gap-3 overflow-hidden whitespace-nowrap rounded-control px-3 text-sm transition-colors duration-200",
                active ? "font-medium text-white" : "text-zinc-600 hover:bg-zinc-200/60 hover:text-zinc-950",
              )}
            >
              <Icon className={cn("size-4 shrink-0 transition-transform duration-200", !active && "group-hover/tt:scale-110")} strokeWidth={1.75} />
              <span className={cn("transition-opacity duration-200", collapsed && "opacity-0")}>{label}</span>
            </Link>
          </Tooltip>
        );
      })}
    </nav>
  );
}

export function AppShell({ user, orgName, onLogout, children }: { user: { name: string; email: string }; orgName: string; onLogout: () => Promise<void>; children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [palette, setPalette] = useState(false);
  const [pk, setPk] = useState(0); // remount the palette on each open so its query resets
  const path = usePathname();

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setPalette((p) => { if (!p) setPk((k) => k + 1); return !p; }); }
    };
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, []);

  return (
    <div className="flex min-h-dvh bg-appbg">
      <NavProgress />
      <aside className={cn("sticky top-0 hidden h-dvh shrink-0 flex-col border-r border-zinc-200 bg-paper py-4 transition-[width] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] lg:flex", collapsed ? "w-16" : "w-60")}>
        <div className="mb-5 flex h-8 items-center overflow-hidden px-5">
          <Link href="/app" aria-label="CreatorLens home" className="shrink-0">{collapsed ? <LogoMark /> : <Wordmark />}</Link>
        </div>
        <NavList collapsed={collapsed} />
        <div className="mt-auto px-3">
          <Tooltip label="Expand sidebar" side="right" disabled={!collapsed} className="w-full">
            <button
              onClick={() => setCollapsed((c) => !c)}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="flex h-9 w-full items-center gap-3 overflow-hidden whitespace-nowrap rounded-control px-3 text-sm text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900"
            >
              <ChevronLeft className={cn("size-4 shrink-0 transition-transform duration-300", collapsed && "rotate-180")} />
              <span className={cn("transition-opacity duration-200", collapsed && "opacity-0")}>Collapse</span>
            </button>
          </Tooltip>
        </div>
      </aside>

      <Sheet open={mobileOpen} onClose={() => setMobileOpen(false)} title="Menu" side="left">
        <div className="-mx-5 -my-2"><NavList onNavigate={() => setMobileOpen(false)} /></div>
      </Sheet>
      <CommandPalette key={pk} open={palette} onClose={() => setPalette(false)} nav={NAV} />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-zinc-200 bg-white/80 px-4 backdrop-blur-md sm:px-6">
          <button className="rounded-md p-2 text-zinc-600 transition-colors hover:bg-zinc-100 lg:hidden" aria-label="Open menu" onClick={() => setMobileOpen(true)}>
            <Menu className="size-5" />
          </button>
          <button
            type="button"
            onClick={() => { setPk((k) => k + 1); setPalette(true); }}
            aria-label="Search creators or jump to a page"
            className="group flex h-9 max-w-md flex-1 items-center gap-2.5 rounded-control border border-zinc-200 bg-zinc-50 px-3 text-left text-sm text-zinc-400 transition-[border-color,background-color,box-shadow] hover:border-zinc-300 hover:bg-white hover:shadow-[0_1px_2px_rgb(0_0_0/0.05)]"
          >
            <Search className="size-4 shrink-0" />
            <span className="min-w-0 flex-1 truncate">Search creators or jump to…</span>
            <span className="hidden items-center gap-0.5 sm:flex"><span className="kbd">⌘</span><span className="kbd">K</span></span>
          </button>
          <div className="ml-auto flex items-center gap-2">
            <span className="hidden items-center gap-2 rounded-control border border-zinc-200 bg-white px-3 py-1.5 text-sm text-zinc-700 sm:inline-flex">
              <Building2 className="size-4 text-zinc-400" />{orgName}
            </span>
            <DropdownMenu label="Account menu" trigger={<Avatar name={user.name} size={34} />}>
              <div className="px-3 py-2 text-sm"><p className="font-medium">{user.name}</p><p className="text-xs text-zinc-500">{user.email}</p></div>
              <div className="my-1 h-px bg-zinc-100" />
              <Link role="menuitem" href="/app/settings" className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-zinc-700 transition-colors hover:bg-zinc-100 focus-visible:bg-zinc-100 focus-visible:outline-none"><Settings className="size-4" />Settings</Link>
              <Link role="menuitem" href="/app/reports" className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-zinc-700 transition-colors hover:bg-zinc-100 focus-visible:bg-zinc-100 focus-visible:outline-none"><BarChart3 className="size-4" />Reports</Link>
              <MenuItem onClick={() => onLogout()}><LogOut className="size-4" />Log out</MenuItem>
            </DropdownMenu>
          </div>
        </header>
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
          <div key={path} className="page-in">{children}</div>
        </main>
      </div>
    </div>
  );
}
