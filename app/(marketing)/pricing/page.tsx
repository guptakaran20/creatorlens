import type { Metadata } from "next";
import { CtaBand, PageHero, Section, SectionHead } from "@/components/marketing/bits";
import { PricingPlans } from "@/components/marketing/pages/pricing-plans";
import { Faq } from "@/components/marketing/pages/faq";
import { CheckMark, DashMark } from "@/components/marketing/pages/marks";
import { Reveal } from "@/components/motion";
import { comparison, plans, pricingFaq } from "@/content/pricing";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Pricing", description: "Plans for solo marketers, growing teams and enterprises. Demo only, no billing." };

function Cell({ v, strong }: { v: string; strong?: boolean }) {
  if (v === "Yes") return <CheckMark />;
  if (v === "No") return <DashMark />;
  return <span className={cn("font-mono tnum", strong ? "text-zinc-900" : "text-zinc-600")}>{v}</span>;
}

export default function PricingPage() {
  return (
    <>
      <PageHero eyebrow="Pricing" title="Three plans, priced per seat" body="CreatorLens is a portfolio demo and has no billing. These are the plans as they would be presented." />
      <Section className="pb-16 sm:pb-24">
        <PricingPlans plans={plans} />
      </Section>
      <Section tone="white">
        <SectionHead eyebrow="Detail" title="Plan by plan" />
        <Reveal>
          <table className="w-full text-left text-[13px] sm:text-sm">
            <thead>
              <tr>
                {["Feature", "Free", "Pro", "Enterprise"].map((h, i) => (
                  <th key={h} scope="col" className={cn("label-mono sticky top-[4.0625rem] z-10 border-b border-zinc-900 bg-white py-3 pr-2 font-normal sm:pr-4", i === 2 && "!text-zinc-900")}>
                    {h === "Pro" ? <span className="rounded-full bg-zinc-950 px-2 py-0.5 !text-white">Pro</span> : h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200">
              {comparison.map((r) => (
                <tr key={r.feature} className="transition-colors hover:bg-zinc-50">
                  <th scope="row" className="py-3.5 pr-2 font-medium sm:pr-4">{r.feature}</th>
                  <td className="py-3.5 pr-2 sm:pr-4"><Cell v={r.free} /></td>
                  <td className="py-3.5 pr-2 sm:pr-4"><Cell v={r.pro} strong /></td>
                  <td className="py-3.5"><Cell v={r.ent} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Reveal>
      </Section>
      <Section>
        <div className="grid gap-10 lg:grid-cols-[1fr_2fr]">
          <SectionHead eyebrow="FAQ" title="Questions people ask" className="mb-0" />
          <Reveal><Faq items={pricingFaq} /></Reveal>
        </div>
      </Section>
      <CtaBand />
    </>
  );
}
