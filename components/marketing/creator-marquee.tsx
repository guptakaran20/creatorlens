import { Marquee } from "@/components/motion";
import { sampleCreators } from "@/content/home";

const initials = (n: string) => n.split(" ").map((x) => x[0]).join("");

function CreatorChip({ c }: { c: (typeof sampleCreators)[number] }) {
  return (
    <div className="flex w-64 shrink-0 items-center gap-3 rounded-card border border-zinc-200 bg-white p-3 transition-colors duration-200 hover:border-zinc-900">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-zinc-950 font-mono text-xs text-white">{initials(c.name)}</span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium leading-tight">{c.name}</p>
        <p className="truncate text-xs text-zinc-500">{c.niche} · {c.city}</p>
      </div>
      <div className="text-right font-mono text-xs leading-tight tnum">
        <p className="text-zinc-950">{c.followers}</p>
        <p className="text-lens-600">{c.er}</p>
      </div>
    </div>
  );
}

/** Two rows of compact creator cards drifting in opposite directions. Decorative sample data. */
export function CreatorMarquee() {
  const half = Math.ceil(sampleCreators.length / 2);
  const a = sampleCreators.slice(0, half), b = sampleCreators.slice(half);
  return (
    <section aria-label="Sample creators from the demo directory" className="overflow-hidden border-b border-zinc-200 bg-zinc-50 py-10 sm:py-14">
      <p className="label-mono mb-6 px-4 text-center">A look inside the directory · synthetic sample creators</p>
      <div className="space-y-4" aria-hidden>
        <Marquee speed={60}>{a.map((c) => <CreatorChip key={c.name} c={c} />)}</Marquee>
        <Marquee speed={70} reverse>{b.map((c) => <CreatorChip key={c.name} c={c} />)}</Marquee>
      </div>
    </section>
  );
}
