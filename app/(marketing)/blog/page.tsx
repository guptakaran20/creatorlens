import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CtaBand, PageHero, Section } from "@/components/marketing/bits";
import { PostCover } from "@/components/marketing/pages/post-cover";
import { Reveal } from "@/components/motion";
import { posts } from "@/content/blog";

export const metadata: Metadata = { title: "Blog", description: "Practical notes on creator marketing, analytics and campaign operations." };

const fmtDate = (d: string) => new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });

export default function BlogPage() {
  const sorted = [...posts].sort((a, b) => b.date.localeCompare(a.date));
  const [lead, ...rest] = sorted;
  return (
    <>
      <PageHero eyebrow="Blog" title="Notes on running better creator campaigns" body="Short, practical pieces on budgets, metrics and briefs." />
      <Section className="pb-8 sm:pb-12">
        <Reveal>
          <Link href={`/blog/${lead.slug}`} className="group grid overflow-hidden rounded-hero border border-zinc-950 bg-zinc-950 text-white transition-transform duration-200 hover:-translate-y-0.5 md:grid-cols-[1.25fr_1fr]">
            <PostCover title={lead.title} tag={lead.tag} minutes={lead.readMinutes} large className="md:min-h-[26rem]" />
            <div className="flex flex-col justify-between gap-8 border-t border-zinc-800 p-6 sm:p-8 md:border-l md:border-t-0">
              <p className="label-mono !text-zinc-400">Latest · <time dateTime={lead.date}>{fmtDate(lead.date)}</time></p>
              <div>
                <p className="text-lg leading-relaxed text-zinc-300">{lead.excerpt}</p>
                <span className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-lens-400">Read the post <ArrowUpRight className="nudge size-4" aria-hidden /></span>
              </div>
            </div>
          </Link>
        </Reveal>
      </Section>
      <Section className="pt-0 sm:pt-0">
        <p className="label-mono mb-2 flex items-center gap-3"><span className="h-px w-6 bg-zinc-400" aria-hidden />More posts</p>
        <ol className="divide-y divide-zinc-200 border-b border-zinc-200">
          {rest.map((p, i) => (
            <li key={p.slug}>
              <Reveal delay={i * 80}>
                <Link href={`/blog/${p.slug}`} className="group -mx-4 grid gap-x-8 gap-y-2 px-4 py-8 transition-colors duration-200 hover:bg-zinc-50 md:grid-cols-[12rem_1fr_auto] md:py-10">
                  <p className="label-mono md:pt-2"><time dateTime={p.date}>{fmtDate(p.date)}</time><br />{p.tag} · {p.readMinutes} min</p>
                  <div className="max-w-2xl">
                    <h2 className="font-display text-2xl leading-[1.1] sm:text-[2rem]">{p.title}</h2>
                    <p className="mt-2 leading-relaxed text-zinc-600">{p.excerpt}</p>
                  </div>
                  <ArrowUpRight className="nudge hidden size-6 text-zinc-400 transition-colors group-hover:text-lens-600 md:block md:mt-2" aria-hidden />
                </Link>
              </Reveal>
            </li>
          ))}
        </ol>
      </Section>
      <CtaBand />
    </>
  );
}
