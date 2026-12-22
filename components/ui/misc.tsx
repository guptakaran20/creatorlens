"use client";
import { cn } from "@/lib/cn";
import { useInView } from "@/components/motion/reveal";
import { Camera, Music2, Play, Globe, Database, Info } from "lucide-react";

/** Initials fill: accent, light or glass, picked from the name so a person keeps their colour everywhere. */
const AVATAR_TONES = [
  { background: "var(--color-lens-500)", color: "var(--color-white)" },
  { background: "var(--color-lens-100)", color: "var(--color-lens-700)" },
  { background: "var(--color-zinc-100)", color: "var(--color-zinc-800)" },
  { background: "var(--color-zinc-200)", color: "var(--color-zinc-900)" },
];
export const avatarTone = (name: string) => AVATAR_TONES[[...name].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7) % AVATAR_TONES.length];

export function Avatar({ name, src, size = 36, className }: { name: string; src?: string | null; size?: number; className?: string }) {
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("");
  const style = { width: size, height: size, fontSize: size * 0.38 };
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="" style={style} className={cn("shrink-0 rounded-full object-cover ring-1 ring-black/5", className)} />;
  }
  return (
    <span
      aria-hidden
      style={{ ...style, ...avatarTone(name) }}
      className={cn("inline-flex shrink-0 items-center justify-center rounded-full font-semibold tracking-tight", className)}
    >
      {initials}
    </span>
  );
}

export type EmptyArt = "search" | "list" | "campaign" | "chart" | "report" | "generic";

/** Small monochrome line illustration; one orange accent stroke. */
export function EmptyIllustration({ kind = "generic", className }: { kind?: EmptyArt; className?: string }) {
  const g = "var(--color-zinc-300)", d = "var(--color-zinc-600)", o = "var(--color-lens-500)";
  return (
    <svg viewBox="0 0 120 80" fill="none" className={cn("h-20 w-[7.5rem]", className)} aria-hidden strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}>
      <ellipse cx="60" cy="72" rx="34" ry="3" fill="var(--color-zinc-100)" />
      {kind === "search" && (<><rect x="22" y="14" width="76" height="46" rx="6" stroke={g} /><circle cx="42" cy="32" r="6" stroke={d} /><path d="M54 30h32M54 38h20" stroke={g} /><circle cx="76" cy="50" r="9" fill="var(--color-white)" stroke={d} /><path d="M83 57l8 8" stroke={o} strokeWidth={2} /></>)}
      {kind === "list" && (<><rect x="30" y="10" width="60" height="56" rx="6" stroke={g} /><path d="M40 24h8M54 24h26M40 36h8M54 36h20M40 48h8M54 48h14" stroke={d} /><path d="M40 24l2 2 3-4" stroke={o} strokeWidth={2} /></>)}
      {kind === "campaign" && (<><rect x="14" y="14" width="26" height="46" rx="5" stroke={g} /><rect x="47" y="14" width="26" height="46" rx="5" stroke={g} /><rect x="80" y="14" width="26" height="46" rx="5" stroke={g} /><rect x="18" y="20" width="18" height="10" rx="3" stroke={d} /><rect x="51" y="20" width="18" height="10" rx="3" stroke={d} /><rect x="51" y="35" width="18" height="10" rx="3" stroke={o} strokeWidth={2} strokeDasharray="3 3" /></>)}
      {kind === "chart" && (<><path d="M20 62h80" stroke={g} /><rect x="30" y="40" width="10" height="22" rx="2" stroke={d} /><rect x="50" y="28" width="10" height="34" rx="2" stroke={d} /><rect x="70" y="16" width="10" height="46" rx="2" stroke={o} strokeWidth={2} /></>)}
      {kind === "report" && (<><rect x="32" y="8" width="52" height="60" rx="5" stroke={g} /><path d="M42 24h32M42 34h32" stroke={g} /><path d="M42 58V48M52 58V42M62 58V50M72 58V44" stroke={d} /><path d="M84 40l10-10" stroke={o} strokeWidth={2} /></>)}
      {kind === "generic" && (<><rect x="26" y="14" width="68" height="48" rx="6" stroke={g} /><circle cx="48" cy="34" r="6" stroke={d} /><path d="M62 32h22M62 40h14" stroke={g} /><path d="M26 52h68" stroke={g} strokeDasharray="2 4" /><circle cx="84" cy="52" r="3" fill={o} stroke="none" /></>)}
    </svg>
  );
}

export function EmptyState({ title, body, action, icon, art = "generic", className }: { title: string; body?: string; action?: React.ReactNode; icon?: React.ReactNode; art?: EmptyArt; className?: string }) {
  return (
    <div className={cn("animate-fade-in flex flex-col items-center justify-center rounded-card border border-dashed border-zinc-300 bg-card px-6 py-12 text-center", className)}>
      {icon ? <div className="mb-3 text-zinc-400">{icon}</div> : <EmptyIllustration kind={art} className="mb-3" />}
      <h3 className="text-[15px] font-semibold text-zinc-900">{title}</h3>
      {body && <p className="mt-1 max-w-sm text-sm text-zinc-500">{body}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Skeleton({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <div
      style={style}
      className={cn("animate-shimmer rounded-control bg-[length:200%_100%] bg-gradient-to-r from-zinc-100 via-zinc-200/70 to-zinc-100", className)}
    />
  );
}

export function ScoreRing({ score, size = 72, label }: { score: number; size?: number; label?: string }) {
  const r = (size - 10) / 2;
  const c = 2 * Math.PI * r;
  const color = score >= 75 ? "var(--color-zinc-950)" : score >= 55 ? "var(--color-lens-500)" : "var(--color-zinc-400)";
  const { ref, inView } = useInView<HTMLDivElement>("0px");
  const pct = Math.max(0, Math.min(100, score)) / 100;
  return (
    <div ref={ref} className="relative inline-flex" style={{ width: size, height: size }} role="img" aria-label={`${label ?? "Score"} ${score} out of 100`}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--color-zinc-100)" strokeWidth={5} />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={5} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={inView ? c * (1 - pct) : c}
          style={{ transition: "stroke-dashoffset 900ms cubic-bezier(0.2,0.7,0.2,1) 100ms" }}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center font-mono text-lg font-medium tnum text-zinc-900">{score}</span>
    </div>
  );
}

const platformMeta: Record<string, { icon: typeof Camera; color: string; label: string }> = {
  instagram: { icon: Camera, color: "currentColor", label: "Instagram" },
  youtube: { icon: Play, color: "currentColor", label: "YouTube" },
  tiktok: { icon: Music2, color: "currentColor", label: "TikTok" },
  website: { icon: Globe, color: "currentColor", label: "Website" },
};
export function PlatformIcon({ platform, className, withLabel }: { platform: string; className?: string; withLabel?: boolean }) {
  const m = platformMeta[platform] ?? platformMeta.website;
  const Icon = m.icon;
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-zinc-500", className)} title={m.label}>
      <Icon className="size-3.5 shrink-0" style={{ color: m.color }} strokeWidth={2} />
      {withLabel && <span className="text-sm">{m.label}</span>}
    </span>
  );
}

export function DataSourceNote({ origin = "synthetic", className }: { origin?: string; className?: string }) {
  const synthetic = origin === "synthetic";
  return (
    <p className={cn("flex items-start gap-2 rounded-control border border-dashed border-zinc-300 px-3 py-2 text-xs text-zinc-500", className)}>
      {synthetic ? <Database className="mt-0.5 size-3.5 shrink-0" /> : <Info className="mt-0.5 size-3.5 shrink-0" />}
      {synthetic
        ? "Synthetic demo data generated for illustration. Not a real person or real measurements."
        : "Collected from public sources. Audience splits are estimates, not platform-verified."}
    </p>
  );
}
