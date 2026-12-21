"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

/** Thin top progress bar: starts on internal link clicks, completes when the pathname changes. */
export function NavProgress() {
  const path = usePathname();
  const [w, setW] = useState(0);
  const [show, setShow] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval>>(undefined);
  const prev = useRef(path);

  useEffect(() => {
    const click = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const a = (e.target as Element).closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.origin !== location.origin || a.pathname === location.pathname) return;
      setShow(true); setW(12);
      clearInterval(timer.current);
      timer.current = setInterval(() => setW((x) => (x < 85 ? x + (90 - x) * 0.12 : x)), 200);
    };
    document.addEventListener("click", click);
    return () => { document.removeEventListener("click", click); clearInterval(timer.current); };
  }, []);

  useEffect(() => {
    if (prev.current === path) return;
    prev.current = path;
    clearInterval(timer.current);
    setW(100);
    const t = setTimeout(() => { setShow(false); setW(0); }, 280);
    return () => clearTimeout(t);
  }, [path]);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-0.5">
      <div className="h-full bg-lens-500 shadow-[0_0_8px_rgb(255_77_0/0.6)] transition-[width,opacity] duration-300 ease-out" style={{ width: `${w}%`, opacity: show ? 1 : 0 }} />
    </div>
  );
}
