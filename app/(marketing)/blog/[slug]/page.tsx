import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { CtaBand } from "@/components/marketing/bits";
import { PostCover } from "@/components/marketing/pages/post-cover";
import { ReadingProgress } from "@/components/marketing/pages/reading-progress";
import { Reveal } from "@/components/motion";
import { getPost, posts } from "@/content/blog";

export function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = getPost((await params).slug);
  return p ? { title: p.title, description: p.excerpt } : {};
}

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
const fmtDate = (d: string) => new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const p = getPost((await params).slug);
  if (!p) notFound();
  const toc = p.body.filter((b) => b.heading).map((b) => ({ id: slugify(b.heading!), label: b.heading! }));
  const related = posts.filter((x) => x.slug !== p.slug).slice(0, 2);
  // pull quote sits after the second block so it breaks up the text
  const pullAt = Math.min(1, p.body.length - 1);
  return (
    <>
      <ReadingProgress targetId="post-body" />
      <article className="px-4 pb-16 pt-14 sm:px-6 sm:pb-24 sm:pt-20">
        <div className="mx-auto max-w-6xl">
          <Link href="/blog" className="label-mono link-draw hover:text-zinc-900">← All posts</Link>
          <header className="mt-8 max-w-4xl">
            <p className="label-mono"><time dateTime={p.date}>{fmtDate(p.date)}</time> · {p.tag} · {p.readMinutes} min read</p>
            <h1 className="font-display mt-4 text-[2.5rem] sm:text-[4.25rem]">{p.title}</h1>
            <p className="mt-5 max-w-[60ch] text-xl leading-relaxed text-zinc-600">{p.excerpt}</p>
          </header>
          <div className="mt-12 grid gap-12 border-t border-zinc-200 pt-10 lg:grid-cols-[14rem_1fr] lg:gap-16">
            <aside className="lg:sticky lg:top-24 lg:self-start">
              {toc.length > 0 && (
                <nav aria-label="On this page">
                  <p className="label-mono mb-3 !text-zinc-900">On this page</p>
                  <ol className="space-y-2 border-l border-zinc-200 text-sm">
                    {toc.map((t, i) => (
                      <li key={t.id}>
                        <a href={`#${t.id}`} className="-ml-px flex gap-3 border-l border-transparent py-0.5 pl-4 text-zinc-600 transition-colors hover:border-lens-500 hover:text-zinc-900">
                          <span className="font-mono text-xs text-zinc-400">{String(i + 1).padStart(2, "0")}</span>{t.label}
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
              )}
            </aside>
            <div id="post-body" className="max-w-[65ch] text-[18px] leading-[1.75] text-zinc-800">
              {p.body.map((b, i) => (
                <div key={i}>
                  <Reveal as="section" className="mb-8">
                    {b.heading && <h2 id={slugify(b.heading)} className="font-display mb-3 mt-12 scroll-mt-24 text-[1.75rem] leading-[1.1] text-zinc-900">{b.heading}</h2>}
                    <p>{b.text}</p>
                  </Reveal>
                  {i === pullAt && p.pull && (
                    <Reveal as="span" className="my-12 block">
                      <figure className="border-l-[3px] border-lens-500 pl-6 sm:pl-8">
                        <blockquote className="font-display text-[1.75rem] leading-[1.1] text-zinc-950 sm:text-[2.25rem]">“{p.pull}”</blockquote>
                      </figure>
                    </Reveal>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </article>
      <section className="border-t border-zinc-200 bg-zinc-50 px-4 py-16 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-6xl">
          <p className="label-mono mb-6 flex items-center gap-3"><span className="h-px w-6 bg-zinc-400" aria-hidden />Keep reading</p>
          <div className="grid gap-4 md:grid-cols-2">
            {related.map((r, i) => (
              <Reveal key={r.slug} delay={i * 90}>
                <Link href={`/blog/${r.slug}`} className="group grid h-full overflow-hidden rounded-card border border-zinc-200 bg-white transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-zinc-900 sm:grid-cols-[11rem_1fr]">
                  <PostCover title={r.title} hideTitle tag={r.tag} minutes={r.readMinutes} className="min-h-32 !p-4 sm:min-h-0" />
                  <div className="flex flex-col justify-between gap-4 p-5">
                    <h3 className="font-display text-xl leading-[1.1]">{r.title}</h3>
                    <span className="inline-flex items-center gap-1.5 text-sm font-medium text-lens-600">Read <ArrowUpRight className="nudge size-4" aria-hidden /></span>
                  </div>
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
