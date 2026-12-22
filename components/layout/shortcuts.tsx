"use client";
import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Dialog } from "@/components/ui/overlay";

type NavKey = { href: string; label: string; key?: string };

/** True when a keystroke belongs to a text field, so global shortcuts must not fire. */
function typing(t: EventTarget | null) {
  const el = t as HTMLElement | null;
  if (!el) return false;
  return el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName) || !!el.closest("dialog[open]");
}

/**
 * Linear-style navigation: press G, then a letter within a second. "/" opens search, "?" opens the cheat sheet.
 */
export function useShortcuts({ nav, onSearch, onHelp }: { nav: NavKey[]; onSearch: () => void; onHelp: () => void }) {
  const router = useRouter();
  const pendingG = useRef<number | null>(null);
  useEffect(() => {
    const clear = () => { if (pendingG.current) window.clearTimeout(pendingG.current); pendingG.current = null; };
    const down = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented || typing(e.target)) return;
      const k = e.key.toLowerCase();
      if (pendingG.current) {
        clear();
        const hit = nav.find((n) => n.key === k);
        if (hit) { e.preventDefault(); router.push(hit.href); }
        return;
      }
      if (k === "g") { pendingG.current = window.setTimeout(clear, 1000); return; }
      if (e.key === "/") { e.preventDefault(); onSearch(); return; }
      if (e.key === "?") { e.preventDefault(); onHelp(); }
    };
    document.addEventListener("keydown", down);
    return () => { document.removeEventListener("keydown", down); clear(); };
  }, [nav, onSearch, onHelp, router]);
}

const Keys = ({ keys }: { keys: string[] }) => (
  <span className="flex shrink-0 items-center gap-1">
    {keys.map((k, i) => (
      <span key={i} className="flex items-center gap-1">
        {i > 0 && <span className="text-[11px] text-zinc-400">then</span>}
        <kbd className="kbd min-w-[1.4rem] text-center text-[11px]">{k}</kbd>
      </span>
    ))}
  </span>
);

export function ShortcutsDialog({ open, onClose, nav }: { open: boolean; onClose: () => void; nav: NavKey[] }) {
  const general: [string, string[]][] = [
    ["Search creators or jump to a page", ["⌘", "K"]],
    ["Open search", ["/"]],
    ["Show this cheat sheet", ["?"]],
    ["Close a dialog or menu", ["Esc"]],
  ];
  return (
    <Dialog open={open} onClose={onClose} title="Keyboard shortcuts" description="Work through CreatorLens without the mouse." className="max-w-xl">
      <div className="grid gap-6 sm:grid-cols-2">
        <section>
          <h3 className="label-mono mb-2">Go to</h3>
          <ul className="divide-y divide-zinc-100">
            {nav.filter((n) => n.key).map((n) => (
              <li key={n.href} className="flex items-center justify-between gap-3 py-1.5 text-[13px] text-zinc-700">{n.label}<Keys keys={["G", n.key!.toUpperCase()]} /></li>
            ))}
          </ul>
        </section>
        <section>
          <h3 className="label-mono mb-2">General</h3>
          <ul className="divide-y divide-zinc-100">
            {general.map(([label, keys]) => (
              <li key={label} className="flex items-center justify-between gap-3 py-1.5 text-[13px] text-zinc-700">{label}<span className="flex gap-1">{keys.map((k) => <kbd key={k} className="kbd min-w-[1.4rem] text-center text-[11px]">{k}</kbd>)}</span></li>
            ))}
          </ul>
          <h3 className="label-mono mb-2 mt-5">Campaign board</h3>
          <ul className="divide-y divide-zinc-100">
            {([["Pick up a focused card", ["Space"]], ["Move between stages", ["←", "→"]], ["Drop or cancel", ["Space", "Esc"]]] as [string, string[]][]).map(([label, keys]) => (
              <li key={label} className="flex items-center justify-between gap-3 py-1.5 text-[13px] text-zinc-700">{label}<span className="flex gap-1">{keys.map((k) => <kbd key={k} className="kbd min-w-[1.4rem] text-center text-[11px]">{k}</kbd>)}</span></li>
            ))}
          </ul>
        </section>
      </div>
    </Dialog>
  );
}
