import { cn } from "@/lib/cn";

/** Mark: a black tile with an open lens ring and an orange focus point. */
export function LogoMark({ className, dark }: { className?: string; dark?: boolean }) {
  return (
    <svg viewBox="0 0 28 28" className={cn("size-6", className)} aria-hidden>
      <rect width="28" height="28" rx="6" fill={dark ? "#ffffff" : "#0a0a0a"} />
      <circle cx="14" cy="14" r="7.25" fill="none" stroke={dark ? "#0a0a0a" : "#ffffff"} strokeWidth="2" />
      <circle cx="16.6" cy="11.4" r="2.4" fill="#ff4d00" />
    </svg>
  );
}
export function Wordmark({ dark, className }: { dark?: boolean; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <LogoMark dark={dark} />
      <span className={cn("text-[17px] font-semibold tracking-[-0.02em]", dark ? "text-white" : "text-zinc-900")}>CreatorLens</span>
    </span>
  );
}
