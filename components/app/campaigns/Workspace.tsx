"use client";
import { Tabs } from "@/components/ui/tabs";
import { Board } from "./Board";
import { BriefTab } from "./BriefTab";
import { OutreachTab } from "./OutreachTab";
import { PostsTab } from "./PostsTab";
import { ButtonLink } from "@/components/ui/button";
import { ReportView } from "./ReportView";
import type { Benchmark, ReportData } from "@/lib/services/reports";
import type { CampaignDTO } from "./types";

export function Workspace({ campaign, report, benchmark }: { campaign: CampaignDTO; report: ReportData; benchmark?: Benchmark | null }) {
  return (
    <Tabs
      tabs={[
        { value: "board", label: "Board", content: <Board campaignId={campaign.id} initial={campaign.creators} /> },
        { value: "brief", label: "Brief", content: <BriefTab c={campaign} /> },
        { value: "outreach", label: "Outreach", content: <OutreachTab creators={campaign.creators} /> },
        { value: "posts", label: "Posts", content: <PostsTab campaignId={campaign.id} creators={campaign.creators} /> },
        { value: "report", label: "Report", content: (
          <div className="space-y-4">
            <div className="flex justify-end"><ButtonLink href={`/app/campaigns/${campaign.id}/report`} variant="secondary">Open full report</ButtonLink></div>
            <ReportView report={report} benchmark={benchmark} />
          </div>
        ) },
      ]}
    />
  );
}
