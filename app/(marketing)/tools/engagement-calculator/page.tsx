import type { Metadata } from "next";
import { CtaBand, PageHero, Section } from "@/components/marketing/bits";
import { ER_BANDS } from "@/lib/calc/engagement";
import { TIERS } from "@/lib/calc/reach";
import { EngagementCalculator } from "./calculator";
import { Explainer, Faq, type FaqItem } from "../_components/tool-ui";

export const metadata: Metadata = {
  title: "Engagement rate calculator for Instagram creators",
  description: "Work out an influencer's engagement rate from followers, likes, comments and shares, and compare it with typical ranges for nano, micro, mid and macro creators in India.",
  alternates: { canonical: "/tools/engagement-calculator" },
};

const faqs: FaqItem[] = [
  { q: "What is a good engagement rate on Instagram in India?", a: "It depends on size. Creators under 10K followers often sit between 4% and 8%, 10K to 100K between 2.5% and 5%, and accounts above 1 million usually land under 2%. Smaller audiences are tighter, so the same number means different things at different sizes." },
  { q: "How is engagement rate calculated?", a: "Add the average likes, comments and shares per post, divide by followers, and multiply by 100. This calculator uses followers as the base. Some agencies divide by reach or views instead; that gives a higher number and isn't comparable." },
  { q: "Should I include saves?", a: "Saves are a strong signal but creators can only see their own, and brands rarely get them before a deal. If you have them, add them to shares. Keep the method the same across every creator you compare." },
  { q: "Why does engagement rate fall as followers grow?", a: "Large accounts include more passive and older followers, and the feed shows each post to a smaller share of them. The drop is normal, which is why the benchmark band changes by tier." },
  { q: "Can engagement rate be faked?", a: "Yes. Bought likes and comment pods inflate it. Check that comments are specific, that likes and comments move together across posts, and that follower growth is steady rather than in jumps." },
];

export default function Page() {
  return (
    <>
      <PageHero eyebrow="Free tool" title="Engagement rate calculator" body="Enter a creator's followers and average interactions. See the rate, and where it sits against creators of the same size." />
      <Section className="py-12 sm:py-16"><EngagementCalculator /></Section>
      <Section tone="white">
        <Explainer label="How it's calculated" title="Interactions divided by followers">
          <p className="font-mono text-sm text-zinc-900">engagement rate = (likes + comments + shares) / followers × 100</p>
          <p>Averages over the last 10 to 12 posts smooth out one-off spikes. The benchmark bands below are rough guides for Instagram in India, set from typical creator performance. Treat them as a starting point, not a standard.</p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[22rem] border-t border-zinc-300 text-left text-sm">
              <thead><tr className="label-mono border-b border-zinc-200"><th className="py-2 pr-4 font-normal">Tier</th><th className="py-2 pr-4 font-normal">Followers</th><th className="py-2 font-normal">Typical rate</th></tr></thead>
              <tbody className="divide-y divide-zinc-200">
                {TIERS.map((t) => (
                  <tr key={t.id}><td className="py-2 pr-4 text-zinc-900">{t.label}</td><td className="py-2 pr-4">{t.range}</td><td className="py-2 font-mono tnum text-zinc-900">{ER_BANDS[t.id][0]}% to {ER_BANDS[t.id][1]}%</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </Explainer>
      </Section>
      <Section>
        <Explainer label="Questions" title="About engagement rate"><Faq items={faqs} /></Explainer>
      </Section>
      <CtaBand />
    </>
  );
}
