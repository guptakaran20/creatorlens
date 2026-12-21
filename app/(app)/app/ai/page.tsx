import { Suspense } from "react";
import { connection } from "next/server";
import { PageHeader } from "@/components/app/CreatorCards";
import { AiSearchView } from "@/components/app/AiSearchView";

export const metadata = { title: "AI Search" };
export const instant = false;

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  await connection();
  const { q } = await searchParams;
  return (
    <div className="space-y-6">
      <PageHeader title="AI Search" description="Describe the creators you need in plain English. Filters are extracted and shown so you can adjust them." />
      <Suspense><AiSearchView initialQuery={(Array.isArray(q) ? q[0] : q) ?? ""} /></Suspense>
    </div>
  );
}
