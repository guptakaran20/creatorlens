import { CountUp, Reveal } from "@/components/motion";
import { metrics } from "@/content/home";

/** Dark band of headline numbers that count up on entry. */
export function MetricsBand() {
  return (
    <section className="relative overflow-hidden bg-zinc-950 px-4 py-16 text-white sm:px-6 sm:py-24" aria-label="Demo directory in numbers">
      <div className="dot-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" aria-hidden />
      <dl className="relative mx-auto grid max-w-6xl grid-cols-2 gap-y-12 lg:grid-cols-4">
        {metrics.map((m, i) => (
          <Reveal key={m.label} delay={i * 90} className={`pr-4 ${i % 2 === 1 ? "border-l border-white/10 pl-6" : ""} ${i > 0 ? "lg:border-l lg:border-white/10 lg:pl-6" : "lg:pl-0"}`}>
            <dd className="font-display text-[2.5rem] tnum sm:text-6xl">
              {m.prefix}<CountUp value={m.value} duration={1400} />{m.suffix && <span className={m.suffix === "+" ? "text-lens-500" : "text-zinc-500 text-[0.5em]"}>{m.suffix}</span>}
            </dd>
            <dt className="mt-3 text-sm text-zinc-400">{m.label}</dt>
          </Reveal>
        ))}
      </dl>
    </section>
  );
}
