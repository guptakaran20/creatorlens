import type { Metadata } from "next";
import { CtaBand, PageHero, Section } from "@/components/marketing/bits";
import {
  CROSS_CREATOR_OVERLAP, ENGAGEMENT_OF_REACH, ENGAGEMENT_TIER_MULT, FORMATS, IMPRESSIONS_PER_REACH, REACH_RATE, SAME_CREATOR_OVERLAP, TIERS, VIEWS_BAND,
  type ContentFormat,
} from "@/lib/calc/reach";
import { ReachCalculator } from "./calculator";
import { Explainer, Faq, type FaqItem } from "../_components/tool-ui";

export const metadata: Metadata = {
  title: "Influencer reach calculator: estimate reach and impressions",
  description: "Estimate an influencer's reach, impressions, engagements, CPM and CPE for Reels, posts, Stories, YouTube videos and Shorts. Conservative, transparent assumptions by follower tier.",
  alternates: { canonical: "/tools/reach-calculator" },
  openGraph: { title: "Influencer reach calculator", description: "Reach, impressions and CPM for an influencer campaign, with the assumptions shown.", type: "website" },
};

const faqs: FaqItem[] = [
  { q: "What is the difference between reach and impressions?", a: "Reach counts unique accounts that saw the content. Impressions count every view, including repeat views by the same person, so impressions are always equal to or higher than reach." },
  { q: "How many followers see an influencer's post?", a: "Far fewer than the follower count for static posts and Stories, often 5% to 25%. Reels and Shorts are recommended to non-followers, so small accounts can reach more people than they have followers." },
  { q: "Why does reach not add up across several posts?", a: "Many of the same people see a creator's repeat posts. The calculator assumes 35% of every later post reaches people already counted, and 10% overlap between different creators at scale." },
  { q: "What is a good CPM for influencer marketing in India?", a: "As a rough guide, ₹100 to ₹400 per thousand impressions is common for Reels with micro and mid-tier creators. Cheaper is not automatically better; check whether the audience is in your target city and age group." },
  { q: "Should I use average views instead of followers?", a: "Yes, when you can get it. Ask the creator for a screenshot of the last 10 posts' insights. Average views reflect what the audience actually watches, so the calculator treats it as the primary signal." },
];

const fmt = (r: [number, number]) => `${Math.round(r[0] * 100)}–${Math.round(r[1] * 100)}%`;

export default function Page() {
  const formats = Object.keys(FORMATS) as ContentFormat[];
  return (
    <>
      <PageHero eyebrow="Free tool" title="Influencer reach calculator" body="Estimate the reach, impressions and engagements of an influencer campaign, and what each costs, before you pay for it." />
      <Section className="py-12 sm:py-16"><ReachCalculator /></Section>
      <Section tone="white">
        <Explainer label="Assumptions" title="Every number is on the page">
          <p>These are conservative planning assumptions for the Indian market, not platform data. They are used exactly as shown. Real performance varies by niche, audience quality and content.</p>
          <div>
            <p className="label-mono mb-2">Reach per post as a share of followers (Story: per frame; YouTube long-form: first 30 days)</p>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[34rem] border-t border-zinc-300 text-left text-sm">
                <thead>
                  <tr className="label-mono border-b border-zinc-200">
                    <th className="py-2 pr-4 font-normal">Format</th>
                    {TIERS.map((t) => <th key={t.id} className="py-2 pr-4 font-normal">{t.label}<span className="block text-zinc-400">{t.range}</span></th>)}
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200">
                  {formats.map((f) => (
                    <tr key={f}>
                      <td className="py-2 pr-4 text-zinc-900">{FORMATS[f].label}</td>
                      {TIERS.map((t) => <td key={t.id} className="py-2 pr-4 font-mono tnum text-zinc-900">{fmt(REACH_RATE[f][t.id])}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div>
            <p className="label-mono mb-2">Impressions and engagement</p>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[22rem] border-t border-zinc-300 text-left text-sm">
                <thead><tr className="label-mono border-b border-zinc-200"><th className="py-2 pr-4 font-normal">Format</th><th className="py-2 pr-4 font-normal">Impressions per reach</th><th className="py-2 font-normal">Engagement of reach</th></tr></thead>
                <tbody className="divide-y divide-zinc-200">
                  {formats.map((f) => (
                    <tr key={f}><td className="py-2 pr-4 text-zinc-900">{FORMATS[f].label}</td><td className="py-2 pr-4 font-mono tnum text-zinc-900">{IMPRESSIONS_PER_REACH[f].toFixed(2)}×</td><td className="py-2 font-mono tnum text-zinc-900">{(ENGAGEMENT_OF_REACH[f] * 100).toFixed(1)}%</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>Engagement is multiplied by a tier factor: {TIERS.map((t) => `${t.label} ${ENGAGEMENT_TIER_MULT[t.id]}×`).join(", ")}.</li>
            <li>Average views, when entered, are divided by impressions per reach to get unique reach, then given a ±15% band ({VIEWS_BAND[0]}× to {VIEWS_BAND[1]}×).</li>
            <li>Repeat posts by one creator: {Math.round(SAME_CREATOR_OVERLAP * 100)}% of each later post reaches people already counted.</li>
            <li>Different creators: up to {Math.round(CROSS_CREATOR_OVERLAP * 100)}% audience overlap, applied as 1 − 0.10 × (n − 1) / n.</li>
            <li>CPM = fee ÷ impressions × 1,000. CPE = fee ÷ engagements. The range runs from the high reach case to the low one.</li>
          </ul>
        </Explainer>
      </Section>
      <Section>
        <Explainer label="Questions" title="About reach and impressions"><Faq items={faqs} /></Explainer>
      </Section>
      <CtaBand />
    </>
  );
}
