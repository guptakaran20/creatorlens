"use client";
import { useEffect, useState } from "react";
import { Search, Sparkles } from "lucide-react";
import { cn } from "@/lib/cn";
import { useOnScreen, usePrefersReducedMotion } from "./hooks";

type Row = { name: string; p: "IG" | "YT"; niche: string; city: string; followers: string; er: string; fee: string; fit: number };
type Scene = { query: string; chips: string[]; matches: number; rows: Row[] };

const scenes: Scene[] = [
  {
    query: "Skincare creators in Kochi under ₹40k",
    chips: ["niche: skincare", "city: Kochi", "fee < ₹40,000"],
    matches: 24,
    rows: [
      { name: "Anjali Nair", p: "IG", niche: "Skincare", city: "Kochi", followers: "31.5K", er: "7.0%", fee: "₹15K", fit: 92 },
      { name: "Meera Kapoor", p: "IG", niche: "Beauty", city: "Mumbai", followers: "84.2K", er: "5.1%", fee: "₹38K", fit: 81 },
      { name: "Riya Thomas", p: "IG", niche: "Skincare", city: "Kochi", followers: "22.9K", er: "6.4%", fee: "₹12K", fit: 77 },
      { name: "Sana Qureshi", p: "IG", niche: "Beauty", city: "Hyderabad", followers: "58.1K", er: "4.3%", fee: "₹29K", fit: 68 },
    ],
  },
  {
    query: "Tech reviewers on YouTube with 5%+ engagement",
    chips: ["niche: tech", "platform: YouTube", "ER > 5%"],
    matches: 17,
    rows: [
      { name: "Kabir Menon", p: "YT", niche: "Tech", city: "Bengaluru", followers: "212K", er: "5.8%", fee: "₹1.2L", fit: 90 },
      { name: "Aarav Shah", p: "YT", niche: "Tech", city: "Ahmedabad", followers: "96.4K", er: "6.1%", fee: "₹55K", fit: 84 },
      { name: "Nikhil Rao", p: "YT", niche: "Gadgets", city: "Hyderabad", followers: "140K", er: "5.2%", fee: "₹80K", fit: 76 },
      { name: "Zoya Khan", p: "YT", niche: "Tech", city: "Delhi", followers: "71.3K", er: "5.0%", fee: "₹40K", fit: 71 },
    ],
  },
  {
    query: "Fitness creators in Pune under ₹50k, ER above 4%",
    chips: ["niche: fitness", "city: Pune", "fee < ₹50,000", "ER > 4%"],
    matches: 38,
    rows: [
      { name: "Tara Joshi", p: "IG", niche: "Wellness", city: "Pune", followers: "46.8K", er: "6.2%", fee: "₹22K", fit: 88 },
      { name: "Dev Rathi", p: "IG", niche: "Fitness", city: "Pune", followers: "63.0K", er: "5.4%", fee: "₹34K", fit: 83 },
      { name: "Isha Patil", p: "IG", niche: "Yoga", city: "Pune", followers: "27.6K", er: "6.9%", fee: "₹14K", fit: 75 },
      { name: "Rohan Desai", p: "YT", niche: "Fitness", city: "Pune", followers: "88.2K", er: "4.4%", fee: "₹46K", fit: 70 },
    ],
  },
];

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/**
 * Auto-playing demo of the discovery flow: a brief types itself, filter chips pop in, rows stagger in and the top
 * fit score counts up. Pauses off-screen, shows the finished state under reduced motion. Decorative; a text
 * alternative is provided for assistive tech. Sample data, labelled as such.
 */
export function ProductMock() {
  const { ref, on } = useOnScreen<HTMLDivElement>();
  const reduce = usePrefersReducedMotion();
  const [si, setSi] = useState(0);
  const sc = scenes[si];
  const [typed, setTyped] = useState(sc.query.length);
  const [chips, setChips] = useState(sc.chips.length);
  const [rows, setRows] = useState(sc.rows.length);
  const [score, setScore] = useState(sc.rows[0].fit);
  const [matches, setMatches] = useState(sc.matches);
  const [phase, setPhase] = useState<"idle" | "typing" | "done">("done");

  useEffect(() => {
    if (!on || reduce) return;
    let dead = false;
    const run = async () => {
      let i = si;
      for (;;) {
        const s = scenes[i];
        setSi(i); setTyped(0); setChips(0); setRows(0); setScore(0); setMatches(0); setPhase("typing");
        await sleep(500); if (dead) return;
        for (let c = 1; c <= s.query.length; c++) { setTyped(c); await sleep(34 + (s.query[c - 1] === " " ? 40 : 0)); if (dead) return; }
        setPhase("idle"); await sleep(350); if (dead) return;
        for (let c = 1; c <= s.chips.length; c++) { setChips(c); await sleep(260); if (dead) return; }
        await sleep(200); if (dead) return;
        for (let r = 1; r <= s.rows.length; r++) { setRows(r); await sleep(170); if (dead) return; }
        // count the top score and the match total
        const t0 = performance.now();
        await new Promise<void>((res) => {
          const tick = (t: number) => {
            if (dead) return res();
            const p = Math.min(1, (t - t0) / 900), e = 1 - Math.pow(1 - p, 3);
            setScore(Math.round(s.rows[0].fit * e)); setMatches(Math.round(s.matches * e));
            if (p < 1) requestAnimationFrame(tick); else res();
          };
          requestAnimationFrame(tick);
        });
        if (dead) return;
        setPhase("done");
        await sleep(3600); if (dead) return;
        i = (i + 1) % scenes.length;
      }
    };
    run();
    return () => { dead = true; };
    // restarts from the current scene whenever visibility flips
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on, reduce]);

  const showFull = reduce;
  const nTyped = showFull ? sc.query.length : typed;
  const nChips = showFull ? sc.chips.length : chips;
  const nRows = showFull ? sc.rows.length : rows;
  const topScore = showFull ? sc.rows[0].fit : score;
  const nMatches = showFull ? sc.matches : matches;

  return (
    <figure ref={ref} className="relative w-full">
      <p className="sr-only">Animated demo. A brief such as “{scenes[0].query}” is typed into the search box, the filters are parsed, and a ranked shortlist of creators appears with fit scores. All figures are sample data.</p>
      <div aria-hidden className="relative">
        <div className="absolute -inset-px rounded-card bg-gradient-to-b from-white/20 to-transparent opacity-60" />
        <div className="relative overflow-hidden rounded-card border border-white/10 bg-zinc-900 text-zinc-200 shadow-[0_30px_80px_-30px_rgba(255,77,0,0.25)]">
          <div className="flex items-center gap-1.5 border-b border-white/10 px-4 py-2.5">
            <span className="size-2 rounded-full bg-white/15" /><span className="size-2 rounded-full bg-white/15" /><span className="size-2 rounded-full bg-white/15" />
            <span className="label-mono ml-3 !text-zinc-500">creatorlens.app/discover</span>
          </div>
          <div className="p-4">
            <div className={cn("flex h-11 items-center gap-3 rounded-control border bg-black/30 px-3 text-sm transition-colors duration-300", phase === "typing" ? "border-lens-500/70" : "border-white/10")}>
              <Search className="size-4 shrink-0 text-zinc-500" />
              <span className="min-w-0 flex-1 truncate text-white">{sc.query.slice(0, nTyped)}{!showFull && phase === "typing" && <span className="animate-caret ml-px inline-block h-4 w-px translate-y-0.5 bg-lens-500" />}</span>
              <Sparkles className="size-4 shrink-0 text-zinc-600" />
            </div>
            <div className="mt-3 flex h-[3.75rem] flex-wrap content-start gap-1.5 overflow-hidden font-mono text-xs sm:h-7">
              {sc.chips.map((c, i) => (
                <span key={c} className={cn("rounded-control border border-white/20 bg-white/[0.04] px-2 py-1 text-zinc-200 transition-[opacity,transform] duration-300 ease-out", i < nChips ? "translate-y-0 scale-100 opacity-100" : "translate-y-1 scale-95 opacity-0")}>{c}</span>
              ))}
            </div>
          </div>
          <div className="border-t border-white/10">
            <div className="grid grid-cols-[1fr_auto] items-center gap-4 px-4 py-2 sm:grid-cols-[1fr_4rem_3.5rem_4rem_6rem]">
              <span className="label-mono !text-zinc-500">Creator</span>
              <span className="label-mono hidden text-right !text-zinc-500 sm:block">Followers</span>
              <span className="label-mono hidden text-right !text-zinc-500 sm:block">ER</span>
              <span className="label-mono hidden text-right !text-zinc-500 sm:block">Fee</span>
              <span className="label-mono text-right !text-zinc-500">Fit</span>
            </div>
            <ul className="h-[13.75rem]">
              {sc.rows.map((r, i) => {
                const top = i === 0;
                const highlight = top && nRows > 0 && topScore >= r.fit - 0.5 && phase === "done";
                return (
                  <li key={r.name} className={cn("relative grid h-[3.4375rem] grid-cols-[1fr_auto] items-center gap-4 border-t border-white/5 px-4 transition-[opacity,transform,background-color] duration-500 ease-out sm:grid-cols-[1fr_4rem_3.5rem_4rem_6rem]", i < nRows ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0", highlight && "bg-lens-500/[0.09]")}>
                    <span className={cn("absolute inset-y-0 left-0 w-0.5 bg-lens-500 transition-opacity duration-500", highlight ? "opacity-100" : "opacity-0")} />
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white/10 font-mono text-[11px] text-zinc-300">{r.name.split(" ").map((x) => x[0]).join("")}</span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium leading-tight text-white">{r.name}</p>
                        <p className="truncate text-xs text-zinc-500">{r.p} · {r.niche}, {r.city}</p>
                      </div>
                    </div>
                    <span className="hidden text-right font-mono text-sm tnum sm:block">{r.followers}</span>
                    <span className="hidden text-right font-mono text-sm tnum sm:block">{r.er}</span>
                    <span className="hidden text-right font-mono text-sm tnum sm:block">{r.fee}</span>
                    <span className="flex items-center justify-end gap-2">
                      <span className="h-px w-10 bg-white/15"><span className={cn("block h-px transition-[width] duration-100", top ? "bg-lens-500" : "bg-zinc-400")} style={{ width: `${top ? topScore : i < nRows ? r.fit : 0}%` }} /></span>
                      <span className={cn("w-6 text-right font-mono text-sm tnum", top && topScore > 0 ? "text-lens-500" : "text-zinc-200")}>{top ? topScore : r.fit}</span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
          <div className="flex items-center justify-between gap-4 border-t border-white/10 px-4 py-2.5">
            <p className="font-mono text-xs text-zinc-400 tnum"><span className="text-white">{nMatches}</span> of 2,000 match</p>
            <p className="label-mono !text-zinc-500">sorted by fit</p>
          </div>
        </div>
        <div className="animate-float absolute -right-3 -top-7 hidden rounded-card border border-white/10 bg-zinc-950/95 px-3.5 py-2.5 shadow-xl backdrop-blur sm:block lg:-right-6">
          <p className="label-mono !text-zinc-500">Shortlist</p>
          <p className="mt-0.5 font-mono text-sm text-white tnum">₹3.2L <span className="text-zinc-500">of ₹4L</span></p>
          <span className="mt-2 block h-px w-28 bg-white/15"><span className="block h-px w-[80%] bg-lens-500" /></span>
        </div>
      </div>
      <figcaption className="label-mono mt-6 !text-zinc-500 sm:mt-8">Sample data from the demo directory. Not real creators.</figcaption>
    </figure>
  );
}
