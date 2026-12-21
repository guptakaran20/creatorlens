"use client";
import { cn } from "@/lib/cn";
import { Input, Label } from "@/components/ui/form";
import { AnimatedText } from "@/components/marketing/animated-number";

const anim = (v: React.ReactNode) => (typeof v === "string" ? <AnimatedText value={v} /> : v);

/** Two-column tool frame: inputs left, sticky result panel right. */
export function ToolLayout({ inputs, result }: { inputs: React.ReactNode; result: React.ReactNode }) {
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-8">
      <div className="space-y-5 rounded-card border border-zinc-200 bg-white p-5 sm:p-6">{inputs}</div>
      <div className="rounded-card border border-zinc-900 bg-white p-5 sm:p-7 lg:sticky lg:top-24">{result}</div>
    </div>
  );
}

export function NumberField({
  id, label, value, onChange, hint, placeholder, prefix,
}: { id: string; label: string; value: string; onChange: (v: string) => void; hint?: string; placeholder?: string; prefix?: string }) {
  return (
    <div>
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        {prefix && <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-sm text-zinc-500">{prefix}</span>}
        <Input
          id={id}
          inputMode="numeric"
          autoComplete="off"
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value.replace(/[^\d.,]/g, ""))}
          aria-describedby={hint ? `${id}-hint` : undefined}
          className={cn("font-mono tnum", prefix && "pl-7")}
        />
      </div>
      {hint && <p id={`${id}-hint`} className="mt-1.5 text-xs text-zinc-500">{hint}</p>}
    </div>
  );
}

export const toNum = (v: string) => {
  const n = Number(v.replace(/,/g, ""));
  return Number.isFinite(n) && v.trim() !== "" ? n : 0;
};

export function ResultHead({ label, value, sub }: { label: string; value: React.ReactNode; sub?: React.ReactNode }) {
  return (
    <div>
      <p className="label-mono">{label}</p>
      <p aria-live="polite" className="mt-2 font-mono text-[2.5rem] font-medium leading-[1.05] tracking-tighter tnum text-lens-600 sm:text-[3.5rem]">{anim(value)}</p>
      {sub && <div className="mt-3 text-[15px] leading-snug text-zinc-600">{sub}</div>}
    </div>
  );
}

export function StatList({ items }: { items: { label: string; value: React.ReactNode; note?: string }[] }) {
  return (
    <dl className="mt-6 divide-y divide-zinc-200 border-y border-zinc-200">
      {items.map((i) => (
        <div key={i.label} className="flex items-baseline justify-between gap-4 py-2.5">
          <dt className="text-sm text-zinc-600">{i.label}{i.note && <span className="label-mono ml-2">{i.note}</span>}</dt>
          <dd className="text-right font-mono text-sm font-medium tnum text-zinc-900">{anim(i.value)}</dd>
        </div>
      ))}
    </dl>
  );
}

export type Band = { label: string; from: number; to: number; display: string };

/**
 * Horizontal ruled scale: three bands (below / typical / above) with a marker where the value falls.
 * Bands are given in value units; the scale runs 0 to `max`.
 */
export function BenchmarkScale({
  title, bands, max, value, valueLabel, note,
}: { title: string; bands: [Band, Band, Band]; max: number; value: number | null; valueLabel?: string; note?: string }) {
  const p = (v: number) => Math.min(100, Math.max(0, (v / max) * 100));
  const pos = value === null ? null : p(value);
  const tones = ["bg-zinc-100", "bg-zinc-300", "bg-zinc-100"];
  return (
    <figure className="mt-7" aria-label={title}>
      <figcaption className="label-mono mb-6 flex items-center justify-between gap-3">
        <span>{title}</span>
      </figcaption>
      <div className="relative">
        {pos !== null && (
          <div className="absolute -top-6 z-10 -translate-x-1/2 whitespace-nowrap font-mono text-xs font-medium text-zinc-900 transition-[left] duration-500 ease-out" style={{ left: `${Math.min(88, Math.max(12, pos))}%` }}>
            {valueLabel}
          </div>
        )}
        <div className="relative flex h-3 overflow-hidden rounded-[3px] border border-zinc-300" role="img" aria-label={`${title}: ${bands.map((b) => `${b.label} ${b.display}`).join(", ")}${valueLabel ? `. Your value ${valueLabel}` : ""}`}>
          {bands.map((b, i) => (
            <div key={b.label} className={cn(tones[i], "transition-[width] duration-500 ease-out", i > 0 && "border-l border-zinc-300")} style={{ width: `${p(b.to) - p(b.from)}%` }} />
          ))}
        </div>
        {pos !== null && <div className="absolute -top-1 h-5 w-0.5 bg-coral-500 transition-[left] duration-500 ease-out" style={{ left: `calc(${pos}% - 1px)` }} aria-hidden />}
      </div>
      <div className="mt-2 grid grid-cols-3 gap-2 text-xs">
        {bands.map((b, i) => (
          <div key={b.label} className={cn(i === 1 && "text-center", i === 2 && "text-right")}>
            <p className="text-zinc-700">{b.label}</p>
            <p className="font-mono tnum text-zinc-500">{b.display}</p>
          </div>
        ))}
      </div>
      {note && <p className="mt-3 text-xs text-zinc-500">{note}</p>}
    </figure>
  );
}

export type FaqItem = { q: string; a: string };

export function Faq({ items }: { items: FaqItem[] }) {
  const ld = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: items.map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } })) };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <div className="divide-y divide-zinc-200 border-y border-zinc-200">
        {items.map((i) => (
          <details key={i.q} className="group py-5">
            <summary className="flex cursor-pointer list-none items-start justify-between gap-6 text-[17px] font-medium text-zinc-900 [&::-webkit-details-marker]:hidden">
              {i.q}
              <span className="mt-1 font-mono text-sm text-zinc-400 group-open:hidden" aria-hidden>+</span>
              <span className="mt-1 hidden font-mono text-sm text-zinc-400 group-open:inline" aria-hidden>−</span>
            </summary>
            <p className="mt-3 max-w-3xl leading-relaxed text-zinc-600">{i.a}</p>
          </details>
        ))}
      </div>
    </>
  );
}

/** Two-column explainer block: label on the left, prose on the right. */
export function Explainer({ label, title, children }: { label: string; title: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] md:gap-12">
      <div>
        <p className="label-mono mb-3 flex items-center gap-3"><span className="h-px w-6 bg-zinc-400" aria-hidden />{label}</p>
        <h2 className="font-display text-[1.75rem] sm:text-[2.25rem]">{title}</h2>
      </div>
      <div className="space-y-4 leading-relaxed text-zinc-600">{children}</div>
    </div>
  );
}
