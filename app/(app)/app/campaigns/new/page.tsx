import Link from "next/link";
import { NewCampaignForm } from "@/components/app/campaigns/NewCampaignForm";
import { PageHeader } from "@/components/app/campaigns/kit";

export const metadata = { title: "New campaign" };

export default function Page() {
  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        back={<Link href="/app/campaigns" className="hover:text-zinc-900">Campaigns</Link>}
        title="New campaign"
        description="Set the basics now. You can edit everything later and add creators from the board."
      />
      <NewCampaignForm />
    </div>
  );
}
