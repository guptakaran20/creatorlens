import { cn } from "@/lib/cn";
import { Grow } from "@/components/motion/grow";

export const STAGES = ["shortlisted", "contacted", "negotiating", "confirmed", "live", "completed", "declined"] as const;
export const BOOKED_STAGES = ["confirmed", "live", "completed"];

const stageColor: Record<string, string> = {
  shortlisted: "bg-zinc-200",
  contacted: "bg-zinc-300",
  negotiating: "bg-zinc-400",
  confirmed: "bg-zinc-600",
  live: "bg-lens-500",
  completed: "bg-zinc-950",
  declined: "bg-lens-200",
};

export const fmtDate = (d: string | Date | null | undefined) =>
  d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) : null;

export function dateRange(start: string | Date | null | undefined, end: string | Date | null | undefined) {
  const s = fmtDate(start), e = fmtDate(end);
  if (s && e) return `${s} – ${e}`;
  if (s) return `From ${s}`;
  if (e) return `Until ${e}`;
  return "No dates set";
}

export function PageHeader({ title, description, actions, back, className }: { title: string; description?: string; actions?: React.ReactNode; back?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-wrap items-end justify-between gap-x-6 gap-y-3 print:hidden", className)}>
      <div className="min-w-0 basis-full sm:basis-auto">
        {back && <div className="mb-1.5 text-[13px] text-zinc-500">{back}</div>}
        <h1 className="text-[1.625rem] font-semibold leading-tight tracking-tight text-zinc-950">{title}</h1>
        {description && <p className="mt-1 max-w-xl text-sm text-zinc-500">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </div>
  );
}

/** Thin segmented bar showing how many creators sit in each pipeline stage. */
export function StageBar({ counts, className }: { counts: Record<string, number>; className?: string }) {
  const total = STAGES.reduce((s, k) => s + (counts[k] ?? 0), 0);
  const label = STAGES.filter((k) => counts[k]).map((k) => `${counts[k]} ${k}`).join(", ") || "no creators";
  return (
    <div role="img" aria-label={`Pipeline: ${label}`} title={label} className={cn("flex h-1.5 w-full gap-px overflow-hidden rounded-full bg-zinc-100", className)}>
      {total > 0 && STAGES.map((k, i) => (counts[k] ? <Grow key={k} delay={i * 60} className={stageColor[k]} style={{ flexGrow: counts[k], flexBasis: 0 }} /> : null))}
    </div>
  );
}

export function StageLegend({ className }: { className?: string }) {
  return (
    <ul className={cn("flex flex-wrap gap-x-3 gap-y-1 text-xs text-zinc-500", className)}>
      {STAGES.map((k) => (
        <li key={k} className="inline-flex items-center gap-1.5 capitalize"><span className={cn("size-2 rounded-[2px]", stageColor[k])} />{k}</li>
      ))}
    </ul>
  );
}

/** Thin spend meter: committed against total budget. */
export function Meter({ value, max, className }: { value: number; max: number; className?: string }) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  const over = max > 0 && value > max;
  return (
    <div role="meter" aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} className={cn("h-1.5 w-full overflow-hidden rounded-full bg-zinc-100", className)}>
      <Grow className={cn("h-full", over ? "bg-lens-500" : "bg-zinc-950")} style={{ width: `${pct}%` }} />
    </div>
  );
}

export function SectionTitle({ children, hint, className }: { children: React.ReactNode; hint?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("mb-3 flex items-baseline justify-between gap-3", className)}>
      <h2 className="text-sm font-semibold text-zinc-900">{children}</h2>
      {hint && <span className="text-xs text-zinc-500">{hint}</span>}
    </div>
  );
}

export const thead = "border-b border-zinc-200 bg-zinc-50/60 text-xs font-normal normal-case text-zinc-500";
