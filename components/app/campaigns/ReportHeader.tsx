import { dateRange, fmtDate } from "./kit";

/** Title block for a client-facing report (used in-app and on the public page). */
export function ReportHeader({ name, goal, start, end, orgName, updatedAt }: { name: string; goal: string; start: Date | string | null; end: Date | string | null; orgName?: string; updatedAt?: string | Date }) {
  return (
    <header className="border-b border-zinc-950 pb-5 print:pb-4">
      <p className="label-mono uppercase">{orgName ? `${orgName} · ` : ""}Campaign report</p>
      <h1 className="mt-2 font-display text-[2rem] font-extrabold leading-tight text-zinc-950 print:text-2xl">{name}</h1>
      <dl className="mt-3 flex flex-wrap gap-x-8 gap-y-1 text-[13px]">
        <div className="flex gap-2"><dt className="text-zinc-500">Period</dt><dd className="font-mono tnum text-zinc-900">{dateRange(start, end)}</dd></div>
        <div className="flex gap-2"><dt className="text-zinc-500">Objective</dt><dd className="capitalize text-zinc-900">{goal}</dd></div>
        {updatedAt && <div className="flex gap-2"><dt className="text-zinc-500">Updated</dt><dd className="font-mono tnum text-zinc-900">{fmtDate(updatedAt)}</dd></div>}
      </dl>
    </header>
  );
}
