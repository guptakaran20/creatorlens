import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CtaBand, Section, SectionHead } from "@/components/marketing/bits";
import { FeatureBento } from "@/components/marketing/bento";
import { CreatorMarquee } from "@/components/marketing/creator-marquee";
import { HeroSearch } from "@/components/marketing/hero-search";
import { MetricsBand } from "@/components/marketing/metrics-band";
import { ProductMock } from "@/components/marketing/product-mock";
import { StoryCarousel } from "@/components/marketing/story-carousel";
import { Reveal, SplitHeadline } from "@/components/motion";
import { freeTools, steps, testimonial } from "@/content/home";

export default function Home() {
  return (
    <>
      <section className="grain relative overflow-hidden bg-zinc-950 px-4 pb-20 pt-16 text-white sm:px-6 sm:pb-28 sm:pt-24">
        <div className="dot-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black,transparent_80%)]" aria-hidden />
        <div className="pointer-events-none absolute -right-40 -top-48 size-[44rem] rounded-full bg-[radial-gradient(closest-side,rgba(255,77,0,0.2),transparent)]" aria-hidden />
        <div className="relative mx-auto max-w-6xl">
          <Reveal variant="fade">
            <p className="label-mono mb-6 flex items-center gap-3 !text-zinc-400">
              <span className="relative flex size-1.5"><span className="animate-ring absolute inset-0 rounded-full bg-lens-500" /><span className="relative size-1.5 rounded-full bg-lens-500" /></span>
              Creator discovery for Indian brands and agencies
            </p>
          </Reveal>
          <SplitHeadline text="Brief in a sentence. Shortlist in" accent="a minute." className="font-display max-w-5xl text-[2.75rem] sm:text-7xl lg:text-8xl" />
          <div className="mt-12 grid gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,580px)] lg:gap-16">
            <div>
              <Reveal delay={350}><p className="max-w-xl text-lg leading-relaxed text-zinc-400">Search Instagram and YouTube creators by city, niche, engagement and fee. Compare twelve months of growth, run the campaign, and send the client a report with real numbers.</p></Reveal>
              <Reveal delay={450}><div className="mt-8"><HeroSearch /></div></Reveal>
              <Reveal delay={550}>
                <p className="mt-8 text-sm text-zinc-400">Or <Link href="/login" className="link-draw text-white">open the demo workspace</Link>. No sign-up.</p>
              </Reveal>
            </div>
            <Reveal variant="scale" delay={400}><ProductMock /></Reveal>
          </div>
        </div>
      </section>

      <CreatorMarquee />

      <Section>
        <SectionHead eyebrow="What's in it" title="Five tools that share one set of creator data" body="Everything from the first search to the client report reads from the same profiles, so numbers match from step to step." />
        <FeatureBento />
        <p className="label-mono mt-6">Interface fragments are illustrative and use sample data.</p>
      </Section>

      <Section className="border-t border-zinc-200 bg-zinc-50">
        <SectionHead eyebrow="How it works" title="Brief, shortlist, report" />
        <ol className="grid gap-0 md:grid-cols-3">
          {steps.map((s, i) => (
            <Reveal as="li" key={s.title} delay={i * 140} className="relative pt-6 md:pr-8">
              <span className="absolute left-0 right-0 top-0 h-px bg-zinc-200" aria-hidden />
              <p className="font-mono text-5xl font-medium tracking-tighter text-zinc-300 tnum">{String(i + 1).padStart(2, "0")}</p>
              <h3 className="mt-4 text-lg font-semibold">{s.title}</h3>
              <p className="mt-2 text-zinc-600">{s.body}</p>
            </Reveal>
          ))}
        </ol>
      </Section>

      <MetricsBand />

      <Section>
        <SectionHead eyebrow="Stories" title="How teams could put it to work" body="Illustrative scenarios built from common campaign shapes. They are not customer case studies." />
        <StoryCarousel />
      </Section>

      <Section className="border-t border-zinc-200 bg-zinc-50">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <Reveal variant="fade"><p className="label-mono mb-4 flex items-center gap-3"><span className="h-px w-6 bg-zinc-400" aria-hidden />Free tools</p></Reveal>
            <SplitHeadline as="h2" text="Need one number? No account needed." className="font-display text-[2.25rem] sm:text-[3.25rem]" />
            <Reveal delay={250}><p className="mt-4 text-[17px] text-zinc-600">Three calculators you can use before you ever brief a creator.</p></Reveal>
            <Reveal delay={320}><Link href="/tools" className="link-draw group mt-4 inline-flex items-center gap-1 text-sm font-medium text-zinc-950">All free tools<ArrowRight className="nudge size-3.5" aria-hidden /></Link></Reveal>
          </div>
          <ul className="grid gap-3">
            {freeTools.map((t, i) => (
              <Reveal as="li" key={t.href} delay={i * 100}>
                <Link href={t.href} className="lift group flex items-center gap-4 rounded-card border border-zinc-200 bg-white p-5 hover:border-zinc-900">
                  <span className="font-mono text-xs text-zinc-400">{String(i + 1).padStart(2, "0")}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">{t.title}</span>
                    <span className="mt-1 block text-sm text-zinc-600">{t.body}</span>
                  </span>
                  <ArrowRight className="nudge size-4 shrink-0 text-zinc-400 group-hover:text-lens-600" aria-hidden />
                </Link>
              </Reveal>
            ))}
          </ul>
        </div>
      </Section>

      <Section>
        <Reveal>
          <figure className="max-w-4xl">
            <span className="font-display block text-7xl leading-none text-lens-500" aria-hidden>&ldquo;</span>
            <blockquote className="font-display -mt-2 text-[1.75rem] sm:text-5xl">{testimonial.text}</blockquote>
            <figcaption className="label-mono mt-5">{testimonial.who}, {testimonial.org} · illustrative quote, not a real customer</figcaption>
          </figure>
        </Reveal>
      </Section>

      <CtaBand />
    </>
  );
}
