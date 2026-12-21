"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight } from "lucide-react";

const examples = ["Fitness creators in Pune under ₹50k", "Tech reviewers on YouTube with 5%+ engagement", "Food creators in Chennai under ₹1 lakh"];

export function HeroSearch() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const go = (value: string) => router.push(`/app/ai?q=${encodeURIComponent(value.trim())}`);
  return (
    <div className="w-full max-w-xl">
      <form onSubmit={(e) => { e.preventDefault(); if (q.trim()) go(q); }} role="search" className="flex items-stretch rounded-control border border-white/15 bg-white/[0.04] transition-colors duration-150 focus-within:border-lens-500/70 focus-within:bg-white/[0.07]">
        <label htmlFor="hero-q" className="sr-only">Describe the creators you need</label>
        <input id="hero-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Skincare creators in Kochi" className="h-12 min-w-0 flex-1 bg-transparent px-4 text-base text-white placeholder:text-zinc-500 focus:outline-none" />
        <button type="submit" className="group m-1 inline-flex shrink-0 items-center gap-2 rounded-[4px] bg-lens-500 px-4 text-sm font-medium text-white transition-[background-color,transform] duration-150 hover:bg-lens-400 active:scale-[0.97]">
          Search<ArrowRight className="nudge size-4" aria-hidden />
        </button>
      </form>
      <div className="mt-4">
        <p className="label-mono mb-2 !text-zinc-500">Try</p>
        <div className="flex flex-wrap gap-2">
          {examples.map((e) => (
            <button key={e} type="button" onClick={() => go(e)} className="max-w-full rounded-full border border-white/15 px-3 py-1.5 text-left text-xs text-zinc-300 transition-[border-color,color,background-color] duration-200 hover:border-white/40 hover:bg-white/[0.05] hover:text-white">{e}</button>
          ))}
        </div>
      </div>
    </div>
  );
}
