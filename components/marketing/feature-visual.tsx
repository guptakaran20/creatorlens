import { AiFragment, DiscoveryFragment, GrowthChart, KanbanMini, ReportStrip } from "./fragments";

const map: Record<string, React.ComponentType<{ dark?: boolean }>> = {
  discovery: DiscoveryFragment,
  analytics: GrowthChart,
  campaigns: KanbanMini,
  reporting: ReportStrip,
  ai: AiFragment,
};

/** Dark hero panel with the live UI fragment that belongs to a feature. */
export function FeatureVisual({ slug, label }: { slug: string; label: string }) {
  const Frag = map[slug] ?? DiscoveryFragment;
  return (
    <div className="grain relative overflow-hidden rounded-hero border border-zinc-800 bg-zinc-950 p-6 text-white sm:p-8">
      <div className="dot-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_70%)]" aria-hidden />
      <div className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full bg-[radial-gradient(closest-side,rgba(255,77,0,0.22),transparent)]" aria-hidden />
      <div className="relative">
        <p className="label-mono mb-6 flex items-center gap-2 !text-zinc-400"><span className="relative flex size-1.5"><span className="animate-ring absolute inset-0 rounded-full bg-lens-500" /><span className="relative size-1.5 rounded-full bg-lens-500" /></span>{label} · live preview, sample data</p>
        <div aria-hidden className="min-h-[14rem]"><Frag dark /></div>
      </div>
    </div>
  );
}
