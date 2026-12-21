import type { Metadata } from "next";
import { CtaBand, PageHero, Section } from "@/components/marketing/bits";
import { FEE_PER_POST, PLATFORM_FEE_MULT } from "@/lib/calc/cost";
import { TIERS } from "@/lib/calc/reach";
import { formatINR } from "@/lib/calc/format";
import { CostEstimator } from "./estimator";
import { Explainer, Faq, type FaqItem } from "../_components/tool-ui";

export const metadata: Metadata = {
  title: "Influencer campaign cost estimator (India, in rupees)",
  description: "Estimate an influencer marketing budget in rupees by platform, creator tier, number of creators and posts. Rough per-post fee ranges for Indian nano, micro, mid and macro creators.",
  alternates: { canonical: "/tools/cost-estimator" },
};

const faqs: FaqItem[] = [
  { q: "How much do influencers charge in India?", a: "As a rough guide for an Instagram Reel: ₹1,500 to ₹8,000 for nano creators, ₹8,000 to ₹45,000 for micro, ₹45,000 to ₹1.5 lakh for mid-tier and ₹1.5 to ₹5 lakh for macro. Individual quotes vary widely by niche and demand." },
  { q: "Why is YouTube priced higher here?", a: "A YouTube integration takes more production work and keeps working for months through search. The estimator applies a 1.6 times multiplier to the Instagram range." },
  { q: "Do these figures include usage rights or whitelisting?", a: "No. Paid usage, whitelisting, exclusivity windows and raw footage are normally priced on top, often 20% to 100% of the base fee depending on duration." },
  { q: "Is it better to hire many small creators or a few large ones?", a: "Many micro creators usually give higher engagement and lower cost per engagement, but more coordination. A few larger names buy reach faster. Use the reach calculator to compare cost per thousand impressions for both plans." },
  { q: "Are the ranges a rate card?", a: "No. They are planning ranges for sizing a budget before you ask for quotes. Always collect actual quotes and compare them against performance data." },
];

export default function Page() {
  return (
    <>
      <PageHero eyebrow="Free tool" title="Campaign cost estimator" body="Get a ballpark budget in rupees before you build a shortlist." />
      <Section className="py-12 sm:py-16"><CostEstimator /></Section>
      <Section tone="white">
        <Explainer label="How it's calculated" title="A fee range per post, multiplied out">
          <p className="font-mono text-sm text-zinc-900">budget = fee per post × creators × posts per creator</p>
          <p>Each tier has a low and high fee for one Instagram Reel. YouTube is that range × {PLATFORM_FEE_MULT.youtube}. These are rough Indian-market guides, rounded to the nearest ₹500.</p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[24rem] border-t border-zinc-300 text-left text-sm">
              <thead><tr className="label-mono border-b border-zinc-200"><th className="py-2 pr-4 font-normal">Tier</th><th className="py-2 pr-4 font-normal">Followers</th><th className="py-2 font-normal">Per Reel</th></tr></thead>
              <tbody className="divide-y divide-zinc-200">
                {TIERS.map((t) => (
                  <tr key={t.id}><td className="py-2 pr-4 text-zinc-900">{t.label}</td><td className="py-2 pr-4">{t.range}</td><td className="py-2 font-mono tnum text-zinc-900">{formatINR(FEE_PER_POST[t.id][0])} to {formatINR(FEE_PER_POST[t.id][1])}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </Explainer>
      </Section>
      <Section>
        <Explainer label="Questions" title="About influencer pricing"><Faq items={faqs} /></Explainer>
      </Section>
      <CtaBand />
    </>
  );
}
