import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/motion";
import { cn } from "@/lib/cn";
import { homeFeatures } from "@/content/home";
import { AiFragment, DiscoveryFragment, GrowthChart, KanbanMini, ReachMini, ReportStrip } from "./fragments";

type Card = { key: string; title: string; body: string; href: string; cta: string; span: string; dark?: boolean; wide?: boolean; Frag: React.ComponentType<{ dark?: boolean }> };
const f = (key: string) => homeFeatures.find((x) => x.key === key)!;

const cards: Card[] = [
  { ...f("discovery"), span: "lg:col-span-4", wide: true, Frag: DiscoveryFragment },
  { ...f("ai"), span: "lg:col-span-2", dark: true, Frag: AiFragment },
  { ...f("analytics"), span: "lg:col-span-3", dark: true, Frag: GrowthChart },
  { ...f("campaigns"), span: "lg:col-span-3", Frag: KanbanMini },
  { ...f("reports"), span: "lg:col-span-4", wide: true, Frag: ReportStrip },
  { key: "reach", title: "Know the reach before you brief", body: "Estimate impressions, CPM and CPE from a follower count, with every assumption shown.", href: "/tools/reach-calculator", cta: "Reach calculator", span: "lg:col-span-2", dark: true, Frag: ReachMini },
];

/** Asymmetric bento of live UI fragments. Each card is one link; fragments are decorative. */
export function FeatureBento() {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-6">
      {cards.map((c, i) => (
        <Reveal key={c.key} delay={(i % 2) * 90} className={cn("h-full", c.span)}>
          <article className={cn("lift group relative flex h-full flex-col gap-6 rounded-card border p-6 sm:p-7", c.dark ? "border-zinc-800 bg-zinc-950 text-white hover:border-zinc-500" : "border-zinc-200 bg-white hover:border-zinc-900", c.wide && "lg:flex-row lg:items-center lg:gap-12")}>
            <div className={cn(c.wide && "lg:w-[42%] lg:shrink-0")}>
              <h3 className="text-xl font-semibold leading-snug tracking-tight">{c.title}</h3>
              <p className={cn("mt-2 text-[15px] leading-relaxed", c.dark ? "text-zinc-400" : "text-zinc-600")}>{c.body}</p>
              <Link href={c.href} className={cn("link-draw mt-4 inline-flex items-center gap-1 text-sm font-medium after:absolute after:inset-0 after:content-['']", c.dark ? "text-white" : "text-zinc-950")}>
                {c.cta}<ArrowUpRight className="nudge size-3.5" aria-hidden />
              </Link>
            </div>
            <div className={cn("min-w-0 flex-1 self-stretch", !c.wide && "mt-auto")} aria-hidden><c.Frag dark={c.dark} /></div>
          </article>
        </Reveal>
      ))}
    </div>
  );
}
