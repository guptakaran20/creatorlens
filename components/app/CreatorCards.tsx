import Link from "next/link";
import { ArrowUpRight, Camera, Check, Globe, Music2, Play, Plus } from "lucide-react";
import { Avatar, avatarTone } from "@/components/ui/misc";
import { PublicSourceBadge, SyntheticBadge } from "@/components/ui/badge";
import { cn } from "@/lib/cn";
import { fmtCompact, fmtPriceRange, fmtRupees } from "@/lib/format";

export type CreatorRow = {
  id: string; handle: string; name: string; platform: string; city: string; niches: string; followers: number;
  engagementRate: number; priceMin: number; priceMax: number; avatarUrl: string | null; dataOrigin: string; contactEmail: string | null;
};

/** Full range for detail views ("₹21,000 – ₹23,500"). */
export const price = (c: Pick<CreatorRow, "priceMin" | "priceMax">) => (c.priceMax === 0 ? "On request" : `${fmtRupees(c.priceMin)} – ${fmtRupees(c.priceMax)}`);
/** Compact range for tables ("₹21–23.5k"). */
export const priceShort = (c: Pick<CreatorRow, "priceMin" | "priceMax">) => fmtPriceRange(c.priceMin, c.priceMax);
export const OriginBadge = ({ origin }: { origin: string }) => (origin === "synthetic" ? <SyntheticBadge /> : <PublicSourceBadge />);
export const nicheList = (niches: string) => niches.split(",").map((n) => n.trim()).filter(Boolean);

const PLATFORM_ICON = { instagram: Camera, youtube: Play, tiktok: Music2, website: Globe } as const;
const PLATFORM_LABEL: Record<string, string> = { instagram: "Instagram", youtube: "YouTube", tiktok: "TikTok", website: "Website" };

/** Plain icon + label; no tinted tile. */
export function PlatformTag({ platform, label, className }: { platform: string; label?: boolean; className?: string }) {
  const Icon = PLATFORM_ICON[platform as keyof typeof PLATFORM_ICON] ?? Globe;
  return (
    <span className={cn("inline-flex items-center gap-1 text-zinc-500", className)} title={PLATFORM_LABEL[platform] ?? platform}>
      <Icon className="size-3 shrink-0" strokeWidth={2} />
      {label && <span>{PLATFORM_LABEL[platform] ?? platform}</span>}
    </span>
  );
}

/** First niche plus a "+n" count, single line. */
export function NicheCell({ niches, className }: { niches: string; className?: string }) {
  const list = nicheList(niches);
  if (!list.length) return <span className="text-zinc-400">-</span>;
  return (
    <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap", className)} title={list.join(", ")}>
      <span className="capitalize text-zinc-700">{list[0]}</span>
      {list.length > 1 && <span className="font-mono text-[11px] text-zinc-400 tnum">+{list.length - 1}</span>}
    </span>
  );
}

export function CreatorIdentity({ c, href, size = 32 }: { c: CreatorRow; href: string; size?: number }) {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <Avatar name={c.name} src={c.avatarUrl} size={size} />
      <div className="min-w-0">
        <Link href={href} className="block truncate text-[13.5px] font-medium leading-tight text-zinc-900 transition-colors hover:text-lens-600">{c.name}</Link>
        <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs leading-tight text-zinc-500"><PlatformTag platform={c.platform} />@{c.handle}</p>
      </div>
    </div>
  );
}

const initialsOf = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("");

/** Poster card: a big initials cover in the creator's colour, then the numbers that matter. */
export function CreatorGridCard({ c, selected, onToggle, index = 0 }: { c: CreatorRow; selected: boolean; onToggle: () => void; index?: number }) {
  const tone = avatarTone(c.name);
  return (
    <article
      style={{ animationDelay: `${Math.min(index, 12) * 25}ms` }}
      className={cn("card-in glass group flex flex-col overflow-hidden rounded-[26px] border transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5", selected ? "border-lens-500 shadow-[0_0_0_1px_var(--color-lens-500)]" : "hover:border-zinc-300")}
    >
      <div aria-hidden style={tone.background === "var(--color-zinc-100)" ? { background: "var(--color-zinc-100)", color: "var(--color-lens-500)" } : tone} className="relative flex h-28 items-end overflow-hidden px-4 font-display text-[6.5rem] font-extrabold leading-[0.8] tracking-[-0.04em]">
        <span className="translate-y-1.5 transition-transform duration-300 group-hover:translate-y-0">{initialsOf(c.name)}</span>
        <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-appbg px-2.5 py-1 font-sans text-xs font-semibold leading-none tracking-normal text-zinc-950">
          <PlatformTag platform={c.platform} className="text-zinc-950" />{PLATFORM_LABEL[c.platform] ?? c.platform}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="min-w-0">
          <Link href={`/app/creators/${c.id}`} className="block truncate font-display text-lg font-bold transition-colors hover:text-lens-500">{c.name}</Link>
          <p className="truncate text-[13px] text-zinc-500">@{c.handle}{c.city && ` · ${c.city}`}</p>
        </div>
        <dl className="grid grid-cols-[0.9fr_0.8fr_1.4fr] gap-2 rounded-2xl bg-appbg/70 px-3 py-2.5">
          <div><dt className="text-[11px] text-zinc-500">Followers</dt><dd className="text-sm font-semibold tnum">{fmtCompact(c.followers)}</dd></div>
          <div><dt className="text-[11px] text-zinc-500">ER</dt><dd className={cn("text-sm font-semibold tnum", c.engagementRate >= 4 && "text-lens-500")}>{c.engagementRate.toFixed(1)}%</dd></div>
          <div className="min-w-0"><dt className="text-[11px] text-zinc-500">Price</dt><dd className="truncate text-sm font-semibold tnum">{priceShort(c)}</dd></div>
        </dl>
        <div className="flex items-center justify-between gap-2 text-xs text-zinc-500">
          <NicheCell niches={c.niches} />
          <OriginBadge origin={c.dataOrigin} />
        </div>
        <div className="mt-auto flex gap-2">
          <button
            type="button"
            onClick={onToggle}
            aria-pressed={selected}
            aria-label={`${selected ? "Remove" : "Add"} ${c.name} ${selected ? "from" : "to"} tray`}
            className={cn("inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl text-[13px] font-semibold transition-[background-color,transform] active:scale-[0.97]", selected ? "bg-lens-500 text-white" : "border border-zinc-200 bg-zinc-100 text-zinc-950 hover:bg-zinc-200")}
          >
            {selected ? <><Check className="size-4" strokeWidth={2.5} />In tray</> : <><Plus className="size-4" strokeWidth={2.5} />Add to tray</>}
          </button>
          <Link href={`/app/creators/${c.id}`} aria-label={`Open ${c.name}`} className="grid size-10 place-items-center rounded-xl border border-zinc-200 text-zinc-700 transition-colors hover:border-zinc-300 hover:text-zinc-950"><ArrowUpRight className="size-4" /></Link>
        </div>
      </div>
    </article>
  );
}

/** Table chrome shared by my pages: hairline border, scrolls inside itself, optional fixed height for a sticky header. */
export function TableShell({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("overflow-auto rounded-card border border-zinc-200 bg-card", className)}>{children}</div>;
}
export const headCls = "sticky top-0 z-10 bg-zinc-50 text-xs font-medium text-zinc-500 shadow-[inset_0_-1px_0_var(--color-zinc-200)]";
export const thCls = "px-3 py-2.5 font-medium";
export const tdCls = "px-3 py-2.5";

/** Page header: title + one-line description + right-aligned actions. */
export function PageHeader({ title, description, actions, titleSlot }: { title?: string; description?: React.ReactNode; actions?: React.ReactNode; titleSlot?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
      <div className="min-w-0 basis-full sm:basis-0 sm:flex-1">
        {titleSlot ?? <h1 className="font-display text-[1.75rem] text-zinc-950 sm:text-[2.25rem]">{title}</h1>}
        {description && <p className="mt-1 text-sm text-zinc-500">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
