import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { CtaBand } from "@/components/marketing/bits";
import { StatValue } from "@/components/marketing/pages/stat-value";
import { Reveal, SplitHeadline } from "@/components/motion";
import { getStory, stories } from "@/content/stories";

export function generateStaticParams() {
  return stories.map((s) => ({ slug: s.slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const s = getStory((await params).slug);
  return s ? { title: s.headline, description: s.summary } : {};
}

const h2 = "label-mono mb-4 flex items-center gap-3 !text-zinc-900";

export default async function StoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const s = getStory((await params).slug);
  if (!s) notFound();
  const others = stories.filter((x) => x.slug !== s.slug);
  return (
    <>
      <header className="relative isolate overflow-hidden bg-zinc-950 px-4 pb-14 pt-14 text-white sm:px-6 sm:pb-20 sm:pt-20">
        <div aria-hidden className="dot-grid absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
        <div className="mx-auto max-w-6xl">
          <Link href="/stories" className="label-mono link-draw inline-block !text-zinc-400 hover:!text-white">← All stories</Link>
          <p className="label-mono mt-6 block w-fit border border-dashed border-zinc-600 px-1.5 py-0.5 !text-zinc-400">Illustrative scenario · fictional brand</p>
          <SplitHeadline text={s.headline} className="font-display mt-5 max-w-4xl text-[2.5rem] sm:text-[4.25rem]" />
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-zinc-400">{s.summary}</p>
          <p className="label-mono mt-6 !text-zinc-500">{s.company} · {s.industry}</p>
          <dl className="mt-12 grid grid-cols-3 divide-x divide-zinc-800 border-t border-zinc-800">
            {s.stats.map((st, i) => (
              <div key={st.label} className="px-3 py-6 first:pl-0 sm:px-8">
                <dd className={`font-display text-[1.75rem] leading-none tnum sm:text-6xl ${i === 0 ? "text-lens-500" : "text-white"}`}><StatValue value={st.value} /></dd>
                <dt className="label-mono mt-3 !text-zinc-400">{st.label}</dt>
              </div>
            ))}
          </dl>
        </div>
      </header>

      <div className="px-4 py-14 sm:px-6 sm:py-20">
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[16rem_1fr] lg:gap-20">
          <Reveal className="self-start lg:sticky lg:top-24">
            <p className={h2}><span className="h-px w-6 bg-zinc-400" aria-hidden />The challenge</p>
            <p className="text-[17px] leading-[1.7] text-zinc-700">{s.challenge}</p>
          </Reveal>
          <div className="max-w-[65ch]">
            <p className={h2}><span className="h-px w-6 bg-zinc-400" aria-hidden />The approach</p>
            <ol className="relative">
              <span aria-hidden className="absolute bottom-3 left-[15px] top-3 w-px bg-zinc-200" />
              {s.approach.map((a, i) => (
                <Reveal as="li" key={a} delay={i * 80} className="relative grid grid-cols-[2rem_1fr] gap-x-5 pb-8 last:pb-0">
                  <span className="relative z-10 grid size-8 place-items-center rounded-full border border-zinc-300 bg-white font-mono text-xs text-zinc-700">{i + 1}</span>
                  <p className="pt-1 text-[17px] leading-[1.7] text-zinc-700">{a}</p>
                </Reveal>
              ))}
            </ol>
          </div>
        </div>
      </div>

      <section className="border-y border-zinc-200 bg-zinc-50 px-4 py-14 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-6xl">
          <Reveal>
            <p className={h2}><span className="h-px w-6 bg-zinc-400" aria-hidden />The outcome</p>
            <p className="font-display max-w-3xl text-[1.75rem] leading-[1.1] sm:text-[2.5rem]">{s.outcome}</p>
          </Reveal>
          <dl className="mt-10 grid grid-cols-1 gap-px overflow-hidden rounded-card border border-zinc-200 bg-zinc-200 sm:grid-cols-3">
            {s.stats.map((st) => (
              <div key={st.label} className="bg-white p-6">
                <dd className="font-display text-5xl tnum"><StatValue value={st.value} /></dd>
                <dt className="label-mono mt-2">{st.label}</dt>
              </div>
            ))}
          </dl>
          <Reveal>
            <figure className="mt-14 border-l-[3px] border-lens-500 pl-6 sm:pl-8">
              <blockquote className="font-display max-w-3xl text-3xl leading-[1.1] text-zinc-950 sm:text-4xl">“{s.quote.text}”</blockquote>
              <figcaption className="label-mono mt-4">{s.quote.who} · invented for this scenario</figcaption>
            </figure>
          </Reveal>
        </div>
      </section>

      <section className="px-4 py-14 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-6xl">
          <p className="label-mono mb-6 flex items-center gap-3"><span className="h-px w-6 bg-zinc-400" aria-hidden />More scenarios</p>
          <div className="grid gap-4 md:grid-cols-2">
            {others.map((o, i) => (
              <Reveal key={o.slug} delay={i * 90}>
                <Link href={`/stories/${o.slug}`} className="group flex h-full items-start justify-between gap-4 rounded-card border border-zinc-200 p-6 transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-zinc-900">
                  <div>
                    <p className="label-mono">{o.company} · {o.industry}</p>
                    <h3 className="font-display mt-2 text-xl leading-[1.1]">{o.headline}</h3>
                  </div>
                  <ArrowUpRight className="nudge size-5 shrink-0 text-zinc-400 group-hover:text-lens-600" aria-hidden />
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
