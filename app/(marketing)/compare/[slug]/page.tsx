import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { CtaBand, PageHero, Section } from "@/components/marketing/bits";
import { CheckMark, CrossMark } from "@/components/marketing/pages/marks";
import { Reveal } from "@/components/motion";
import { comparisons, getComparison } from "@/content/compare";
import { ButtonLink } from "@/components/ui/button";

export function generateStaticParams() {
  return comparisons.map((c) => ({ slug: c.slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const c = getComparison((await params).slug);
  return c ? { title: c.title, description: c.short } : {};
}

export default async function ComparisonPage({ params }: { params: Promise<{ slug: string }> }) {
  const c = getComparison((await params).slug);
  if (!c) notFound();
  const others = comparisons.filter((x) => x.slug !== c.slug);
  return (
    <>
      <PageHero eyebrow="Compare" title={c.title} body={c.intro} />
      <Section>
        <div className="grid items-start gap-10 lg:grid-cols-[1fr_20rem]">
          <div>
            <div className="sticky top-16 z-10 hidden grid-cols-[1fr_1.4fr_1.4fr] gap-x-8 border-b border-zinc-900 bg-white py-3 md:grid">
              <span className="label-mono">Topic</span><span className="label-mono">The alternative</span><span className="label-mono !text-zinc-900">CreatorLens</span>
            </div>
            {c.rows.map((r, i) => (
              <Reveal key={r.topic} delay={i * 50}>
                <div className="grid gap-x-8 gap-y-3 border-b border-zinc-200 py-6 text-sm leading-relaxed transition-colors hover:bg-zinc-50 md:grid-cols-[1fr_1.4fr_1.4fr] md:px-0">
                  <h3 className="font-semibold md:text-[15px]">{r.topic}</h3>
                  <p className="flex gap-3 text-zinc-500"><CrossMark className="mt-0.5" /><span><span className="label-mono mr-2 md:hidden">Alternative</span>{r.them}</span></p>
                  <p className="flex gap-3"><CheckMark className="mt-0.5" /><span><span className="label-mono mr-2 !text-zinc-900 md:hidden">CreatorLens</span>{r.us}</span></p>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal className="lg:sticky lg:top-24">
            <aside className="relative isolate overflow-hidden rounded-hero bg-zinc-950 p-7 text-white">
              <div aria-hidden className="dot-grid absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,black,transparent_80%)]" />
              <p className="label-mono mb-4 flex items-center gap-3 !text-lens-400"><span className="h-px w-6 bg-lens-500" aria-hidden />Verdict</p>
              <p className="font-display text-[1.75rem] leading-[1.08]">{c.verdict}</p>
              <ButtonLink href="/login" variant="coral" className="group mt-6">Try the demo<ArrowUpRight className="nudge size-4" aria-hidden /></ButtonLink>
            </aside>
          </Reveal>
        </div>
      </Section>
      <Section tone="white">
        <p className="label-mono mb-6 flex items-center gap-3"><span className="h-px w-6 bg-zinc-400" aria-hidden />Other comparisons</p>
        <div className="grid gap-4 md:grid-cols-2">
          {others.map((o) => (
            <Link key={o.slug} href={`/compare/${o.slug}`} className="group flex items-start justify-between gap-4 rounded-card border border-zinc-200 p-6 transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-zinc-900">
              <div>
                <h3 className="font-display text-xl leading-[1.1]">{o.title}</h3>
                <p className="mt-2 text-sm text-zinc-600">{o.short}</p>
              </div>
              <ArrowUpRight className="nudge size-5 shrink-0 text-zinc-400 group-hover:text-lens-600" aria-hidden />
            </Link>
          ))}
        </div>
      </Section>
      <CtaBand />
    </>
  );
}
