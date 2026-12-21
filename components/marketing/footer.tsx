import Link from "next/link";
import { Wordmark } from "@/components/ui/logo";
import { features } from "@/content/features";
import { comparisons } from "@/content/compare";
import { FooterWordmark } from "./footer-wordmark";

export function MarketingFooter() {
  const cols = [
    { title: "Product", links: features.map((f) => ({ href: `/features/${f.slug}`, label: f.name })) },
    { title: "Resources", links: [
      { href: "/blog", label: "Blog" }, { href: "/stories", label: "Stories" }, { href: "/tools/engagement-calculator", label: "Engagement calculator" },
      { href: "/tools/reach-calculator", label: "Reach calculator" },
      { href: "/tools/cost-estimator", label: "Cost estimator" }, { href: "/creators", label: "Creator directory" },
    ] },
    { title: "Compare", links: comparisons.map((c) => ({ href: `/compare/${c.slug}`, label: c.title.replace("CreatorLens ", "") })) },
    { title: "Company", links: [{ href: "/pricing", label: "Pricing" }, { href: "/login", label: "Log in" }, { href: "/styleguide", label: "Design system" }] },
  ];
  return (
    <footer className="relative overflow-hidden bg-zinc-950 text-zinc-400">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-[1.3fr_repeat(4,1fr)]">
          <div className="col-span-full lg:col-span-1">
            <Wordmark dark />
            <p className="mt-4 max-w-xs text-sm">Creator discovery, campaign tracking and reporting for brand and agency teams in India.</p>
          </div>
          {cols.map((c) => (
            <div key={c.title}>
              <h3 className="label-mono">{c.title}</h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                {c.links.map((l) => (
                  <li key={l.href}><Link href={l.href} className="link-draw transition-colors hover:text-white">{l.label}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-col gap-2 border-t border-white/10 pt-6 text-xs text-zinc-500 sm:flex-row sm:justify-between">
          <p>© 2026 CreatorLens · a portfolio project</p>
          <p>Demo data is synthetic unless a record is badged as collected from a public source.</p>
        </div>
      </div>
      <FooterWordmark />
    </footer>
  );
}
