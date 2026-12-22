"use client";
import { cn } from "@/lib/cn";
import { useInView } from "./reveal";

/** Bar/segment that scales in from the left when scrolled into view. Visible without JS and under reduced motion. */
export function Grow({ className, style, delay = 0, children, title }: { className?: string; style?: React.CSSProperties; delay?: number; children?: React.ReactNode; title?: string }) {
  const { ref, inView } = useInView<HTMLDivElement>("0px", true);
  return (
    <div ref={ref} data-grow data-shown={inView || undefined} title={title} className={cn(className)} style={{ ...style, "--grow-delay": `${delay}ms` } as React.CSSProperties}>
      {children}
    </div>
  );
}

/** Fades its children in once in view. Used for chart blocks so the final state is always fully rendered. */
export function FadeIn({ className, delay = 0, children }: { className?: string; delay?: number; children: React.ReactNode }) {
  const { ref, inView } = useInView<HTMLDivElement>("0px");
  return (
    <div ref={ref} data-fade-in data-shown={inView || undefined} className={className} style={{ "--grow-delay": `${delay}ms` } as React.CSSProperties}>
      {children}
    </div>
  );
}
