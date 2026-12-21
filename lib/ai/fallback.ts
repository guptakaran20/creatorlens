export type CreatorLite = {
  id?: string;
  handle?: string;
  name?: string;
  platform?: string;
  niches: string; // comma-separated
  city: string;
  followers: number;
  engagementRate: number;
  priceMin: number;
  priceMax: number;
  bio?: string;
  language?: string | null;
};
export type CampaignLite = {
  name?: string;
  brief?: string;
  goal?: string;
  budget: number;
  niches: string; // comma-separated
  targetCities: string; // comma-separated
};
export type Fit = {
  score: number;
  verdict: "strong" | "good" | "weak";
  reasons: string[];
  risks: string[];
  suggestedDeliverables: string[];
};
export type Filters = {
  platforms?: string[];
  niches?: string[];
  cities?: string[];
  followersMin?: number;
  followersMax?: number;
  erMin?: number;
  priceMax?: number;
  keywords?: string[];
  sort?: "followers" | "er" | "price" | "recent";
};

const csv = (s: string) => s.split(",").map((x) => x.trim().toLowerCase()).filter(Boolean);
export const MEDIAN_ER = 3.0;

export const NICHE_SYNONYMS: Record<string, string[]> = {
  fashion: ["fashion", "style", "outfit", "clothing", "ootd"],
  beauty: ["beauty", "makeup", "skincare", "cosmetics"],
  fitness: ["fitness", "gym", "workout", "yoga"],
  food: ["food", "foodie", "cooking", "recipe", "recipes", "chef", "restaurant"],
  travel: ["travel", "traveller", "traveler", "wanderlust", "trip"],
  tech: ["tech", "technology", "gadget", "gadgets", "smartphone", "software"],
  finance: ["finance", "investing", "money", "stocks", "personal finance"],
  parenting: ["parenting", "mom", "mother", "dad", "baby", "kids"],
  gaming: ["gaming", "gamer", "esports", "games"],
  comedy: ["comedy", "funny", "humor", "humour", "memes"],
  education: ["education", "learning", "study", "tutorial", "teacher"],
  "home decor": ["home decor", "decor", "interior", "interiors", "diy"],
  photography: ["photography", "photographer", "photo"],
  wellness: ["wellness", "meditation", "mental health", "mindfulness"],
  sustainability: ["sustainability", "sustainable", "eco", "zero waste"],
};
export const CITY_LIST = [
  "Mumbai", "Delhi", "Bengaluru", "Pune", "Hyderabad", "Chennai", "Kolkata", "Ahmedabad",
  "Jaipur", "Kochi", "Chandigarh", "Lucknow", "Indore", "Goa", "Surat",
];
const CITY_ALIASES: Record<string, string> = {
  bangalore: "Bengaluru", bombay: "Mumbai", "new delhi": "Delhi", calcutta: "Kolkata", madras: "Chennai",
};

function nicheMatches(text: string): string[] {
  const t = text.toLowerCase();
  return Object.entries(NICHE_SYNONYMS)
    .filter(([, syns]) => syns.some((s) => new RegExp(`\\b${s}\\b`).test(t)))
    .map(([n]) => n);
}

function followerTier(f: number): [string, number] {
  if (f >= 1_000_000) return ["mega", 4];
  if (f >= 100_000) return ["macro", 8];
  if (f >= 10_000) return ["micro", 10];
  return ["nano", 6];
}

/** Niche overlap 35, city 15, ER vs median 25, price vs budget 15, follower tier 10. */
export function heuristicFit(creator: CreatorLite, campaign: CampaignLite): Fit {
  const reasons: string[] = [];
  const risks: string[] = [];
  const cn = csv(creator.niches);
  const wanted = csv(campaign.niches);
  const overlap = cn.filter((n) => wanted.includes(n));
  let score = 0;

  if (wanted.length === 0) score += 17;
  else score += Math.round(35 * (overlap.length / wanted.length));
  if (overlap.length) reasons.push(`Covers ${overlap.join(", ")} which the campaign targets`);
  else if (wanted.length) risks.push("No niche overlap with the campaign");

  const cities = csv(campaign.targetCities);
  if (cities.length === 0) score += 8;
  else if (cities.includes(creator.city.toLowerCase())) {
    score += 15;
    reasons.push(`Based in ${creator.city}, a target city`);
  } else risks.push("Not based in a target city");

  const erPts = Math.round(25 * Math.min(1, Math.max(0, creator.engagementRate / (MEDIAN_ER * 2))));
  score += erPts;
  if (creator.engagementRate >= MEDIAN_ER) reasons.push(`Engagement of ${creator.engagementRate.toFixed(1)}% is above the ${MEDIAN_ER}% median`);
  else risks.push(`Engagement of ${creator.engagementRate.toFixed(1)}% is below median`);

  if (campaign.budget <= 0 || creator.priceMax <= 0) score += 7;
  else if (creator.priceMax <= campaign.budget) {
    score += 15;
    reasons.push("Pricing fits within the campaign budget");
  } else if (creator.priceMin <= campaign.budget) {
    score += 8;
    risks.push("Top-of-range pricing exceeds the budget");
  } else risks.push("Pricing is above the campaign budget");

  const [tier, tierPts] = followerTier(creator.followers);
  score += tierPts;
  if (reasons.length < 3) reasons.push(`${tier[0].toUpperCase()}${tier.slice(1)}-tier audience of ${creator.followers.toLocaleString("en-IN")} followers`);
  while (reasons.length < 3) reasons.push("Rule-based estimate from public profile metrics");

  score = Math.max(0, Math.min(100, score));
  const verdict = score >= 75 ? "strong" : score >= 50 ? "good" : "weak";
  const deliverables = ["1 Reel", "3 Stories"];
  if (creator.platform === "youtube") deliverables.splice(0, 2, "1 dedicated video");
  return {
    score,
    verdict,
    reasons: reasons.slice(0, 3),
    risks: risks.slice(0, 2),
    suggestedDeliverables: deliverables,
  };
}

function parseCount(num: string, unit?: string): number {
  const n = parseFloat(num.replace(/,/g, ""));
  const u = (unit ?? "").toLowerCase();
  if (u === "k") return n * 1_000;
  if (u === "l" || u === "lakh" || u === "lakhs" || u === "lac") return n * 100_000;
  if (u === "m" || u === "million") return n * 1_000_000;
  if (u === "cr" || u === "crore") return n * 10_000_000;
  return n;
}

export function ruleParseQuery(q: string): { filters: Filters; explanation: string } {
  const text = q.toLowerCase();
  const filters: Filters = {};
  const U = "(k|l|lakhs?|lac|m|million|cr|crore)?";

  const platforms = ["instagram", "youtube", "tiktok"].filter((p) => text.includes(p) || (p === "instagram" && /\b(reels?|insta)\b/.test(text)));
  if (platforms.length) filters.platforms = platforms;

  const niches = nicheMatches(text);
  if (niches.length) filters.niches = niches;

  const cities = new Set<string>();
  for (const c of CITY_LIST) if (new RegExp(`\\b${c.toLowerCase()}\\b`).test(text)) cities.add(c);
  for (const [a, c] of Object.entries(CITY_ALIASES)) if (new RegExp(`\\b${a}\\b`).test(text)) cities.add(c);
  if (cities.size) filters.cities = [...cities];

  const price = text.match(new RegExp(`(?:budget|price|fee|cost|rate)[^0-9]{0,20}?(?:under|below|max|upto|up to|<)?\\s*(?:₹|rs\\.?|inr)?\\s*([\\d.,]+)\\s*${U}`));
  const priceAlt = text.match(new RegExp(`(?:₹|rs\\.?|inr)\\s*([\\d.,]+)\\s*${U}`));
  const pm = price ?? priceAlt;
  if (pm) filters.priceMax = Math.round(parseCount(pm[1], pm[2]));

  const er = text.match(/([\d.]+)\s*%\s*\+?\s*(?:er\b|engagement)/) ?? text.match(/\b(?:er|engagement(?: rate)?)\s*(?:of|over|above|>=|>|at least)?\s*([\d.]+)\s*%?/);
  if (er) filters.erMin = parseFloat(er[1]);
  const unfollowed = text.replace(pm?.[0] ?? "\u0000", " ").replace(er?.[0] ?? "\u0000", " ");
  const between = unfollowed.match(new RegExp(`between\\s*([\\d.,]+)\\s*${U}\\s*(?:and|to|-)\\s*([\\d.,]+)\\s*${U}`));
  if (between) {
    filters.followersMin = Math.round(parseCount(between[1], between[2] ?? between[4]));
    filters.followersMax = Math.round(parseCount(between[3], between[4]));
  } else {
    const under = unfollowed.match(new RegExp(`(?:under|below|less than|upto|up to|<)\\s*([\\d.,]+)\\s*${U}(?!\\s*%)`));
    const over = unfollowed.match(new RegExp(`(?:over|above|more than|at least|min(?:imum)?|>)\\s*([\\d.,]+)\\s*${U}(?!\\s*%)`));
    if (under) filters.followersMax = Math.round(parseCount(under[1], under[2]));
    if (over) filters.followersMin = Math.round(parseCount(over[1], over[2]));
  }


  if (/\bhighest\s+engagement|\bbest\s+engagement|\bmost\s+engaged/.test(text)) filters.sort = "er";
  else if (/\bcheapest|\blowest price|\baffordable/.test(text)) filters.sort = "price";
  else if (/\bbiggest|\blargest|\bmost followers/.test(text)) filters.sort = "followers";
  else if (/\bnew(est)?\b|\brecent/.test(text)) filters.sort = "recent";

  const parts = Object.entries(filters).map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : v}`);
  return {
    filters,
    explanation: parts.length ? `Rule-based parse. ${parts.join("; ")}` : "Rule-based parse found no structured filters; showing keyword matches.",
  };
}

export type Tags = {
  niches: string[];
  language: string;
  contentFormats: string[];
  brandSafety: "safe" | "review";
};

const FORMATS: Record<string, string[]> = {
  reels: ["reel", "reels", "shorts", "short video"],
  vlogs: ["vlog", "vlogs", "daily"],
  tutorials: ["tutorial", "how to", "guide", "tips"],
  reviews: ["review", "unboxing", "haul"],
  livestream: ["live", "stream", "streaming"],
};
const UNSAFE = /\b(gambling|betting|casino|adult|18\+|nsfw|crypto pump|weapon)\b/i;

export function keywordTag(c: { bio?: string; niches?: string; name?: string; language?: string | null }): Tags {
  const text = `${c.bio ?? ""} ${c.niches ?? ""}`.toLowerCase();
  const niches = nicheMatches(text).slice(0, 3);
  const formats = Object.entries(FORMATS).filter(([, ks]) => ks.some((k) => text.includes(k))).map(([f]) => f);
  const hindi = /[\u0900-\u097F]/.test(text) || /\bhindi\b/.test(text);
  return {
    niches: niches.length ? niches : csv(c.niches ?? "").slice(0, 3),
    language: c.language ?? (hindi ? "hi" : "en"),
    contentFormats: formats,
    brandSafety: UNSAFE.test(text) ? "review" : "safe",
  };
}

export function templateOutreach(
  creator: { name: string; niches?: string },
  campaign: { name: string; brief?: string },
  opts: { tone?: string; brand?: string } = {},
): { subject: string; body: string } {
  const first = creator.name.split(" ")[0];
  const niche = csv(creator.niches ?? "")[0];
  const warm = opts.tone === "casual" || opts.tone === "friendly";
  const brief = (campaign.brief ?? "").split(/\s+/).slice(0, 30).join(" ");
  const body = [
    warm ? `Hey ${first},` : `Hi ${first},`,
    `I have been following your ${niche ? `${niche} ` : ""}content and think you would be a great match for "${campaign.name}".`,
    brief ? `In short: ${brief}${brief.endsWith(".") ? "" : "..."}` : "",
    "If you are open to it, I would love to share deliverables, timelines and rates. Would a quick chat this week work?",
    warm ? "Cheers," : "Best regards,",
    opts.brand ?? "The campaign team",
  ].filter(Boolean).join("\n\n");
  return { subject: `Collaboration idea: ${campaign.name}`, body };
}
