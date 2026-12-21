import { cn } from "@/lib/cn";

/** Infinite horizontal scroll. Pauses on hover; static under reduced motion. Children are rendered twice. */
export function Marquee({ children, className, speed = 40, reverse }: { children: React.ReactNode; className?: string; speed?: number; reverse?: boolean }) {
  return (
    <div className={cn("group relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]", className)}>
      <div
        className="flex w-max animate-marquee gap-4 group-hover:[animation-play-state:paused]"
        style={{ animationDuration: `${speed}s`, animationDirection: reverse ? "reverse" : "normal" }}
      >
        <div className="flex shrink-0 gap-4">{children}</div>
        <div className="flex shrink-0 gap-4" aria-hidden>{children}</div>
      </div>
    </div>
  );
}
