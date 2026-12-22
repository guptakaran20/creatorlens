"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button, ButtonLink } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/form";
import { CITIES, NICHES } from "@/lib/format";
import { cn } from "@/lib/cn";

function Chips({ options, value, onChange, label }: { options: string[]; value: string[]; onChange: (v: string[]) => void; label: string }) {
  return (
    <div className="flex flex-wrap gap-1.5" role="group" aria-label={label}>
      {options.map((o) => {
        const on = value.includes(o);
        return (
          <button key={o} type="button" aria-pressed={on} onClick={() => onChange(on ? value.filter((x) => x !== o) : [...value, o])}
            className={cn("rounded-control border px-2.5 py-1 text-xs font-medium capitalize transition-colors", on ? "border-primary bg-primary text-on-primary" : "border-zinc-200 bg-white text-zinc-600 hover:border-zinc-400")}>
            {o}
          </button>
        );
      })}
    </div>
  );
}

function Section({ title, hint, children }: { title: string; hint: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-x-8 gap-y-4 border-t border-zinc-200 py-6 first:border-t-0 first:pt-0 md:grid-cols-[13rem_minmax(0,1fr)]">
      <div>
        <h2 className="text-sm font-semibold text-zinc-900">{title}</h2>
        <p className="mt-1 text-[13px] leading-relaxed text-zinc-500">{hint}</p>
      </div>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

const Hint = ({ children }: { children: React.ReactNode }) => <p className="mt-1.5 text-xs text-zinc-500">{children}</p>;
const Err = ({ id, children }: { id: string; children?: React.ReactNode }) => (children ? <p id={id} role="alert" className="mt-1.5 text-xs font-medium text-danger">{children}</p> : null);

export function NewCampaignForm() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [niches, setNiches] = useState<string[]>([]);
  const [cities, setCities] = useState<string[]>([]);
  const [errors, setErrors] = useState<{ name?: string; budget?: string; end?: string }>({});

  function validate(f: FormData) {
    const e: typeof errors = {};
    const name = String(f.get("name") ?? "").trim();
    if (!name) e.name = "Give the campaign a name so you can find it later.";
    const budget = Number(f.get("budget") || 0);
    if (!Number.isFinite(budget) || budget < 0) e.budget = "Budget can't be negative.";
    const start = String(f.get("start") || ""), end = String(f.get("end") || "");
    if (start && end && end < start) e.end = "End date is before the start date.";
    return e;
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const found = validate(f);
    setErrors(found);
    if (Object.keys(found).length) return;
    setBusy(true);
    try {
      const r = await fetch("/api/campaigns", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: String(f.get("name")).trim(), brief: f.get("brief"), goal: f.get("goal"), budget: Number(f.get("budget") || 0),
          start: f.get("start") || null, end: f.get("end") || null, niches, targetCities: cities,
        }),
      });
      const j = await r.json();
      if (!r.ok) return void toast.error(j.error ?? "Could not create campaign");
      toast.success("Campaign created");
      router.push(`/app/campaigns/${j.id}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="rounded-card border border-zinc-200 bg-card p-5 sm:p-6">
      <Section title="Basics" hint="What the campaign is called and what it should achieve.">
        <div>
          <Label htmlFor="name">Campaign name</Label>
          <Input id="name" name="name" maxLength={120} placeholder="Monsoon skincare launch" aria-invalid={!!errors.name} aria-describedby={errors.name ? "name-err" : undefined} onChange={() => errors.name && setErrors((p) => ({ ...p, name: undefined }))} />
          <Err id="name-err">{errors.name}</Err>
        </div>
        <div>
          <Label htmlFor="goal">Goal</Label>
          <Select id="goal" name="goal" defaultValue="awareness">
            <option value="awareness">Awareness: reach and views</option>
            <option value="consideration">Consideration: engagement and saves</option>
            <option value="conversion">Conversion: clicks and sales</option>
          </Select>
          <Hint>Shapes which metrics you lead with in the report.</Hint>
        </div>
        <div>
          <Label htmlFor="brief">Brief</Label>
          <Textarea id="brief" name="brief" rows={5} placeholder="What are you promoting, to whom, and what should creators make?" />
          <Hint>Shared with AI when it drafts outreach and scores creator fit, so be specific about product and audience.</Hint>
        </div>
      </Section>

      <Section title="Budget and dates" hint="Booked fees (confirmed, live, completed) are tracked against this budget.">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Label htmlFor="budget">Total budget (₹)</Label>
            <Input id="budget" name="budget" type="number" min={0} step={1000} defaultValue={100000} className="font-mono tnum" aria-invalid={!!errors.budget} aria-describedby={errors.budget ? "budget-err" : undefined} />
            <Err id="budget-err">{errors.budget}</Err>
          </div>
          <div><Label htmlFor="start">Start date</Label><Input id="start" name="start" type="date" /></div>
          <div>
            <Label htmlFor="end">End date</Label>
            <Input id="end" name="end" type="date" aria-invalid={!!errors.end} aria-describedby={errors.end ? "end-err" : undefined} />
            <Err id="end-err">{errors.end}</Err>
          </div>
        </div>
      </Section>

      <Section title="Targeting" hint="Optional. Used to suggest creators and to give outreach drafts local context.">
        <div><Label>Niches</Label><Chips label="Target niches" options={NICHES} value={niches} onChange={setNiches} /></div>
        <div><Label>Cities</Label><Chips label="Target cities" options={CITIES} value={cities} onChange={setCities} /></div>
      </Section>

      <div className="flex justify-end gap-2 border-t border-zinc-200 pt-5">
        <ButtonLink href="/app/campaigns" variant="ghost">Cancel</ButtonLink>
        <Button type="submit" disabled={busy}>{busy ? "Creating…" : "Create campaign"}</Button>
      </div>
    </form>
  );
}
