import { cn } from "@/lib/cn";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function Table({ className, ...props }: React.TableHTMLAttributes<HTMLTableElement>) {
  return (
    <div className="overflow-x-auto rounded-card border border-zinc-200 bg-white">
      <table className={cn("w-full text-left text-sm", className)} {...props} />
    </div>
  );
}
export const THead = (p: React.HTMLAttributes<HTMLTableSectionElement>) => (
  <thead className="bg-zinc-50 text-xs font-normal text-zinc-500" {...p} />
);
export const TH = ({ className, ...p }: React.ThHTMLAttributes<HTMLTableCellElement>) => (
  <th className={cn("whitespace-nowrap px-4 py-3 font-medium", className)} {...p} />
);
export const TR = ({ className, ...p }: React.HTMLAttributes<HTMLTableRowElement>) => (
  <tr className={cn("border-t border-zinc-100 transition-colors hover:bg-zinc-50 aria-selected:bg-lens-50/60 aria-selected:hover:bg-lens-50", className)} {...p} />
);
export const TD = ({ className, ...p }: React.TdHTMLAttributes<HTMLTableCellElement>) => (
  <td className={cn("px-4 py-3 align-middle", className)} {...p} />
);

export function Pagination({ page, pages, hrefFor }: { page: number; pages: number; hrefFor: (page: number) => string }) {
  const btn = "inline-flex h-9 items-center gap-1 rounded-control border border-zinc-200 bg-white px-3 text-sm shadow-[0_1px_1px_rgb(0_0_0/0.04)] transition-[background-color,transform] hover:bg-zinc-50 active:scale-[0.97]";
  return (
    <nav className="flex items-center justify-between gap-3 text-sm" aria-label="Pagination">
      {page > 1 ? <Link href={hrefFor(page - 1)} className={btn}><ChevronLeft className="size-4" />Previous</Link> : <span />}
      <span className="text-zinc-500 tnum">Page {page} of {pages}</span>
      {page < pages ? <Link href={hrefFor(page + 1)} className={btn}>Next<ChevronRight className="size-4" /></Link> : <span />}
    </nav>
  );
}
