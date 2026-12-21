import Link from "next/link";
import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader, CardTitle, StatCard } from "@/components/ui/card";
import { AiBadge, Badge, NicheBadge, PublicSourceBadge, StatusBadge, SyntheticBadge } from "@/components/ui/badge";
import { Checkbox, Input, Label, Select, Slider, Textarea } from "@/components/ui/form";
import { Avatar, DataSourceNote, EmptyState, PlatformIcon, ScoreRing, Skeleton } from "@/components/ui/misc";
import { Pagination, Table, TD, TH, THead, TR } from "@/components/ui/table";
import { Tabs } from "@/components/ui/tabs";
import { Wordmark } from "@/components/ui/logo";
import { OverlaysDemo } from "./overlays-demo";
import { ArrowRight, Users, Search } from "lucide-react";
import { CountUp, Reveal } from "@/components/motion";

export const metadata: Metadata = { title: "Styleguide", robots: { index: false } };

const swatches = [
  ["white / paper", "#FFFFFF"], ["zinc-100", "#F4F4F4"], ["zinc-200", "#E7E7E7"], ["zinc-400", "#A3A3A3"], ["zinc-500", "#737373"],
  ["zinc-600", "#525252"], ["zinc-900", "#111111"], ["ink / zinc-950", "#0A0A0A"],
  ["lens-50", "#FFF3EC"], ["lens-200", "#FFC2A1"], ["lens-500 accent", "#FF4D00"], ["lens-600", "#D63F00"], ["lens-700", "#A83200"],
  ["success", "#16A34A"], ["warning", "#CA8A04"], ["danger", "#DC2626"],
];
const chart = ["#0A0A0A", "#FF4D00", "#A3A3A3", "#2563EB", "#D2D2D2", "#525252"];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4">
      <h2 className="label-mono border-b border-zinc-200 pb-2 !text-zinc-900">{title}</h2>
      {children}
    </section>
  );
}

export default function Styleguide() {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-12 px-4 py-10">
      <header className="space-y-2">
        <Wordmark />
        <h1 className="font-display text-6xl">Styleguide</h1>
        <p className="text-zinc-500">Tokens and components used across marketing and the app.</p>
      </header>

      <Section title="Colour">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {swatches.map(([n, c]) => (
            <div key={n} className="overflow-hidden rounded-card border border-zinc-200 bg-white transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-zinc-900">
              <div className="h-14" style={{ background: c }} />
              <div className="p-2 text-xs"><p className="font-medium">{n}</p><p className="text-zinc-500">{c}</p></div>
            </div>
          ))}
        </div>
        <div className="flex gap-2">{chart.map((c) => <span key={c} className="size-8 rounded-control" style={{ background: c }} title={c} />)}</div>
      </Section>

      <Section title="Typography">
        <div className="space-y-2">
          <p className="font-display text-6xl">Heading 60 / .98</p>
          <p className="font-display text-3xl">Section heading</p>
          <p>Body copy in Geist. Numbers use mono and tabular figures: <span className="font-mono tnum">1,234,567.89</span></p>
        </div>
      </Section>

      <Section title="Buttons">
        <div className="flex flex-wrap items-center gap-3">
          <Button>Primary</Button><Button variant="secondary">Secondary</Button><Button variant="ghost">Ghost</Button>
          <Button variant="danger">Danger</Button><Button variant="coral">Coral</Button><Button disabled>Disabled</Button>
        </div>
        <div className="flex items-center gap-3"><Button size="sm">Small</Button><Button size="md">Medium</Button><Button size="lg">Large</Button></div>
      </Section>

      <Section title="Form controls">
        <div className="grid gap-4 sm:grid-cols-2">
          <div><Label htmlFor="i">Input</Label><Input id="i" placeholder="Search creators" /></div>
          <div><Label htmlFor="s">Select</Label><Select id="s"><option>Instagram</option><option>YouTube</option></Select></div>
          <div><Label htmlFor="t">Textarea</Label><Textarea id="t" placeholder="Campaign brief" /></div>
          <div className="space-y-4"><Checkbox label="Has contact email" defaultChecked /><div><Label>Min engagement</Label><Slider defaultValue={40} /></div></div>
        </div>
      </Section>

      <Section title="Badges">
        <div className="flex flex-wrap gap-2">
          <NicheBadge niche="fashion" /><SyntheticBadge /><PublicSourceBadge /><AiBadge /><AiBadge source="heuristic" />
          <StatusBadge status="shortlisted" /><StatusBadge status="negotiating" /><StatusBadge status="live" /><StatusBadge status="declined" />
          <Badge tone="success">Success</Badge>
        </div>
      </Section>

      <Section title="Cards and stats">
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard label="Creators indexed" value="2,000" icon={<Users className="size-4" />} hint="across 3 platforms" />
          <StatCard label="Avg engagement" value="3.8%" delta={4.2} hint="vs last month" />
          <StatCard label="CPE" value="₹4.20" delta={-2.1} />
        </div>
        <Card><CardHeader><CardTitle>Card title</CardTitle><Button size="sm" variant="secondary">Action</Button></CardHeader><CardBody>Card body content.</CardBody></Card>
      </Section>

      <Section title="Tabs, avatar, platform icons, score ring">
        <Tabs tabs={[{ value: "a", label: "Board", content: <p className="text-sm">Board tab</p> }, { value: "b", label: "Brief", content: <p className="text-sm">Brief tab</p> }]} />
        <div className="flex flex-wrap items-center gap-6">
          <Avatar name="Ananya Iyer" size={48} /><Avatar name="Rohan Das" />
          <PlatformIcon platform="instagram" withLabel /><PlatformIcon platform="youtube" withLabel /><PlatformIcon platform="tiktok" withLabel />
          <ScoreRing score={86} /><ScoreRing score={61} /><ScoreRing score={32} />
        </div>
      </Section>

      <Section title="Table and pagination">
        <Table>
          <THead><tr><TH>Creator</TH><TH>Platform</TH><TH className="text-right">Followers</TH></tr></THead>
          <tbody>
            <TR><TD><div className="flex items-center gap-2"><Avatar name="Ira Nair" size={28} />Ira Nair</div></TD><TD><PlatformIcon platform="instagram" withLabel /></TD><TD className="text-right tnum">48.2K</TD></TR>
            <TR><TD><div className="flex items-center gap-2"><Avatar name="Dev Rao" size={28} />Dev Rao</div></TD><TD><PlatformIcon platform="youtube" withLabel /></TD><TD className="text-right tnum">212K</TD></TR>
          </tbody>
        </Table>
        <Pagination page={2} pages={5} hrefFor={(p) => `/styleguide?page=${p}`} />
      </Section>

      <Section title="Empty state, skeleton, data source note">
        <EmptyState icon={<Search className="size-5" />} title="No creators match" body="Try widening your follower range or removing a niche." action={<Button size="sm">Reset filters</Button>} />
        <div className="space-y-2"><Skeleton className="h-4 w-1/2" /><Skeleton className="h-4 w-3/4" /><Skeleton className="h-24 w-full" /></div>
        <DataSourceNote /><DataSourceNote origin="public_api" />
      </Section>

      <Section title="Motion">
        <div className="grid gap-4 sm:grid-cols-3">
          <Reveal className="rounded-card border border-zinc-200 p-4"><p className="label-mono">Reveal (up, 600ms)</p><p className="mt-2 text-sm text-zinc-600">Rises 16px and fades once on entry.</p></Reveal>
          <div className="rounded-card border border-zinc-200 p-4"><p className="label-mono">CountUp</p><p className="mt-2 font-display text-4xl tnum"><CountUp value={2000} /></p></div>
          <Link href="/features" className="group rounded-card border border-zinc-200 p-4 transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-zinc-900"><p className="label-mono">Hover card + nudge</p><p className="link-draw mt-2 inline-flex items-center gap-1.5 text-sm">Text link <ArrowRight className="nudge size-4" aria-hidden /></p></Link>
        </div>
      </Section>

      <Section title="Overlays"><OverlaysDemo /></Section>
    </div>
  );
}
