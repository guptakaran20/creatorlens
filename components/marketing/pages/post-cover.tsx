import { cn } from "@/lib/cn";

/** Generated typographic cover: dot grid, oversized ghost initial, tag + title in mono/display. */
export function PostCover({ title, tag, minutes, className, large, hideTitle }: { title: string; tag: string; minutes: number; className?: string; large?: boolean; hideTitle?: boolean }) {
  return (
    <div className={cn("relative isolate flex h-full min-h-64 flex-col justify-between overflow-hidden bg-zinc-950 p-6 text-white sm:p-8", className)}>
      <div aria-hidden className="dot-grid absolute inset-0 -z-10" />
      <span aria-hidden className="absolute -bottom-10 -right-2 -z-10 select-none font-display text-[16rem] leading-none text-white/[0.05] transition-transform duration-700 ease-out group-hover:-translate-y-2 sm:text-[22rem]">{title[0]}</span>
      <p className="label-mono !text-zinc-400">{tag} · {minutes} min read</p>
      <div>
        <span aria-hidden className="mb-5 block h-[3px] w-12 bg-lens-500 transition-[width] duration-500 ease-out group-hover:w-24" />
        {!hideTitle && <p className={cn("font-display max-w-[16ch]", large ? "text-[2.25rem] sm:text-[3.25rem]" : "text-3xl")}>{title}</p>}
      </div>
    </div>
  );
}
