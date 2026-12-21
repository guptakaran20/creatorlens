export type Feature = {
  slug: string;
  icon: "search" | "chart" | "megaphone" | "file" | "sparkles";
  name: string;
  short: string;
  headline: string;
  intro: string;
  highlights: { title: string; body: string }[];
  workflow: { title: string; body: string }[];
  cta: string;
};

export const features: Feature[] = [
  {
    slug: "discovery",
    icon: "search",
    name: "Creator discovery",
    short: "Filter thousands of creators by platform, niche, city, reach and engagement in seconds.",
    headline: "Find creators who fit the brief, not just the follower count",
    intro:
      "Stack filters the way you think about a campaign. Platform, niche, city, follower range, engagement, price ceiling and whether we hold a public contact. Every result shows where its data came from.",
    highlights: [
      { title: "Layered filters", body: "Combine platform, multi-niche, follower range, minimum engagement, city and maximum price. Filters live in the URL, so a search is a shareable link." },
      { title: "Table or grid", body: "Scan dense rows when you are screening, flip to cards when you are curating. Sort by followers, engagement, price or recency." },
      { title: "Bulk actions", body: "Select a page of creators and add them to a list, compare them side by side, or send them straight into a campaign." },
      { title: "Honest provenance", body: "Each profile carries a data-origin badge, so you always know whether a number is synthetic demo data or collected from a public source." },
    ],
    workflow: [
      { title: "Set the shape of the audience", body: "Start broad with a niche and a city, then tighten reach and engagement." },
      { title: "Screen quickly", body: "Sort, skim and tick the creators worth a closer look." },
      { title: "Hand off", body: "Save to a list or open a side-by-side comparison with one click." },
    ],
    cta: "Start discovering",
  },
  {
    slug: "analytics",
    icon: "chart",
    name: "Creator analytics",
    short: "Growth curves, engagement benchmarks and audience estimates on every profile.",
    headline: "Know a creator's trajectory before you send the first message",
    intro:
      "Twelve months of monthly snapshots turn a single follower number into a story. See who is growing, who is flat, and whose engagement is slipping, then check the audience split for fit.",
    highlights: [
      { title: "Growth over time", body: "A monthly follower and engagement history for every creator, charted so trends jump out." },
      { title: "Engagement in context", body: "Average likes, comments and views next to the engagement rate, so a single viral post cannot mislead you." },
      { title: "Audience estimates", body: "Gender, age bands, top cities and countries, clearly labelled as estimates unless a platform has verified them." },
      { title: "Side-by-side compare", body: "Put up to four creators in one view with the strongest value in each row highlighted and growth overlaid on one chart." },
    ],
    workflow: [
      { title: "Open a profile", body: "Headline stats, growth and engagement at the top." },
      { title: "Check audience fit", body: "Do their top cities and age bands match your buyers?" },
      { title: "Compare finalists", body: "Overlay growth curves and pick with evidence." },
    ],
    cta: "Explore analytics",
  },
  {
    slug: "campaigns",
    icon: "megaphone",
    name: "Campaign management",
    short: "A board from shortlisted to completed, with briefs, outreach drafts and fees in one place.",
    headline: "Run the whole campaign from one board",
    intro:
      "Create a campaign with a brief, goal, budget and target cities. Then move creators across a simple board as conversations progress, with the fee and fit score visible on every card.",
    highlights: [
      { title: "Drag-and-drop board", body: "Shortlisted, contacted, negotiating, confirmed, live, completed and declined. Changes persist the moment you drop a card." },
      { title: "Brief and budget", body: "Keep the goal, dates, niches and cities next to the work so nobody has to hunt for the brief." },
      { title: "Outreach drafts", body: "Generate a short first message in the tone you pick, edit it, copy it or open it in your mail app, and track its status." },
      { title: "Posts and results", body: "Log delivered posts by hand or import them from a CSV, then watch the campaign report fill in." },
    ],
    workflow: [
      { title: "Draft the brief", body: "Goal, budget, dates, niches and cities in one short form." },
      { title: "Build the shortlist", body: "Pull creators in from discovery or an existing list." },
      { title: "Move them to live", body: "Drag cards across the board as deals progress." },
    ],
    cta: "Plan a campaign",
  },
  {
    slug: "reporting",
    icon: "file",
    name: "Reporting",
    short: "Reach, views, engagement, CPE and CPM with a share link clients can open without an account.",
    headline: "Turn delivered posts into a report your client can read in a minute",
    intro:
      "Campaign reports compute the numbers that matter from the posts you log: reach, views, engagements, engagement rate, cost per engagement and cost per thousand views.",
    highlights: [
      { title: "The numbers that matter", body: "Reach, views, engagements, ER, CPE, CPM and spend, summarised at the top with a per-creator table beneath." },
      { title: "Top performers", body: "See which creators and which platforms earned their fee, and which did not." },
      { title: "Share links you control", body: "Create a read-only public link, rotate the token at any time, or switch sharing off. Old links stop working immediately." },
      { title: "CSV in, CSV out", body: "Import posts from a spreadsheet and export lists when a colleague prefers one." },
    ],
    workflow: [
      { title: "Log the posts", body: "Add them manually or upload a CSV." },
      { title: "Review the report", body: "KPIs, top performers and a platform breakdown." },
      { title: "Share it", body: "Send a link that works without a login, and revoke it whenever you like." },
    ],
    cta: "See a sample report",
  },
  {
    slug: "ai",
    icon: "sparkles",
    name: "AI assistant",
    short: "Search in plain English, score creator fit against a brief, and draft outreach. Works without a key too.",
    headline: "Ask for what you want in plain words",
    intro:
      "Type \"fitness creators in Pune under 50k followers with strong engagement\" and the assistant turns it into editable filters. It can also score how well a creator fits a campaign and draft a first message.",
    highlights: [
      { title: "Natural-language search", body: "Your sentence becomes filter chips you can edit, with a one-line explanation of how it was understood." },
      { title: "Fit scores with reasons", body: "A 0 to 100 score with the reasons behind it, the risks to watch and suggested deliverables." },
      { title: "Always available", body: "When no AI key is configured, or the model is unavailable, a transparent rule-based engine takes over and the interface says so." },
      { title: "Cached and capped", body: "Repeated questions are answered from a cache, and a daily cap keeps usage predictable." },
    ],
    workflow: [
      { title: "Describe the creator", body: "In your own words, with numbers if you have them." },
      { title: "Adjust the chips", body: "Tweak what was parsed before running the search." },
      { title: "Score and shortlist", body: "Run fit scoring across results and keep the best." },
    ],
    cta: "Try AI search",
  },
];

export const getFeature = (slug: string) => features.find((f) => f.slug === slug);
