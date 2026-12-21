export const homeFeatures = [
  { key: "discovery", title: "Search the way you'd brief an agency", body: "Filter by platform, niche, city, reach, engagement and price, or type a sentence and edit what we parsed. Share the exact search as a link.", href: "/features/discovery", cta: "Discovery" },
  { key: "analytics", title: "Twelve months of growth, not a screenshot", body: "Follower history, engagement against niche benchmarks, and audience estimates that are labelled as estimates.", href: "/features/analytics", cta: "Analytics" },
  { key: "campaigns", title: "A board for every campaign", body: "Move creators from shortlisted to live with the fee, the fit score and the outreach thread beside them.", href: "/features/campaigns", cta: "Campaigns" },
  { key: "reports", title: "A report the client opens without a login", body: "Reach, views, engagement rate, CPE and CPM on one page. Rotate or revoke the share link whenever you like.", href: "/features/reporting", cta: "Reporting" },
  { key: "ai", title: "AI that gives its reasons", body: "Plain-English search and fit scoring that say why a creator matched. A rule-based engine takes over when AI is off.", href: "/features/ai", cta: "AI features" },
] as const;

export const steps = [
  { title: "Describe who you need", body: "Use filters or type a sentence. Edit the parsed result until it matches your plan." },
  { title: "Shortlist with evidence", body: "Compare growth, engagement and audience mix, then add finalists to a list or campaign." },
  { title: "Run it and report", body: "Track outreach and fees, log posts, and share a report your client can open directly." },
];

export const metrics = [
  { value: 2000, suffix: "+", label: "creator profiles in the demo directory" },
  { value: 12, label: "monthly snapshots per creator" },
  { value: 15, label: "Indian cities covered" },
  { value: 1, prefix: "<", suffix: " min", label: "from brief to first shortlist" },
] as { value: number; prefix?: string; suffix?: string; label: string }[];

/** Synthetic sample creators for the marquee band. Not real people. */
export const sampleCreators = [
  { name: "Meera Kapoor", niche: "Beauty", city: "Mumbai", followers: "84.2K", er: "5.1%" },
  { name: "Kabir Menon", niche: "Tech", city: "Bengaluru", followers: "212K", er: "3.4%" },
  { name: "Tara Joshi", niche: "Wellness", city: "Pune", followers: "46.8K", er: "6.2%" },
  { name: "Anjali Nair", niche: "Skincare", city: "Kochi", followers: "31.5K", er: "7.0%" },
  { name: "Ira Bose", niche: "Comedy", city: "Kolkata", followers: "129K", er: "4.0%" },
  { name: "Dev Rathi", niche: "Fitness", city: "Pune", followers: "63.0K", er: "5.4%" },
  { name: "Sana Qureshi", niche: "Beauty", city: "Hyderabad", followers: "58.1K", er: "4.3%" },
  { name: "Aarav Shah", niche: "Tech", city: "Ahmedabad", followers: "96.4K", er: "6.1%" },
  { name: "Isha Patil", niche: "Yoga", city: "Pune", followers: "27.6K", er: "6.9%" },
  { name: "Rohan Desai", niche: "Fitness", city: "Surat", followers: "88.2K", er: "4.4%" },
  { name: "Zoya Khan", niche: "Gadgets", city: "Delhi", followers: "71.3K", er: "5.0%" },
  { name: "Neel Iyer", niche: "Food", city: "Chennai", followers: "142K", er: "3.9%" },
  { name: "Pooja Reddy", niche: "Travel", city: "Hyderabad", followers: "54.7K", er: "5.6%" },
  { name: "Vikram Sethi", niche: "Finance", city: "Jaipur", followers: "176K", er: "3.1%" },
];

export const freeTools = [
  { href: "/tools/engagement-calculator", title: "Engagement rate calculator", body: "Likes, comments and followers in; a rate and a niche benchmark out." },
  { href: "/tools/reach-calculator", title: "Reach calculator", body: "Estimate how many people a set of posts is likely to reach." },
  { href: "/tools/cost-estimator", title: "Campaign cost estimator", body: "A rough rupee budget for a creator mix before you brief anyone." },
];

export const testimonial = {
  text: "We went from a messy sheet to a shortlist we could defend in a single afternoon. The report at the end sold the next campaign for us.",
  who: "Head of Growth",
  org: "a consumer brand",
};
