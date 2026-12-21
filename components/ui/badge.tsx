import { cn } from "@/lib/cn";
import { Sparkles } from "lucide-react";

type Tone = "neutral" | "niche" | "success" | "warning" | "danger" | "ai" | "synthetic" | "public";
const tones: Record<Tone, string> = {
  neutral: "border-zinc-200 bg-zinc-50 text-zinc-600",
  niche: "border-zinc-200 bg-white text-zinc-700 capitalize",
  success: "border-green-200 bg-green-50 text-green-700",
  warning: "border-amber-200 bg-amber-50 text-amber-800",
  danger: "border-red-200 bg-red-50 text-red-700",
  ai: "border-zinc-800 bg-zinc-900 text-white",
  synthetic: "border-dashed border-zinc-300 bg-transparent text-zinc-500",
  public: "border-zinc-300 bg-white text-zinc-700",
};

export function Badge({ tone = "neutral", className, ...props }: { tone?: Tone } & React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn("inline-flex items-center gap-1 whitespace-nowrap rounded-[4px] border px-1.5 py-px text-[11.5px] font-medium leading-[18px]", tones[tone], className)}
      {...props}
    />
  );
}

export const NicheBadge = ({ niche }: { niche: string }) => <Badge tone="niche">{niche}</Badge>;
export const SyntheticBadge = () => (
  <Badge tone="synthetic" title="Generated test data, not a real creator">Synthetic</Badge>
);
export const PublicSourceBadge = () => (
  <Badge tone="public" title="Collected from a public source">Public source</Badge>
);
export const AiBadge = ({ source = "ai" }: { source?: "ai" | "heuristic" }) =>
  source === "ai" ? (
    <Badge tone="ai"><Sparkles className="size-3" />AI</Badge>
  ) : (
    <Badge tone="neutral">Rule-based</Badge>
  );

const statusTone: Record<string, Tone> = {
  shortlisted: "neutral", contacted: "niche", negotiating: "warning", confirmed: "success",
  live: "ai", completed: "success", declined: "danger", active: "success", draft: "neutral", done: "success",
};
export const StatusBadge = ({ status }: { status: string }) => (
  <Badge tone={statusTone[status] ?? "neutral"} className="capitalize">{status}</Badge>
);
