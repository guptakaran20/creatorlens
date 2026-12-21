export type Story = {
  slug: string;
  company: string;
  industry: string;
  headline: string;
  summary: string;
  stats: { value: string; label: string }[];
  challenge: string;
  approach: string[];
  outcome: string;
  quote: { text: string; who: string };
};

export const stories: Story[] = [
  {
    slug: "skincare-launch",
    company: "Dewlight Skin",
    industry: "Beauty and personal care",
    headline: "A first creator campaign with a four-week lead time and a clear report",
    summary: "A new skincare label found twenty micro creators across three cities and reported results on day 30.",
    stats: [{ value: "20", label: "creators shortlisted" }, { value: "4 wks", label: "brief to live" }, { value: "3.9%", label: "blended engagement" }],
    challenge: "The team had never run a creator campaign and relied on a shared sheet of handles copied from feeds.",
    approach: [
      "Filtered for beauty and wellness creators in three target cities with engagement above 3%.",
      "Compared the finalists on audience age and city mix before sending outreach.",
      "Tracked every conversation on the campaign board and logged posts as they went live.",
    ],
    outcome: "The campaign report showed cost per engagement by creator, which shaped the next round's budget split.",
    quote: { text: "We could finally explain why we picked each creator.", who: "Marketing lead, Dewlight Skin" },
  },
  {
    slug: "agency-reporting",
    company: "Brightfield Collective",
    industry: "Boutique agency",
    headline: "Client reports in minutes instead of an afternoon of formulas",
    summary: "A five-person agency replaced hand-built decks with shareable campaign reports.",
    stats: [{ value: "6", label: "active client campaigns" }, { value: "-70%", label: "reporting time" }, { value: "1 link", label: "per client report" }],
    challenge: "Every client report meant rebuilding charts from exported numbers, and links to old decks lingered in inboxes.",
    approach: [
      "Logged delivered posts by CSV import at the end of each week.",
      "Used the generated KPIs and top performers as the backbone of each client update.",
      "Rotated the share token after each campaign closed so old links stopped working.",
    ],
    outcome: "Clients got a clean, always-current page, and the team spent the saved time on strategy calls.",
    quote: { text: "Rotating a link so an old campaign goes private is a small feature that I love.", who: "Founder, Brightfield Collective" },
  },
  {
    slug: "regional-foods",
    company: "Spice Route Pantry",
    industry: "Food and beverage",
    headline: "Reaching regional-language home cooks across four cities",
    summary: "A pantry brand used city and niche filters to build a regional creator roster on a modest budget.",
    stats: [{ value: "4", label: "cities covered" }, { value: "₹1.8L", label: "total budget" }, { value: "8 of 10", label: "creators completed" }],
    challenge: "Broad influencer lists skewed to a few metros and ignored the home cooks the brand actually wanted.",
    approach: [
      "Searched in plain English for food creators in four target cities under 100k followers.",
      "Scored each shortlisted creator against the brief and kept the strongest fits.",
      "Used estimated audience city splits to avoid creators whose followers lived elsewhere.",
    ],
    outcome: "Eight of ten invited creators delivered, and the report made the case for a second festive campaign.",
    quote: { text: "The city filter alone saved us from a very expensive mistake.", who: "Brand manager, Spice Route Pantry" },
  },
];
export const getStory = (slug: string) => stories.find((s) => s.slug === slug);
