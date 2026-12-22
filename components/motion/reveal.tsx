"use client";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

/** Fires once when the element scrolls into view. With observeParent, watches the parent instead: needed for
 *  elements that start at scale 0, whose zero-size box never intersects inside a scrolling container. */
export function useInView<T extends Element>(rootMargin = "0px 0px -10% 0px", observeParent = false) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || inView) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (typeof IntersectionObserver === "undefined") { setInView(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setInView(true); io.disconnect(); } }, { rootMargin });
    io.observe((observeParent && el.parentElement) || el);
    return () => io.disconnect();
  }, [inView, rootMargin, observeParent]);
  return { ref, inView };
}

type RevealProps = {
  children: React.ReactNode;
  className?: string;
  /** Delay in ms before this element animates. */
  delay?: number;
  /** "up" rises 16px, "fade" only fades, "scale" grows from 0.97. */
  variant?: "up" | "fade" | "scale";
  as?: "div" | "section" | "li" | "span" | "ul" | "ol";
};

/** Fades/rises its content in once it enters the viewport. Content is visible without JS and under reduced motion. */
export function Reveal({ children, className, delay = 0, variant = "up", as = "div" }: RevealProps) {
  const { ref, inView } = useInView<HTMLElement>();
  const Tag = as as "div";
  return (
    <Tag
      ref={ref as React.Ref<HTMLDivElement>}
      data-reveal={variant}
      data-shown={inView || undefined}
      style={{ "--reveal-delay": `${delay}ms` } as React.CSSProperties}
      className={className}
    >
      {children}
    </Tag>
  );
}

/** Children reveal one after another. Each direct child gets an increasing delay. */
export function Stagger({ children, className, step = 70, variant = "up", as = "div" }: { children: React.ReactNode[] | React.ReactNode; className?: string; step?: number; variant?: RevealProps["variant"]; as?: RevealProps["as"] }) {
  const { ref, inView } = useInView<HTMLElement>();
  const Tag = as as "div";
  const items = Array.isArray(children) ? children : [children];
  return (
    <Tag ref={ref as React.Ref<HTMLDivElement>} className={className} data-stagger data-shown={inView || undefined}>
      {items.map((child, i) => (
        <StaggerItem key={i} index={i} step={step} variant={variant}>{child}</StaggerItem>
      ))}
    </Tag>
  );
}
function StaggerItem({ children, index, step, variant }: { children: React.ReactNode; index: number; step: number; variant: RevealProps["variant"] }) {
  // A real box (not display:contents) so opacity/transform apply. It stretches to fill grid/flex cells.
  return <div data-reveal={variant} style={{ "--reveal-delay": `${index * step}ms` } as React.CSSProperties} className="min-w-0 [&>*]:h-full">{children}</div>;
}

/** Headline that rises in word by word. Pass plain text; use `accent` to colour a trailing phrase orange. */
export function SplitHeadline({ text, accent, className, as = "h1" }: { text: string; accent?: string; className?: string; as?: "h1" | "h2" }) {
  const { ref, inView } = useInView<HTMLHeadingElement>("0px");
  const Tag = as;
  const words = text.split(" ");
  const accentWords = accent ? accent.split(" ") : [];
  const all = [...words.map((w) => ({ w, a: false })), ...accentWords.map((w) => ({ w, a: true }))];
  return (
    <Tag ref={ref} className={cn(className)} data-split data-shown={inView || undefined} aria-label={accent ? `${text} ${accent}` : text}>
      {all.map(({ w, a }, i) => (
        <span key={i} aria-hidden className="inline-block overflow-hidden pb-[0.08em] align-top">
          <span className={cn("split-word inline-block", a && "text-lens-500")} style={{ "--reveal-delay": `${i * 55}ms` } as React.CSSProperties}>
            {w}
          </span>
          {i < all.length - 1 && "\u00a0"}
        </span>
      ))}
    </Tag>
  );
}
