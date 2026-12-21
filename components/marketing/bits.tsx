import { cn } from "@/lib/cn";
import { ButtonLink } from "@/components/ui/button";
import { Reveal, SplitHeadline } from "@/components/motion";
import { ArrowRight, BarChart3, FileText, Megaphone, Search, ShieldCheck, Sparkles } from "lucide-react";

export const iconMap = { search: Search, chart: BarChart3, megaphone: Megaphone, file: FileText, sparkles: Sparkles, shield: ShieldCheck } as const;

/** Page section. Tones: paper (default page colour), white, dark (ink). */
export function Section({ className, children, tone = "paper", id }: { className?: string; children: React.ReactNode; tone?: "paper" | "white" | "soft" | "dark"; id?: string }) {
  return (
    <section
      id={id}
      className={cn(
        "px-4 py-16 sm:px-6 sm:py-24",
        tone === "white" && "border-y border-zinc-200 bg-white",
        tone === "dark" && "bg-zinc-950 text-white",
        className,
      )}
    >
      <div className="mx-auto max-w-6xl">{children}</div>
    </section>
  );
}

/** Section heading: a small mono label with a rule, a headline that rises in word by word, optional body. Left-aligned by default. */
export function SectionHead({ eyebrow, title, body, center, dark, className }: { eyebrow?: string; title: string; body?: string; center?: boolean; dark?: boolean; className?: string }) {
  return (
    <div className={cn("mb-10 max-w-3xl sm:mb-12", center && "mx-auto text-center", className)}>
      {eyebrow && (
        <Reveal variant="fade">
          <p className={cn("label-mono mb-4 flex items-center gap-3", center && "justify-center", dark && "!text-zinc-400")}>
            <span className={cn("h-px w-6", dark ? "bg-zinc-600" : "bg-zinc-400")} aria-hidden />
            {eyebrow}
          </p>
        </Reveal>
      )}
      <SplitHeadline as="h2" text={title} className="font-display text-[2.25rem] sm:text-[3.25rem]" />
      {body && <Reveal delay={250}><p className={cn("mt-5 text-[17px] leading-relaxed", dark ? "text-zinc-400" : "text-zinc-600")}>{body}</p></Reveal>}
    </div>
  );
}

/** Inner-page header. Left-aligned, on paper, divided by a hairline; headline rises in word by word. */
export function PageHero({ eyebrow, title, body, children }: { eyebrow?: string; title: string; body?: string; children?: React.ReactNode }) {
  return (
    <div className="relative overflow-hidden border-b border-zinc-200 px-4 pb-12 pt-14 sm:px-6 sm:pb-16 sm:pt-20">
      <div className="dot-grid-light pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_65%)]" aria-hidden />
      <div className="relative mx-auto max-w-6xl">
        {eyebrow && (
          <Reveal variant="fade"><p className="label-mono mb-5 flex items-center gap-3"><span className="h-px w-6 bg-zinc-400" aria-hidden />{eyebrow}</p></Reveal>
        )}
        <SplitHeadline as="h1" text={title} className="font-display max-w-4xl text-[2.75rem] sm:text-[4.5rem]" />
        {body && <Reveal delay={300}><p className="mt-5 max-w-2xl text-lg leading-relaxed text-zinc-600">{body}</p></Reveal>}
        {children && <Reveal delay={420}><div className="mt-8 flex flex-wrap gap-3">{children}</div></Reveal>}
      </div>
    </div>
  );
}

export function CtaBand({ title = "Open the demo workspace", body = "2,000 sample creators, three campaigns and a finished report are already loaded. No sign-up." }: { title?: string; body?: string }) {
  return (
    <section className="grain relative overflow-hidden bg-zinc-950 px-4 py-20 text-white sm:px-6 sm:py-28">
      <div className="dot-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_bottom_left,black,transparent_70%)]" aria-hidden />
      <div className="pointer-events-none absolute -right-40 -top-40 size-[34rem] rounded-full bg-[radial-gradient(closest-side,rgba(255,77,0,0.22),transparent)]" aria-hidden />
      <div className="relative mx-auto flex max-w-6xl flex-col gap-10 md:flex-row md:items-end md:justify-between">
        <div className="max-w-3xl">
          <SplitHeadline as="h2" text={title} className="font-display text-[2.5rem] sm:text-[4rem]" />
          <Reveal delay={250}><p className="mt-4 text-[17px] text-zinc-400">{body}</p></Reveal>
        </div>
        <Reveal delay={350} className="flex shrink-0 flex-wrap gap-3">
          <ButtonLink href="/login" variant="coral" size="lg" className="group">Enter the demo<ArrowRight className="nudge size-4" aria-hidden /></ButtonLink>
          <ButtonLink href="/pricing" variant="light" size="lg">See pricing</ButtonLink>
        </Reveal>
      </div>
    </section>
  );
}
