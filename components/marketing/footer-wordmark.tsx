"use client";
import { useInView } from "@/components/motion";

/** Oversized wordmark whose letters rise from a clipped baseline when the footer scrolls into view. */
export function FooterWordmark() {
  const { ref, inView } = useInView<HTMLDivElement>("0px 0px -5% 0px");
  const word = "CreatorLens";
  return (
    <div ref={ref} aria-hidden data-split data-shown={inView || undefined} className="select-none overflow-hidden whitespace-nowrap pb-[0.04em] text-center font-display text-[17vw] leading-[0.9] text-white/[0.1] [mask-image:linear-gradient(to_bottom,black_35%,transparent)] lg:text-[15.5rem]">
      {word.split("").map((ch, i) => (
        <span key={i} className="inline-block overflow-hidden align-top">
          <span className="split-word inline-block" style={{ "--reveal-delay": `${i * 45}ms` } as React.CSSProperties}>{ch}</span>
        </span>
      ))}
    </div>
  );
}
