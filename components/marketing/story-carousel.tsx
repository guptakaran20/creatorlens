"use client";
import Link from "next/link";
import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { stories } from "@/content/stories";

export function StoryCarousel() {
  const ref = useRef<HTMLDivElement>(null);
  const scroll = (dir: 1 | -1) => ref.current?.scrollBy({ left: dir * (ref.current.clientWidth * 0.85), behavior: "smooth" });
  const btn = "flex size-9 items-center justify-center rounded-control border border-zinc-300 bg-white text-zinc-700 transition-colors duration-150 hover:border-zinc-950 hover:text-zinc-950";
  return (
    <div>
      <div className="mb-4 flex justify-end gap-2">
        <button type="button" onClick={() => scroll(-1)} aria-label="Previous story" className={btn}><ChevronLeft className="size-4" /></button>
        <button type="button" onClick={() => scroll(1)} aria-label="Next story" className={btn}><ChevronRight className="size-4" /></button>
      </div>
      <div ref={ref} className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden">
        {stories.map((s) => (
          <Link key={s.slug} href={`/stories/${s.slug}`} className="group flex w-[85%] shrink-0 snap-start flex-col rounded-card border border-zinc-200 bg-white p-5 transition-colors duration-150 hover:border-zinc-950 sm:w-[calc(50%-8px)] lg:w-[calc(33.333%-11px)]">
            <p className="label-mono flex justify-between gap-2"><span className="text-lens-600">Illustrative scenario</span><span>{s.industry}</span></p>
            <p className="mt-4 text-xl font-semibold leading-snug tracking-tight">{s.headline}</p>
            <p className="mt-2 flex-1 text-sm text-zinc-600">{s.summary}</p>
            <dl className="mt-5 grid grid-cols-3 gap-2 border-t border-zinc-200 pt-4">
              {s.stats.map((st) => (
                <div key={st.label}><dd className="font-mono text-base tnum">{st.value}</dd><dt className="mt-0.5 text-[11px] leading-tight text-zinc-500">{st.label}</dt></div>
              ))}
            </dl>
            <p className="mt-4 text-sm text-zinc-900 underline decoration-zinc-300 underline-offset-4 group-hover:decoration-zinc-950">{s.company}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
