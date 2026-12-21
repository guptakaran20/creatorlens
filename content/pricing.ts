export const plans = [
  {
    name: "Free",
    price: "₹0",
    monthly: 0 as number | null,
    cadence: "forever",
    blurb: "For solo marketers exploring the platform.",
    cta: "Start free",
    highlight: false,
    points: ["Browse the full creator directory", "3 saved lists", "1 active campaign", "10 AI searches a day", "Community support"],
  },
  {
    name: "Pro",
    price: "₹4,999",
    monthly: 4999 as number | null,
    cadence: "per seat, month",
    blurb: "For brands and small agencies running campaigns every month.",
    cta: "Start free trial",
    highlight: true,
    points: ["Everything in Free", "Unlimited lists and campaigns", "200 AI calls a day", "Shareable campaign reports", "CSV import and export", "Email support"],
  },
  {
    name: "Enterprise",
    price: "Custom",
    monthly: null as number | null,
    cadence: "annual",
    blurb: "For teams that need scale, controls and a named contact.",
    cta: "Talk to us",
    highlight: false,
    points: ["Everything in Pro", "Custom AI usage caps", "Data import pipelines", "Priority support and onboarding", "Security review on request"],
  },
];

export const comparison: { feature: string; free: string; pro: string; ent: string }[] = [
  { feature: "Creator directory access", free: "Full", pro: "Full", ent: "Full" },
  { feature: "Saved lists", free: "3", pro: "Unlimited", ent: "Unlimited" },
  { feature: "Active campaigns", free: "1", pro: "Unlimited", ent: "Unlimited" },
  { feature: "AI calls per day", free: "10", pro: "200", ent: "Custom" },
  { feature: "Side-by-side compare", free: "2 creators", pro: "4 creators", ent: "4 creators" },
  { feature: "Shareable reports", free: "No", pro: "Yes", ent: "Yes" },
  { feature: "CSV import and export", free: "Export", pro: "Yes", ent: "Yes" },
  { feature: "Team seats", free: "1", pro: "Per seat", ent: "Volume" },
  { feature: "Support", free: "Community", pro: "Email", ent: "Priority" },
];

export const pricingFaq = [
  { q: "Is there a real billing system behind these plans?", a: "No. CreatorLens is a portfolio demo, so there is no checkout. The plans show how pricing would be presented." },
  { q: "Where does the creator data come from?", a: "The demo directory is synthetic and labelled that way. Records collected from public sources carry a separate badge and a link back to where they were found." },
  { q: "What happens when I run out of AI calls?", a: "Searches, fit scores and drafts fall back to a transparent rule-based engine, and the interface marks those results as rule-based." },
  { q: "Can I bring my own creator data?", a: "Yes. Upload an NDJSON file or post to the import endpoint and records are upserted on platform plus external id." },
  { q: "Do creators know they are listed?", a: "Only public information is stored, each field keeps its source, and a creator can be removed on request." },
];
