export type PostDTO = { id: string; platform: string; url: string | null; likes: number; comments: number; views: number; reach: number; shares: number; postedAt: string | null };
export type OutreachDTO = { id: string; subject: string; body: string; status: string; aiGenerated: boolean } | null;
export type CcDTO = {
  id: string; status: string; fee: number; position: number; fitScore: number | null;
  creator: { id: string; name: string; handle: string; platform: string; followers: number; engagementRate: number; avatarUrl: string | null; contactEmail: string | null };
  posts: PostDTO[]; outreach: OutreachDTO;
};
export type CampaignDTO = { id: string; name: string; brief: string; goal: string; budget: number; status: string; niches: string; targetCities: string; start: string | null; end: string | null; creators: CcDTO[] };
