import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { CtaBand, Section, SectionHead } from "@/components/marketing/bits";
import { FeatureVisual } from "@/components/marketing/feature-visual";
import { Reveal, SplitHeadline } from "@/components/motion";
import { features, getFeature } from "@/content/features";

export function generateStaticParams() {
  return features.map((f) => ({ slug: f.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const f = getFeature((await params).slug);
  return f ? { title: f.name, description: f.short } : {};
}

export default async function FeaturePage({ params }: { params: Promise<{ slug: string }> }) {
  const f = getFeature((await params).slug);
  if (!f) notFound();
  const others = features.filter((x) => x.slug !== f.slug);
  return (
    <>
      <div className="relative overflow-hidden border-b border-zinc-200 px-4 pb-14 pt-12 sm:px-6 sm:pb-20 sm:pt-16">
        <div className="dot-grid-light pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top_left,black,transparent_60%)]" aria-hidden />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-16">
          <div>
            <Reveal variant="fade"><p className="label-mono mb-5 flex items-center gap-3"><span className="h-px w-6 bg-zinc-400" aria-hidden />{f.name}</p></Reveal>
            <SplitHeadline as="h1" text={f.headline} className="font-display text-[2.5rem] sm:text-[3.5rem] lg:text-[3.75rem]" />
            <Reveal delay={300}><p className="mt-5 max-w-xl text-lg leading-relaxed text-zinc-600">{f.intro}</p></Reveal>
            <Reveal delay={420}>
              <div className="mt-8 flex flex-wrap gap-3">
                <ButtonLink href="/login" size="lg" className="group">{f.cta}<ArrowRight className="nudge size-4" aria-hidden /></ButtonLink>
                <ButtonLink href="/pricing" variant="secondary" size="lg">See pricing</ButtonLink>
              </div>
            </Reveal>
          </div>
          <Reveal variant="scale" delay={250}><FeatureVisual slug={f.slug} label={f.name} /></Reveal>
        </div>
      </div>
      <Section className="bg-zinc-50">
        <SectionHead eyebrow="What it does" title="Specifics" />
        <div className="grid gap-4 md:grid-cols-2">
          {f.highlights.map((h, i) => (
            <Reveal key={h.title} delay={(i % 2) * 90} className="h-full">
              <div className="lift h-full rounded-card border border-zinc-200 bg-white p-6 hover:border-zinc-900">
                <p className="font-mono text-xs text-lens-600">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="mt-3 text-[17px] font-semibold">{h.title}</h3>
                <p className="mt-2 max-w-md leading-relaxed text-zinc-600">{h.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>
      <Section tone="dark" className="grain relative overflow-hidden">
        <div className="relative">
          <SectionHead dark eyebrow="In practice" title="How it fits into your week" />
          <ol className="grid divide-y divide-zinc-800 border-y border-zinc-800 md:grid-cols-3 md:divide-x md:divide-y-0">
            {f.workflow.map((s, i) => (
              <Reveal as="li" key={s.title} delay={i * 120} className="py-6 md:px-6 md:first:pl-0 md:last:pr-0">
                <span className="label-mono !text-lens-400">Step {i + 1}</span>
                <h3 className="mt-3 text-[17px] font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">{s.body}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </Section>
      <Section>
        <SectionHead eyebrow="Other tools" title="Also in the workspace" />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {others.map((o, i) => (
            <Reveal as="li" key={o.slug} delay={i * 80} className="h-full">
              <Link href={`/features/${o.slug}`} className="lift group flex h-full flex-col rounded-card border border-zinc-200 bg-white p-5 hover:border-zinc-900">
                <span className="flex items-center justify-between font-medium">{o.name}<ArrowUpRight className="nudge size-4 text-zinc-400 group-hover:text-lens-600" aria-hidden /></span>
                <span className="mt-2 text-sm leading-relaxed text-zinc-500">{o.short}</span>
              </Link>
            </Reveal>
          ))}
        </ul>
      </Section>
      <CtaBand />
    </>
  );
}
