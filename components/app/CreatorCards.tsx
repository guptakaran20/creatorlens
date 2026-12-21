import Link from "next/link";
import { Camera, Globe, Music2, Play } from "lucide-react";
import { Checkbox } from "@/components/ui/form";
import { Avatar } from "@/components/ui/misc";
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

export function CreatorGridCard({ c, selected, onToggle, index = 0 }: { c: CreatorRow; selected: boolean; onToggle: () => void; index?: number }) {
  return (
    <div style={{ animationDelay: `${Math.min(index, 12) * 25}ms` }} className={cn("lift card-in rounded-card border bg-white p-4", selected ? "border-zinc-950 shadow-[0_0_0_1px_#0a0a0a]" : "border-zinc-200 hover:border-zinc-300")}>
      <div className="flex items-start justify-between gap-2">
        <CreatorIdentity c={c} href={`/app/creators/${c.id}`} size={36} />
        <Checkbox checked={selected} onChange={onToggle} aria-label={`Select ${c.name}`} className="mt-1" />
      </div>
      <dl className="mt-4 grid grid-cols-[0.9fr_0.8fr_1.6fr] gap-2 border-t border-zinc-100 pt-3">
        <div><dt className="label-mono">Followers</dt><dd className="mt-0.5 font-mono text-sm tnum">{fmtCompact(c.followers)}</dd></div>
        <div><dt className="label-mono">ER</dt><dd className="mt-0.5 font-mono text-sm tnum">{c.engagementRate.toFixed(2)}%</dd></div>
        <div><dt className="label-mono">Price</dt><dd className="mt-0.5 whitespace-nowrap font-mono text-[13px] tnum">{priceShort(c)}</dd></div>
      </dl>
      <div className="mt-3 flex items-center justify-between gap-2 text-xs text-zinc-500">
        <span className="flex min-w-0 items-center gap-1.5 truncate"><NicheCell niches={c.niches} />{c.city && <><span aria-hidden>·</span><span className="truncate">{c.city}</span></>}</span>
        <OriginBadge origin={c.dataOrigin} />
      </div>
    </div>
  );
}

/** Table chrome shared by my pages: hairline border, scrolls inside itself, optional fixed height for a sticky header. */
export function TableShell({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("overflow-auto rounded-card border border-zinc-200 bg-white", className)}>{children}</div>;
}
export const headCls = "sticky top-0 z-10 bg-zinc-50 text-xs font-medium text-zinc-500 shadow-[inset_0_-1px_0_var(--color-zinc-200)]";
export const thCls = "px-3 py-2.5 font-medium";
export const tdCls = "px-3 py-2.5";

/** Page header: title + one-line description + right-aligned actions. */
export function PageHeader({ title, description, actions, titleSlot }: { title?: string; description?: React.ReactNode; actions?: React.ReactNode; titleSlot?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
      <div className="min-w-0 basis-full sm:basis-0 sm:flex-1">
        {titleSlot ?? <h1 className="text-xl font-semibold tracking-tight text-zinc-950 sm:text-2xl">{title}</h1>}
        {description && <p className="mt-1 text-sm text-zinc-500">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
