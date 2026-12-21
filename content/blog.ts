export type Post = {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  readMinutes: number;
  tag: string;
  /** Optional pull quote shown mid-article. */
  pull?: string;
  body: { heading?: string; text: string }[];
};

export const posts: Post[] = [
  {
    slug: "micro-vs-macro-creators",
    title: "Micro or macro: how to split a creator budget",
    excerpt: "A practical way to decide between a few big names and many small ones, using engagement and cost per engagement.",
    date: "2026-10-14",
    readMinutes: 5,
    tag: "Strategy",
    pull: "A creator charging twice as much who delivers four times the engagements is cheaper, not dearer.",
    body: [
      { text: "Budget conversations often start with a false choice: a handful of famous creators or a crowd of small ones. The better question is what each rupee buys in engagement." },
      { heading: "Start from the goal", text: "Awareness campaigns reward reach, so larger accounts earn their fee. Consideration and conversion campaigns usually reward trust and niche fit, where smaller creators with engaged audiences often win." },
      { heading: "Measure cost per engagement", text: "Divide the fee by the sum of likes, comments and shares. A creator charging twice as much who delivers four times the engagements is cheaper, not dearer. Track it per creator so the next split is based on evidence." },
      { heading: "A simple starting split", text: "Many first campaigns do well with one anchor creator for reach and a bench of eight to ten micro creators for credibility. Revisit the ratio after your first report." },
    ],
  },
  {
    slug: "reading-engagement-rate",
    title: "Reading engagement rate without fooling yourself",
    excerpt: "Engagement rate is useful and easy to misread. Here is what to check before you trust a single number.",
    date: "2026-11-02",
    readMinutes: 4,
    tag: "Analytics",
    pull: "Engagement rate is a good first filter and a poor final verdict.",
    body: [
      { text: "Engagement rate is the share of followers who like or comment on a typical post. It is a good first filter and a poor final verdict." },
      { heading: "Look at the trend", text: "A creator at 4% who was at 6% a year ago tells a different story from one climbing from 2% to 4%. Monthly snapshots make the direction visible." },
      { heading: "Compare like with like", text: "Engagement falls as accounts grow, and varies by platform. Compare a creator against others of similar size on the same platform." },
      { heading: "Check the audience", text: "High engagement from the wrong city or age band will not move your product. Pair the rate with the audience split." },
    ],
  },
  {
    slug: "briefing-creators-well",
    title: "Five lines that make a creator brief work",
    excerpt: "Short, specific briefs get better content and fewer revisions. A template you can paste into your next campaign.",
    date: "2026-11-21",
    readMinutes: 3,
    tag: "Playbook",
    pull: "Creators know their audience better than you do. Give them constraints and leave room for their voice.",
    body: [
      { text: "The best briefs are short. Creators know their audience better than you do, so give them the constraints and leave room for their voice." },
      { heading: "The five lines", text: "State the goal, the one message that must land, the deliverables and dates, the things to avoid, and how success will be measured." },
      { heading: "Share the measure up front", text: "When creators know you will report on engagement and cost, expectations are clear and conversations about fees stay grounded." },
      { heading: "Keep the draft loop tight", text: "Agree on one round of feedback and a turnaround time. It protects both sides and keeps the campaign on schedule." },
    ],
  },
];
export const getPost = (slug: string) => posts.find((p) => p.slug === slug);
