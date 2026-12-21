import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

// Deterministic PRNG so re-seeding gives the same data.
let seed = 42;
const rnd = () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};
const pick = <T,>(arr: T[]): T => arr[Math.floor(rnd() * arr.length)];
const between = (min: number, max: number) => Math.floor(min + rnd() * (max - min + 1));

const firstNames = [
  "Aarav", "Ananya", "Ishaan", "Diya", "Rohan", "Meera", "Kabir", "Saanvi", "Vihaan", "Tara",
  "Arjun", "Nisha", "Dev", "Priya", "Aditya", "Kavya", "Rahul", "Sneha", "Karan", "Riya",
  "Manav", "Pooja", "Siddharth", "Ira", "Nikhil", "Anika", "Harsh", "Shreya", "Varun", "Meghna",
];
const lastNames = [
  "Sharma", "Patel", "Iyer", "Reddy", "Mehta", "Khan", "Nair", "Verma", "Kapoor", "Das",
  "Menon", "Joshi", "Gupta", "Rao", "Bose", "Chopra", "Pillai", "Desai", "Singh", "Malhotra",
];
const cities = [
  "Mumbai", "Delhi", "Bengaluru", "Pune", "Hyderabad", "Chennai", "Kolkata", "Ahmedabad",
  "Jaipur", "Kochi", "Chandigarh", "Lucknow", "Indore", "Goa", "Surat",
];
const niches = [
  "fashion", "beauty", "fitness", "food", "travel", "tech", "finance", "parenting",
  "gaming", "comedy", "education", "home decor", "photography", "wellness", "sustainability",
];
const platforms = ["instagram", "youtube", "tiktok"] as const;
const bios = [
  "Everyday looks on a budget. Collabs open via DM.",
  "Honest reviews, no fluff. Making mistakes so you don't have to.",
  "Coffee, code and quick recipes from my kitchen.",
  "Slow travel, local food and hidden cafes.",
  "Training for the next marathon, one chai at a time.",
  "Tech explained in five minutes or less.",
  "Budget planning for young families.",
  "Daily doses of humour from Indian metros.",
];

const languages = ["Hindi", "English", "Tamil", "Telugu", "Marathi", "Bengali", "Kannada", "Malayalam"];
const cityLang: Record<string, string> = {
  Chennai: "Tamil", Hyderabad: "Telugu", Pune: "Marathi", Mumbai: "Hindi", Kolkata: "Bengali",
  Kochi: "Malayalam", Bengaluru: "Kannada",
};
const round2 = (n: number) => Math.round(n * 100) / 100;
const json = (v: unknown) => JSON.stringify(v);

function audienceFor(city: string) {
  const female = between(28, 68);
  const bands = [between(8, 22), between(30, 48), between(18, 30), between(6, 14), 0];
  bands[4] = Math.max(1, 100 - bands.slice(0, 4).reduce((a, b) => a + b, 0));
  const labels = ["13-17", "18-24", "25-34", "35-44", "45+"];
  const others = cities.filter((c) => c !== city);
  const picked = [city, ...[...others].sort(() => rnd() - 0.5).slice(0, 4)];
  let left = 100 - between(0, 8);
  const topCities = picked.map((c, i) => {
    const share = i === picked.length - 1 ? Math.max(1, left) : Math.max(2, Math.round(left * (0.25 + rnd() * 0.2)));
    left -= share;
    return { city: c, pct: share };
  });
  const india = between(78, 94);
  return {
    gender: json({ female, male: 100 - female - 1, other: 1 }),
    ageBands: json(labels.map((label, i) => ({ label, pct: bands[i] }))),
    topCities: json(topCities),
    topCountries: json([
      { country: "India", pct: india },
      { country: "United States", pct: Math.round((100 - india) * 0.4) },
      { country: "United Arab Emirates", pct: Math.round((100 - india) * 0.3) },
      { country: "United Kingdom", pct: 100 - india - Math.round((100 - india) * 0.4) - Math.round((100 - india) * 0.3) },
    ]),
  };
}

/*
  Per-post fee in rupees, by follower tier. Mirrors FEE_PER_POST in lib/calc/cost.ts so the seed,
  the cost estimator and campaign budgets agree. Within a tier the fee scales log-linearly with
  followers; engagement nudges it ±15%; YouTube costs more to produce.
*/
const TIERS: [max: number, lo: number, hi: number, floor: number][] = [
  [10_000, 1_500, 8_000, 1_000],
  [100_000, 8_000, 45_000, 10_000],
  [500_000, 45_000, 150_000, 100_000],
  [1_000_000, 150_000, 500_000, 500_000],
  [Infinity, 500_000, 2_000_000, 1_000_000],
];
const PLATFORM_FEE = { instagram: 1, youtube: 1.6, tiktok: 0.8 } as const;
function priceFor(followers: number, er: number, platform: keyof typeof PLATFORM_FEE) {
  const i = TIERS.findIndex(([max]) => followers < max);
  const [max, lo, hi, floor] = TIERS[i];
  const top = Number.isFinite(max) ? max : 6_000_000;
  const t = Math.min(1, Math.max(0, Math.log(followers / floor) / Math.log(top / floor)));
  const base = lo * Math.pow(hi / lo, t);
  const erAdj = 0.85 + Math.min(1, er / 8) * 0.3;
  const fee = base * erAdj * PLATFORM_FEE[platform] * (0.9 + rnd() * 0.2);
  const step = fee >= 100_000 ? 5_000 : 500;
  const priceMin = Math.max(1_000, Math.round(fee / step) * step);
  const priceMax = Math.round((priceMin * (1.15 + rnd() * 0.35)) / step) * step;
  return { priceMin, priceMax };
}

async function main() {
  // wipe in dependency order
  await db.aiCache.deleteMany();
  await db.importRun.deleteMany();
  await db.report.deleteMany();
  await db.outreachMessage.deleteMany();
  await db.post.deleteMany();
  await db.campaignCreator.deleteMany();
  await db.campaign.deleteMany();
  await db.listItem.deleteMany();
  await db.list.deleteMany();
  await db.audienceBreakdown.deleteMany();
  await db.creatorSocial.deleteMany();
  await db.creatorMetricSnapshot.deleteMany();
  await db.creator.deleteMany();
  await db.user.deleteMany();
  await db.org.deleteMany();

  const used = new Set<string>();
  const rows = [];
  const N = 2000;
  for (let i = 0; i < N; i++) {
    const first = pick(firstNames);
    const last = pick(lastNames);
    const platform = pick([...platforms]);
    let handle = `${first}.${last}`.toLowerCase().replace(/\s+/g, "");
    if (used.has(handle)) handle = `${handle}${i}`;
    used.add(handle);

    // Tier mix close to a real creator directory: nano 30%, micro 40%, mid 18%, macro 7%, mega 5%;
    // log-uniform within each tier.
    const roll = rnd();
    const [fLo, fHi] = roll < 0.3 ? [1_000, 10_000] : roll < 0.7 ? [10_000, 100_000] : roll < 0.88 ? [100_000, 500_000] : roll < 0.95 ? [500_000, 1_000_000] : [1_000_000, 6_000_000];
    const followers = Math.round(fLo * Math.pow(fHi / fLo, rnd()));
    const engagementRate = round2(0.5 + rnd() * 7);
    const avgLikes = Math.round((followers * engagementRate) / 100);
    const avgComments = Math.max(1, Math.round(avgLikes * (0.02 + rnd() * 0.05)));
    const nicheList = Array.from(new Set([pick(niches), pick(niches)])).join(",");
    const { priceMin, priceMax } = priceFor(followers, engagementRate, platform);
    const city = pick(cities);

    rows.push({
      handle,
      platform,
      name: `${first} ${last}`,
      niches: nicheList,
      city,
      followers,
      avgLikes,
      avgComments,
      engagementRate,
      priceMin,
      priceMax,
      bio: pick(bios),
      source: "synthetic",
      sourceUrl: null,
      country: "IN",
      language: rnd() < 0.45 ? "English" : cityLang[city] ?? pick(languages),
      avgViews: Math.round(followers * (platform === "youtube" ? 0.18 : platform === "tiktok" ? 0.35 : 0.12) * (0.6 + rnd() * 0.8)),
      dataOrigin: "synthetic",
      contactEmail: rnd() < 0.6 ? `${handle.replace(/[^a-z0-9]/g, "")}@example.invalid` : null,
      // Spread over the last ~18 months so "recently added" means something.
      createdAt: new Date(Date.now() - Math.floor(rnd() * 540) * 86_400_000 - Math.floor(rnd() * 86_400_000)),
    });
  }
  for (let i = 0; i < rows.length; i += 500) await db.creator.createMany({ data: rows.slice(i, i + 500) });
  const created = await db.creator.findMany({
    select: { id: true, handle: true, followers: true, engagementRate: true, avgViews: true, city: true, niches: true, platform: true, priceMin: true, priceMax: true, avgLikes: true, avgComments: true },
  });

  const snapshots = [];
  const audience = [];
  const socials = [];
  const now = new Date();
  for (const c of created) {
    // 12 monthly snapshots, ending this month, with gentle growth toward current followers.
    const monthlyGrowth = 0.004 + rnd() * 0.03;
    for (let m = 11; m >= 0; m--) {
      const date = new Date(Date.UTC(now.getFullYear(), now.getMonth() - m, 1));
      const factor = Math.pow(1 - monthlyGrowth, m) * (0.99 + rnd() * 0.02);
      snapshots.push({
        creatorId: c.id,
        date,
        followers: Math.round(c.followers * factor),
        engagementRate: round2(c.engagementRate * (0.9 + rnd() * 0.2)),
        avgViews: Math.round(c.avgViews * (0.85 + rnd() * 0.3)),
      });
    }
    audience.push({ creatorId: c.id, isEstimated: true, ...audienceFor(c.city) });
    if (c.platform !== "instagram" && rnd() < 0.7) {
      socials.push({ creatorId: c.id, platform: "instagram", handle: c.handle, url: `https://example.invalid/instagram/${c.handle}`, source: "synthetic" });
    }
  }
  for (let i = 0; i < snapshots.length; i += 3000) await db.creatorMetricSnapshot.createMany({ data: snapshots.slice(i, i + 3000) });
  await db.audienceBreakdown.createMany({ data: audience });
  await db.creatorSocial.createMany({ data: socials });

  // Demo org, user, lists
  const org = await db.org.create({ data: { name: "Northwind Studio" } });
  const user = await db.user.create({
    data: { email: "demo@creatorlens.dev", name: "Demo Marketer", role: "agency", orgId: org.id },
  });
  const sorted = [...created].sort((a, b) => b.engagementRate - a.engagementRate);
  const list1 = await db.list.create({ data: { name: "High-engagement micro creators", orgId: org.id, ownerId: user.id } });
  const list2 = await db.list.create({ data: { name: "Festive season shortlist", orgId: org.id, ownerId: user.id } });
  await db.listItem.createMany({
    data: [
      ...sorted.filter((c) => c.followers < 100000).slice(0, 12).map((c) => ({ listId: list1.id, creatorId: c.id })),
      ...created.filter((c) => c.niches.includes("fashion") || c.niches.includes("beauty")).slice(0, 8).map((c) => ({ listId: list2.id, creatorId: c.id, note: "Strong festive fit" })),
    ],
  });

  // Campaigns
  const defs = [
    { name: "Monsoon Skincare Launch", goal: "awareness", budget: 600000, status: "active", niches: "beauty,wellness", targetCities: "Mumbai,Delhi,Pune", brief: "Launch a gentle SPF moisturiser with short-form routines and honest reviews from skincare-minded creators.", match: ["beauty", "wellness"] },
    { name: "Back-to-Desk Gadget Push", goal: "consideration", budget: 450000, status: "active", niches: "tech,education", targetCities: "Bengaluru,Hyderabad", brief: "Drive consideration for a compact standing-desk accessory line among students and young professionals.", match: ["tech", "education"] },
    { name: "Festive Kitchen Stories", goal: "conversion", budget: 350000, status: "done", niches: "food,home decor", targetCities: "Chennai,Kolkata,Jaipur", brief: "Recipes and table setups using a regional spice range during the festive season.", match: ["food", "home decor"] },
  ];
  const statuses = ["shortlisted", "contacted", "negotiating", "confirmed", "live", "completed", "declined"];
  let firstCampaignId = "";
  for (const [ci, d] of defs.entries()) {
    const campaign = await db.campaign.create({
      data: {
        name: d.name, goal: d.goal, budget: d.budget, status: d.status, niches: d.niches, targetCities: d.targetCities,
        brief: d.brief, orgId: org.id, createdById: user.id,
        start: new Date(Date.UTC(now.getFullYear(), now.getMonth() - 2 + ci, 1)),
        end: new Date(Date.UTC(now.getFullYear(), now.getMonth() + ci, 28)),
      },
    });
    if (ci === 0) firstCampaignId = campaign.id;
    const pool = created.filter((c) => d.match.some((n) => c.niches.includes(n)) && c.followers > 8000 && c.followers < 120000).slice(0, 10);
    for (const [pi, c] of pool.entries()) {
      const status = d.status === "done" ? (pi < 8 ? "completed" : "declined") : statuses[pi % statuses.length];
      const fee = Math.round((c.priceMin + c.priceMax) / 2 / 500) * 500;
      const cc = await db.campaignCreator.create({
        data: {
          campaignId: campaign.id, creatorId: c.id, status, fee,
          position: pi, fitScore: between(52, 94),
        },
      });
      if (status === "live" || status === "completed") {
        const nPosts = between(1, 2);
        for (let k = 0; k < nPosts; k++) {
          const views = Math.round(c.avgViews * (0.7 + rnd() * 0.9)) + 500;
          await db.post.create({
            data: {
              campaignCreatorId: cc.id, platform: c.platform, url: null,
              views, reach: Math.round(views * (0.7 + rnd() * 0.2)),
              likes: Math.round(c.avgLikes * (0.6 + rnd() * 0.8)),
              comments: Math.round(c.avgComments * (0.6 + rnd() * 0.8)),
              shares: between(5, 400),
              postedAt: new Date(now.getTime() - between(2, 40) * 86400000),
            },
          });
        }
      }
      if (status === "contacted" || status === "negotiating") {
        await db.outreachMessage.create({
          data: {
            campaignCreatorId: cc.id, channel: "email", subject: `Collab idea: ${d.name}`,
            body: `Hi ${c.handle}, we love your content and would like to invite you to ${d.name}. Could we share a short brief?`,
            status: "sent",
          },
        });
      }
    }
  }
  await db.report.create({ data: { campaignId: firstCampaignId, shareToken: "demo-report-token", isPublic: true } });

  console.log(`Seeded ${rows.length} creators, ${snapshots.length} snapshots, ${audience.length} audiences, ${defs.length} campaigns.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
