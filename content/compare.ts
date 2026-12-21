export type Comparison = {
  slug: string;
  title: string;
  short: string;
  intro: string;
  rows: { topic: string; them: string; us: string }[];
  verdict: string;
};

export const comparisons: Comparison[] = [
  {
    slug: "vs-spreadsheets",
    title: "CreatorLens vs spreadsheets",
    short: "Spreadsheets are flexible, but they do not discover creators, track growth or build reports for you.",
    intro: "A shared sheet is a fine start. It starts to hurt when the list passes a few hundred rows, three people edit it, and the client asks for a report.",
    rows: [
      { topic: "Finding creators", them: "Copy handles in by hand from many tabs and browsers.", us: "Filter a searchable directory by platform, niche, city and engagement." },
      { topic: "Keeping data fresh", them: "Numbers go stale the day you paste them.", us: "Monthly snapshots show growth, with the source and date on every record." },
      { topic: "Tracking deals", them: "A status column that nobody updates.", us: "A board where moving a card is the update." },
      { topic: "Reporting", them: "Rebuild formulas and charts for each campaign.", us: "KPIs, CPE and CPM computed from logged posts, plus a share link." },
      { topic: "Collaboration", them: "Version conflicts and overwritten cells.", us: "One workspace with lists and campaigns everyone sees." },
    ],
    verdict: "Keep the spreadsheet for odd one-off analysis. Move discovery, deal tracking and reporting somewhere built for them.",
  },
  {
    slug: "vs-manual-outreach",
    title: "CreatorLens vs manual outreach",
    short: "Scrolling feeds and DMing one by one works until you need to do it repeatedly and prove it worked.",
    intro: "Manual outreach is how many first campaigns happen. It is slow to scale, hard to audit and easy to lose track of.",
    rows: [
      { topic: "Sourcing", them: "Hours of scrolling and saving posts.", us: "Filters and natural-language search narrow thousands to a shortlist." },
      { topic: "Vetting", them: "Eyeball the feed and guess at engagement.", us: "Engagement rate, growth history and audience estimates on one page." },
      { topic: "First message", them: "Write each one from scratch.", us: "Draft a tailored message in seconds, then edit it." },
      { topic: "Follow-up", them: "Scattered threads and forgotten replies.", us: "Message status and campaign stage tracked on the board." },
      { topic: "Proof", them: "Screenshots in a slide deck.", us: "A live report you can share with one link." },
    ],
    verdict: "Personal outreach still wins on warmth. CreatorLens removes the sourcing, vetting and tracking that surround it.",
  },
  {
    slug: "vs-agency-retainer",
    title: "CreatorLens vs an agency retainer",
    short: "Retainers buy expertise and execution. A tool buys transparency and speed. Many teams want both.",
    intro: "An agency can run campaigns end to end, at a price and with less visibility. A self-serve tool puts the data in your hands.",
    rows: [
      { topic: "Cost shape", them: "A monthly retainer regardless of activity.", us: "A flat seat price you can scale up or down." },
      { topic: "Visibility", them: "You receive curated decks.", us: "You see the same lists, scores and numbers the team sees." },
      { topic: "Speed", them: "Turnaround measured in days.", us: "Shortlists in minutes, outreach drafts in seconds." },
      { topic: "Control", them: "Selection happens off-screen.", us: "Every shortlist decision is yours, with evidence attached." },
      { topic: "Hands-on help", them: "Strategy, negotiation and production included.", us: "Your team does the work, with software doing the heavy lifting." },
    ],
    verdict: "If you have in-house capacity, a tool is the lean choice. If you do not, an agency using a tool like this is a good middle ground.",
  },
];
export const getComparison = (slug: string) => comparisons.find((c) => c.slug === slug);
