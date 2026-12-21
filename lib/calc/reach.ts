/**
 * Influencer reach and impressions estimator.
 *
 * Every number below is a conservative planning assumption for the Indian market, not
 * platform data. They are exported so the public calculator can print the table as-is.
 */
export type Platform = "instagram" | "youtube";
export type ContentFormat = "reel" | "static" | "carousel" | "story" | "yt_long" | "shorts";
export type Tier = "nano" | "micro" | "mid" | "macro" | "mega";

export const TIERS: { id: Tier; label: string; range: string; min: number }[] = [
  { id: "nano", label: "Nano", range: "under 10K", min: 0 },
  { id: "micro", label: "Micro", range: "10K to 100K", min: 10_000 },
  { id: "mid", label: "Mid", range: "100K to 500K", min: 100_000 },
  { id: "macro", label: "Macro", range: "500K to 1M", min: 500_000 },
  { id: "mega", label: "Mega", range: "1M and above", min: 1_000_000 },
];

export function tierOf(followers: number): Tier {
  let t: Tier = "nano";
  for (const x of TIERS) if (followers >= x.min) t = x.id;
  return t;
}

export const FORMATS: Record<ContentFormat, { label: string; platform: Platform }> = {
  reel: { label: "Reel", platform: "instagram" },
  static: { label: "Static post", platform: "instagram" },
  carousel: { label: "Carousel", platform: "instagram" },
  story: { label: "Story (single frame)", platform: "instagram" },
  yt_long: { label: "YouTube long-form", platform: "youtube" },
  shorts: { label: "YouTube Shorts", platform: "youtube" },
};

export const formatsFor = (p: Platform) => (Object.keys(FORMATS) as ContentFormat[]).filter((f) => FORMATS[f].platform === p);
export const defaultFormat = (p: Platform): ContentFormat => (p === "youtube" ? "yt_long" : "reel");

/**
 * Reach per post as a share of followers (Story: per frame; YouTube long-form: views in the
 * first 30 days). [low, high] by tier, ordered nano to mega. Reels and Shorts can exceed
 * 100% on small accounts because the feed recommends them beyond followers.
 */
export const REACH_RATE: Record<ContentFormat, Record<Tier, [number, number]>> = {
  reel: { nano: [0.4, 1.2], micro: [0.3, 0.8], mid: [0.2, 0.55], macro: [0.12, 0.4], mega: [0.08, 0.3] },
  static: { nano: [0.15, 0.35], micro: [0.1, 0.25], mid: [0.07, 0.18], macro: [0.05, 0.12], mega: [0.03, 0.09] },
  carousel: { nano: [0.17, 0.4], micro: [0.11, 0.28], mid: [0.08, 0.2], macro: [0.055, 0.13], mega: [0.035, 0.1] },
  story: { nano: [0.08, 0.2], micro: [0.05, 0.12], mid: [0.03, 0.08], macro: [0.02, 0.05], mega: [0.01, 0.03] },
  yt_long: { nano: [0.1, 0.4], micro: [0.08, 0.25], mid: [0.05, 0.18], macro: [0.04, 0.12], mega: [0.03, 0.09] },
  shorts: { nano: [0.3, 1.0], micro: [0.25, 0.8], mid: [0.2, 0.6], macro: [0.12, 0.4], mega: [0.08, 0.3] },
};

/** Impressions per unique account reached (repeat views, replays, loops). */
export const IMPRESSIONS_PER_REACH: Record<ContentFormat, number> = {
  reel: 1.15, static: 1.2, carousel: 1.3, story: 1.1, yt_long: 1.05, shorts: 1.25,
};

/** Engagements (likes, comments, shares, saves) as a share of reach. Tier multiplier applied on top. */
export const ENGAGEMENT_OF_REACH: Record<ContentFormat, number> = {
  reel: 0.045, static: 0.04, carousel: 0.05, story: 0.01, yt_long: 0.035, shorts: 0.03,
};
export const ENGAGEMENT_TIER_MULT: Record<Tier, number> = { nano: 1.5, micro: 1.2, mid: 1, macro: 0.85, mega: 0.7 };

/** Share of a creator's later posts that reaches people already reached by their earlier posts. */
export const SAME_CREATOR_OVERLAP = 0.35;
/** Audience overlap between different creators in the same campaign, at full scale. */
export const CROSS_CREATOR_OVERLAP = 0.1;
/** When a known average-views figure is used, the band around it. */
export const VIEWS_BAND: [number, number] = [0.85, 1.15];

export type Range = { low: number; mid: number; high: number };
const range = (low: number, high: number): Range => ({ low, high, mid: (low + high) / 2 });
const scale = (r: Range, k: number): Range => ({ low: r.low * k, mid: r.mid * k, high: r.high * k });

/** Unique-reach multiplier for n posts by one creator. */
export const sameCreatorFactor = (posts: number) => 1 + (Math.max(1, posts) - 1) * (1 - SAME_CREATOR_OVERLAP);
/** Share of summed reach that remains unique across k different creators. */
export const crossCreatorFactor = (k: number) => (k <= 1 ? 1 : 1 - (CROSS_CREATOR_OVERLAP * (k - 1)) / k);

export type ReachInput = {
  platform: Platform;
  format: ContentFormat;
  followers: number;
  /** Average views/reach per post if known; becomes the primary signal. */
  avgViews?: number;
  posts?: number;
  creators?: number;
  /** Total fee for everything above, in rupees. */
  fee?: number;
};

export type ReachEstimate = {
  tier: Tier;
  basis: "views" | "followers";
  posts: number;
  creators: number;
  /** Reach of one post by one creator. */
  perPost: Range;
  /** Reach rate (reach / followers) used or implied, as a fraction. */
  rate: Range;
  /** Typical band for this format and tier, as a fraction of followers. */
  typicalRate: [number, number];
  /** Unique accounts reached across all posts and creators, after de-duplication. */
  reach: Range;
  impressions: Range;
  engagements: Range;
  /** Rupees per thousand impressions / per engagement. low = cheapest case. */
  cpm: Range | null;
  cpe: Range | null;
  dedupFactor: number;
};

const safeInt = (n: number | undefined, d: number) => (n !== undefined && Number.isFinite(n) && n >= 1 ? Math.floor(n) : d);
const safePos = (n: number | undefined) => (n !== undefined && Number.isFinite(n) && n > 0 ? n : 0);

export function estimateReach(input: ReachInput): ReachEstimate {
  const followers = safePos(input.followers);
  const avgViews = safePos(input.avgViews);
  const posts = safeInt(input.posts, 1);
  const creators = safeInt(input.creators, 1);
  const fee = safePos(input.fee);
  const tier = tierOf(followers);
  const ipr = IMPRESSIONS_PER_REACH[input.format];
  const typicalRate = REACH_RATE[input.format][tier];

  let perPost: Range;
  let basis: ReachEstimate["basis"];
  if (avgViews > 0) {
    basis = "views";
    // Views already include repeat plays, so back them out to unique reach.
    const r = avgViews / ipr;
    perPost = range(r * VIEWS_BAND[0], r * VIEWS_BAND[1]);
  } else {
    basis = "followers";
    perPost = range(followers * typicalRate[0], followers * typicalRate[1]);
  }

  const dedupFactor = sameCreatorFactor(posts) * crossCreatorFactor(creators) * creators / (posts * creators);
  const uniqueScale = sameCreatorFactor(posts) * crossCreatorFactor(creators) * creators;
  const gross = posts * creators;
  const reach = scale(perPost, uniqueScale);
  const impressions = scale(perPost, ipr * gross);
  const eng = ENGAGEMENT_OF_REACH[input.format] * ENGAGEMENT_TIER_MULT[tier];
  const engagements = scale(perPost, eng * gross);

  const cost = (denom: Range, per: number): Range | null =>
    fee > 0 && denom.low > 0 ? { low: (fee / denom.high) * per, mid: (fee / denom.mid) * per, high: (fee / denom.low) * per } : null;

  return {
    tier, basis, posts, creators, perPost,
    rate: followers > 0 ? scale(perPost, 1 / followers) : range(0, 0),
    typicalRate, reach, impressions, engagements,
    cpm: cost(impressions, 1000),
    cpe: cost(engagements, 1),
    dedupFactor,
  };
}

export type CreatorForecastInput = {
  platform: string;
  followers: number;
  avgViews?: number;
  fee?: number;
  posts?: number;
};

export type CampaignForecast = {
  creators: number;
  reach: Range;
  impressions: Range;
  engagements: Range;
  fee: number;
  cpm: Range | null;
};

/** Forecast across different creators: each is estimated on its own, then summed with cross-creator overlap removed. */
export function forecastCampaign(list: CreatorForecastInput[]): CampaignForecast {
  const platformOf = (p: string): Platform => (p.toLowerCase() === "youtube" ? "youtube" : "instagram");
  const ests = list.map((c) => {
    const platform = platformOf(c.platform);
    return estimateReach({ platform, format: defaultFormat(platform), followers: c.followers, avgViews: c.avgViews, posts: c.posts ?? 1 });
  });
  const sum = (pick: (e: ReachEstimate) => Range): Range => ({
    low: ests.reduce((a, e) => a + pick(e).low, 0),
    mid: ests.reduce((a, e) => a + pick(e).mid, 0),
    high: ests.reduce((a, e) => a + pick(e).high, 0),
  });
  const x = crossCreatorFactor(ests.length);
  const reach = scale(sum((e) => e.reach), x);
  const impressions = sum((e) => e.impressions);
  const fee = list.reduce((a, c) => a + safePos(c.fee), 0);
  const cpm: Range | null = fee > 0 && impressions.low > 0
    ? { low: (fee / impressions.high) * 1000, mid: (fee / impressions.mid) * 1000, high: (fee / impressions.low) * 1000 }
    : null;
  return { creators: ests.length, reach, impressions, engagements: sum((e) => e.engagements), fee, cpm };
}
