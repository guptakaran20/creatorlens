import type { Metadata } from "next";
import { CtaBand, PageHero, Section } from "@/components/marketing/bits";
import { FeatureBento } from "@/components/marketing/bento";
import { MetricsBand } from "@/components/marketing/metrics-band";

export const metadata: Metadata = { title: "Product features", description: "Discovery, analytics, campaigns, reporting and an AI assistant, built to work together." };

export default function FeaturesPage() {
  return (
    <>
      <PageHero eyebrow="Product" title="Five tools, one set of creator data" body="Search, vet, plan, report. Each tool works alone, and they read from the same records, so nothing is copied between tabs." />
      <Section className="bg-zinc-50">
        <FeatureBento />
        <p className="label-mono mt-6">Interface fragments are illustrative and use sample data.</p>
      </Section>
      <MetricsBand />
      <CtaBand />
    </>
  );
}
