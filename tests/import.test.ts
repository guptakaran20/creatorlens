import { describe, expect, it, vi, beforeEach } from "vitest";

const m = vi.hoisted(() => ({
  findUnique: vi.fn(), create: vi.fn(), update: vi.fn(), snap: vi.fn(), social: vi.fn(), run: vi.fn(),
}));
vi.mock("@/lib/db", () => ({
  db: {
    creator: { findUnique: m.findUnique, create: m.create, update: m.update },
    creatorMetricSnapshot: { upsert: m.snap },
    creatorSocial: { upsert: m.social },
    importRun: { create: m.run },
  },
}));
import { importCreators, validateRecords, parseNdjson } from "@/lib/services/import";

const rec = {
  platform: "youtube", externalId: "UC_X", handle: "fict_one", name: "Fict One", followers: 1000, avgViews: 200, engagementRate: 4.2,
  socials: [{ platform: "instagram", handle: "fict_one", url: "https://example.com/ig" }],
};

beforeEach(() => {
  Object.values(m).forEach((f) => f.mockReset());
  m.findUnique.mockResolvedValue(null);
  m.create.mockResolvedValue({ id: "c1" });
  m.update.mockResolvedValue({ id: "c1" });
  m.run.mockResolvedValue({ id: "run1" });
});

describe("validateRecords", () => {
  it("rejects bad platform and missing fields, keeps valid", () => {
    const { valid, errorDetails } = validateRecords([rec, { ...rec, platform: "myspace" }, { name: "x" }]);
    expect(valid).toHaveLength(1);
    expect(errorDetails.map((e) => e.index)).toEqual([1, 2]);
  });
  it("parseNdjson maps bad lines to null", () => {
    expect(parseNdjson('{"a":1}\n\nnot json\n')).toEqual([{ a: 1 }, null]);
  });
});

describe("importCreators", () => {
  it("creates with public_api origin, price 0, snapshot, socials and an ImportRun", async () => {
    const r = await importCreators([rec, { bad: true }]);
    expect(r).toMatchObject({ received: 2, created: 1, updated: 0, errors: 1 });
    const data = m.create.mock.calls[0][0].data;
    expect(data).toMatchObject({ dataOrigin: "public_api", priceMin: 0, priceMax: 0, platform: "youtube", externalId: "UC_X" });
    expect(m.snap).toHaveBeenCalledOnce();
    expect(m.social).toHaveBeenCalledOnce();
    expect(m.run.mock.calls[0][0].data).toMatchObject({ received: 2, created: 1, errors: 1 });
  });
  it("updates when platform+externalId exists", async () => {
    m.findUnique.mockResolvedValueOnce({ id: "c1" });
    const r = await importCreators([rec]);
    expect(r).toMatchObject({ created: 0, updated: 1, errors: 0 });
    expect(m.create).not.toHaveBeenCalled();
  });
});
