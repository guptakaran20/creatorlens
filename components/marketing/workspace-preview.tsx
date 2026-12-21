import { CountUp, Reveal } from "@/components/motion";
import { GrowthChart, KanbanMini } from "./fragments";

const facts: { label: string; value: number; suffix?: string }[] = [
  { label: "synthetic creators", value: 2000 },
  { label: "campaigns, with logged posts", value: 3 },
  { label: "shareable report", value: 1 },
];

/** Dark preview of the workspace shown behind the login form. Decorative; sample data. */
export function WorkspacePreview() {
  return (
    <div className="grain relative flex h-full min-h-[28rem] flex-col justify-center overflow-hidden bg-zinc-950 px-5 py-12 text-white sm:px-10 lg:px-14">
      <div className="dot-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black,transparent_80%)]" aria-hidden />
      <div className="pointer-events-none absolute -right-32 -top-32 size-[28rem] rounded-full bg-[radial-gradient(closest-side,rgba(255,77,0,0.2),transparent)]" aria-hidden />
      <div className="relative mx-auto w-full max-w-xl">
        <Reveal variant="fade"><p className="label-mono mb-5 !text-zinc-400">What you are about to open</p></Reveal>
        <Reveal variant="scale" delay={100}>
          <div aria-hidden className="overflow-hidden rounded-card border border-white/10 bg-zinc-900/80 backdrop-blur">
            <div className="flex items-center gap-1.5 border-b border-white/10 px-4 py-2.5">
              <span className="size-2 rounded-full bg-white/15" /><span className="size-2 rounded-full bg-white/15" /><span className="size-2 rounded-full bg-white/15" />
              <span className="label-mono ml-3 !text-zinc-500">Monsoon skincare · campaign overview</span>
            </div>
            <div className="space-y-6 p-5">
              <GrowthChart dark />
              <div className="border-t border-white/10 pt-5">
                <p className="label-mono mb-3 !text-zinc-500">Pipeline</p>
                <KanbanMini dark />
              </div>
            </div>
          </div>
        </Reveal>
        <dl className="mt-8 grid grid-cols-3 gap-4">
          {facts.map((f, i) => (
            <Reveal key={f.label} delay={300 + i * 100}>
              <dd className="font-mono text-2xl tnum sm:text-3xl"><CountUp value={f.value} duration={1200} />{f.value === 2000 && <span className="text-lens-500">+</span>}</dd>
              <dt className="mt-1 text-xs leading-snug text-zinc-400">{f.label}</dt>
            </Reveal>
          ))}
        </dl>
        <p className="label-mono mt-8 !text-zinc-500">Illustrative sample data. Nothing here is a real campaign.</p>
      </div>
    </div>
  );
}
