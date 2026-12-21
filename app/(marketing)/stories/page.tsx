import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CtaBand, PageHero, Section } from "@/components/marketing/bits";
import { StatValue } from "@/components/marketing/pages/stat-value";
import { Reveal } from "@/components/motion";
import { stories } from "@/content/stories";

export const metadata: Metadata = { title: "Stories", description: "Illustrative scenarios showing how teams could use CreatorLens." };

export default function StoriesPage() {
  return (
    <>
      <PageHero eyebrow="Stories" title="Three campaigns, as they could go" body="Scenarios built from common campaign shapes. The brands and quotes are fictional, and every figure is illustrative." />
      <Section>
        <div className="grid gap-4 lg:grid-cols-3">
          {stories.map((s, i) => {
            const [lead, ...others] = s.stats;
            return (
              <Reveal key={s.slug} delay={i * 90} className="h-full">
                <Link href={`/stories/${s.slug}`} className="group flex h-full flex-col rounded-hero border border-zinc-200 bg-white p-6 transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-zinc-900 sm:p-8">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-medium">{s.company}</p>
                      <p className="label-mono mt-1">{s.industry}</p>
                    </div>
                    <ArrowUpRight className="nudge size-5 text-zinc-400 transition-colors group-hover:text-lens-600" aria-hidden />
                  </div>
                  <p className="mt-10 font-display text-[4.5rem] leading-none tnum text-zinc-950 sm:text-[5.5rem]"><StatValue value={lead.value} /></p>
                  <p className="label-mono mt-2 !text-lens-600">{lead.label}</p>
                  <div className="mt-6 h-px w-full origin-left bg-zinc-200 transition-colors group-hover:bg-lens-500" />
                  <dl className="mt-4 grid grid-cols-2 gap-4">
                    {others.map((st) => (
                      <div key={st.label}>
                        <dd className="font-mono text-lg font-medium tnum"><StatValue value={st.value} /></dd>
                        <dt className="label-mono">{st.label}</dt>
                      </div>
                    ))}
                  </dl>
                  <h2 className="mt-8 font-display text-xl leading-[1.1]">{s.headline}</h2>
                  <p className="mt-2 flex-1 text-[15px] leading-relaxed text-zinc-600">{s.summary}</p>
                  <p className="label-mono mt-6 inline-block self-start border border-dashed border-zinc-300 px-1.5 py-0.5">Illustrative scenario</p>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </Section>
      <CtaBand />
    </>
  );
}
