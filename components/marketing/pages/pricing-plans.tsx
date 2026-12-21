"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/motion";
import { fmtNum } from "@/lib/format";
import { cn } from "@/lib/cn";

export type PlanData = {
  name: string;
  monthly: number | null;
  cadence: string;
  blurb: string;
  cta: string;
  highlight: boolean;
  points: string[];
};

const ANNUAL_MONTHS_PAID = 10; // annual billing = 2 months free

/** Tweens between numeric values (~450ms ease-out). Static under reduced motion. */
function AnimatedNumber({ value }: { value: number }) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = performance.now();
    const a = from.current;
    let raf = 0;
    const tick = (t: number) => {
      const p = reduce ? 1 : Math.min(1, (t - start) / 450);
      const v = a + (value - a) * (1 - Math.pow(1 - p, 3));
      from.current = v;
      setShown(v);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <>{fmtNum(Math.round(shown))}</>;
}

export function PricingPlans({ plans }: { plans: PlanData[] }) {
  const [annual, setAnnual] = useState(false);
  return (
    <div>
      <div className="mb-10 flex flex-wrap items-center gap-4">
        <div role="group" aria-label="Billing period" className="relative inline-grid grid-cols-2 rounded-full border border-zinc-300 bg-zinc-100 p-1 text-sm font-medium">
          <span aria-hidden className="absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-full bg-zinc-950 transition-transform duration-300 ease-[cubic-bezier(0.2,0.7,0.2,1)]" style={{ transform: annual ? "translateX(100%)" : "none" }} />
          {(["Monthly", "Annual"] as const).map((l) => {
            const on = (l === "Annual") === annual;
            return (
              <button key={l} type="button" aria-pressed={on} onClick={() => setAnnual(l === "Annual")} className={cn("relative z-10 rounded-full px-5 py-1.5 transition-colors duration-300", on ? "text-white" : "text-zinc-600 hover:text-zinc-900")}>{l}</button>
            );
          })}
        </div>
        <span className={cn("label-mono rounded-full border px-2.5 py-1 transition-colors duration-300", annual ? "border-lens-500 bg-lens-50 !text-lens-600" : "border-zinc-200")}>2 months free on annual</span>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {plans.map((p, i) => {
          const dark = p.highlight;
          const perMonth = p.monthly === null ? null : annual ? Math.round((p.monthly * ANNUAL_MONTHS_PAID) / 12) : p.monthly;
          return (
            <Reveal key={p.name} delay={i * 90} className={cn(dark && "lg:-my-3")}>
              <div className={cn(
                "relative flex h-full flex-col overflow-hidden rounded-hero border p-7 transition-[transform,border-color] duration-200 hover:-translate-y-0.5 sm:p-8",
                dark ? "border-zinc-950 bg-zinc-950 text-white lg:py-11 hover:border-zinc-700" : "border-zinc-200 bg-white hover:border-zinc-400",
              )}>
                {dark && <div aria-hidden className="dot-grid pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_70%)]" />}
                <div className="relative flex items-center justify-between">
                  <h2 className="font-display text-3xl">{p.name}</h2>
                  {dark && <span className="label-mono rounded-full bg-lens-500 px-2.5 py-1 !text-white">Recommended</span>}
                </div>
                <p className={cn("relative mt-2 min-h-10 text-sm", dark ? "text-zinc-400" : "text-zinc-600")}>{p.blurb}</p>
                <p className="relative mt-7 flex items-baseline gap-1 font-display text-6xl tnum">
                  {perMonth === null ? "Custom" : <>₹<AnimatedNumber value={perMonth} /></>}
                </p>
                <p className={cn("label-mono relative mt-2 min-h-4", dark && "!text-zinc-400")}>
                  {p.monthly === null ? p.cadence : p.monthly === 0 ? "free forever" : annual ? `per seat / month, billed ₹${fmtNum(p.monthly * ANNUAL_MONTHS_PAID)} a year` : "per seat / month"}
                </p>
                <ButtonLink href="/login" variant={dark ? "coral" : "secondary"} size="lg" className="group relative mt-7 self-start">
                  {p.cta}<ArrowRight className="nudge size-4" aria-hidden />
                </ButtonLink>
                <ul className={cn("relative mt-8 space-y-3 border-t pt-6 text-sm", dark ? "border-zinc-800" : "border-zinc-200")}>
                  {p.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-3"><Check className={cn("mt-0.5 size-4 shrink-0", dark ? "text-lens-400" : "text-lens-600")} strokeWidth={2.5} aria-hidden />{pt}</li>
                  ))}
                </ul>
              </div>
            </Reveal>
          );
        })}
      </div>
    </div>
  );
}
