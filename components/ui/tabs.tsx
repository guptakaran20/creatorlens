"use client";
import { cn } from "@/lib/cn";
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";

export function Tabs({ tabs, defaultValue, className }: { tabs: { value: string; label: string; content: React.ReactNode }[]; defaultValue?: string; className?: string }) {
  const [active, setActive] = useState(defaultValue ?? tabs[0]?.value);
  const list = useRef<HTMLDivElement>(null);
  const [bar, setBar] = useState<{ left: number; width: number } | null>(null);
  const uid = useId();

  const measure = useCallback(() => {
    const el = list.current?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (el) setBar({ left: el.offsetLeft, width: el.offsetWidth });
  }, []);
  useLayoutEffect(measure, [active, measure]);
  useEffect(() => {
    const ro = new ResizeObserver(measure);
    if (list.current) ro.observe(list.current);
    return () => ro.disconnect();
  }, [measure]);

  function onKey(e: React.KeyboardEvent) {
    const i = tabs.findIndex((t) => t.value === active);
    const next = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : null;
    if (next === null) return;
    e.preventDefault();
    const t = tabs[(next + tabs.length) % tabs.length];
    setActive(t.value);
    list.current?.querySelector<HTMLElement>(`[data-tab="${t.value}"]`)?.focus();
  }

  return (
    <div className={className}>
      <div ref={list} role="tablist" onKeyDown={onKey} className="thin-scroll relative flex gap-1 overflow-x-auto border-b border-zinc-200">
        {tabs.map((t) => (
          <button
            key={t.value}
            id={`${uid}-${t.value}`}
            data-tab={t.value}
            role="tab"
            tabIndex={active === t.value ? 0 : -1}
            aria-selected={active === t.value}
            aria-controls={`${uid}-panel`}
            onClick={() => setActive(t.value)}
            className={cn(
              "-mb-px whitespace-nowrap rounded-t-md px-3 py-2.5 text-sm font-medium transition-colors",
              active === t.value ? "text-zinc-950" : "text-zinc-500 hover:bg-zinc-100/70 hover:text-zinc-900",
            )}
          >
            {t.label}
          </button>
        ))}
        {bar && (
          <span
            aria-hidden
            className="absolute bottom-0 h-0.5 rounded-full bg-lens-500 transition-[transform,width] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)]"
            style={{ width: bar.width, transform: `translateX(${bar.left}px)` }}
          />
        )}
      </div>
      <div key={active} id={`${uid}-panel`} role="tabpanel" aria-labelledby={`${uid}-${active}`} className="animate-fade-in pt-5">{tabs.find((t) => t.value === active)?.content}</div>
    </div>
  );
}
