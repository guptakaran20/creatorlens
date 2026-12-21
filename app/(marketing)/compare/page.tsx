import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CtaBand, PageHero, Section } from "@/components/marketing/bits";
import { CheckMark, CrossMark } from "@/components/marketing/pages/marks";
import { Reveal } from "@/components/motion";
import { comparisons } from "@/content/compare";

export const metadata: Metadata = { title: "Compare approaches", description: "How CreatorLens compares with spreadsheets, manual outreach and agency retainers." };

const altName = (title: string) => title.replace(/^CreatorLens vs (an? )?/i, "").replace(/^./, (c) => c.toUpperCase());

export default function ComparePage() {
  return (
    <>
      <PageHero eyebrow="Compare" title="Spreadsheet, DMs, agency or a tool?" body="Where each common way of working holds up, where it breaks, and when it is the better choice." />
      <Section>
        <div className="grid gap-4 lg:grid-cols-3">
          {comparisons.map((c, i) => (
            <Reveal key={c.slug} delay={i * 90} className="h-full">
              <Link href={`/compare/${c.slug}`} className="group flex h-full flex-col overflow-hidden rounded-hero border border-zinc-200 bg-white transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-zinc-900">
                <div className="grid grid-cols-2 border-b border-zinc-200" aria-hidden>
                  <div className="space-y-2.5 bg-zinc-50 p-4">
                    <p className="label-mono truncate">{altName(c.title)}</p>
                    {c.rows.slice(0, 3).map((r) => (
                      <p key={r.topic} className="flex items-center gap-2 text-[12px] text-zinc-400"><CrossMark className="size-4" /><span className="truncate line-through decoration-zinc-300">{r.topic}</span></p>
                    ))}
                  </div>
                  <div className="space-y-2.5 bg-zinc-950 p-4 text-white">
                    <p className="label-mono !text-lens-400">CreatorLens</p>
                    {c.rows.slice(0, 3).map((r) => (
                      <p key={r.topic} className="flex items-center gap-2 text-[12px] text-zinc-200"><CheckMark dark className="size-4" /><span className="truncate">{r.topic}</span></p>
                    ))}
                  </div>
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <p className="label-mono">{String(i + 1).padStart(2, "0")}</p>
                  <h2 className="font-display mt-2 text-2xl leading-[1.1]">{c.title}</h2>
                  <p className="mt-3 flex-1 text-[15px] leading-relaxed text-zinc-600">{c.short}</p>
                  <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-lens-600">See the comparison <ArrowUpRight className="nudge size-4" aria-hidden /></span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </Section>
      <CtaBand />
    </>
  );
}
