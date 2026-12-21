"use client";
import { cn } from "@/lib/cn";
import { AnimatedText } from "./animated-number";
import { InView } from "./fragments";
import { useOnScreen, usePrefersReducedMotion, useTick } from "./hooks";

function useLoop(ms: number, n: number) {
  const { ref, on } = useOnScreen<HTMLDivElement>();
  const reduce = usePrefersReducedMotion();
  const t = useTick(ms, on && !reduce);
  return { ref, i: t % n };
}

/** Benchmark scale with a marker that slides between sample values. */
export function EngagementVisual() {
  const { ref, i } = useLoop(1900, 4);
  const pos = [14, 46, 71, 88][i];
  const er = ["1.4%", "3.2%", "5.6%", "8.1%"][i];
  return (
    <div ref={ref}>
      <div className="relative pt-6">
        <span className="absolute -top-0.5 -translate-x-1/2 font-mono text-xs font-medium text-zinc-900 transition-[left] duration-700 ease-out" style={{ left: `${pos}%` }}><AnimatedText value={er} /></span>
        <div className="relative flex h-3 overflow-hidden rounded-[3px] border border-zinc-300">
          <div className="w-[30%] bg-zinc-100" /><div className="w-[40%] border-x border-zinc-300 bg-zinc-300" /><div className="w-[30%] bg-zinc-100" />
        </div>
        <div className="absolute bottom-[-4px] h-5 w-0.5 bg-lens-500 transition-[left] duration-700 ease-out" style={{ left: `calc(${pos}% - 1px)` }} />
      </div>
      <div className="mt-2 flex justify-between font-mono text-[10px] text-zinc-500"><span>low</span><span>typical</span><span>high</span></div>
    </div>
  );
}

/** Per-post reach bars growing in, with a range readout that cycles. */
export function ReachVisual() {
  const { ref, i } = useLoop(2100, 3);
  const vals = ["12K to 18K", "24K to 36K", "58K to 87K"];
  return (
    <div ref={ref}>
      <InView>
        <div className="flex h-12 items-end gap-1.5" aria-hidden>
          {[30, 48, 40, 66, 52, 82, 60].map((h, k) => (
            <div key={k} className="flex-1" style={{ height: `${h}%` }}>
              <div className={cn("grow-y h-full rounded-t-[2px]", k === 5 ? "bg-lens-500" : "bg-zinc-300")} style={{ "--d": `${k * 60}ms` } as React.CSSProperties} />
            </div>
          ))}
        </div>
      </InView>
      <p className="mt-3 font-mono text-sm tnum text-zinc-900"><AnimatedText value={vals[i]} /></p>
    </div>
  );
}

/** Stacked budget bar that re-balances between scenarios. */
export function CostVisual() {
  const { ref, i } = useLoop(2000, 3);
  const mixes = [[55, 30, 15], [35, 40, 25], [20, 35, 45]][i];
  const totals = ["₹1,80,000", "₹4,20,000", "₹9,60,000"];
  return (
    <div ref={ref}>
      <div className="flex h-3 gap-0.5 overflow-hidden rounded-[3px]">
        {mixes.map((w, k) => <div key={k} className={cn("transition-[width] duration-700 ease-out", k === 0 ? "bg-lens-500" : k === 1 ? "bg-zinc-950" : "bg-zinc-300")} style={{ width: `${w}%` }} />)}
      </div>
      <div className="mt-2 flex justify-between font-mono text-[10px] text-zinc-500"><span>nano</span><span>micro</span><span>macro</span></div>
      <p className="mt-3 font-mono text-sm tnum text-zinc-900"><AnimatedText value={totals[i]} /></p>
    </div>
  );
}
