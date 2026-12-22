import { expect, it } from "vitest";
import { cn } from "@/lib/cn";
it("merges", () => {
  expect(cn("h-10 w-full text-sm text-zinc-900", "h-8 text-[13px]")).toBe("w-full text-zinc-900 h-8 text-[13px]");
  expect(cn("rounded-control shadow-card", "rounded-full shadow-pop")).toBe("rounded-full shadow-pop");
  expect(cn("text-lens-600 text-sm")).toBe("text-lens-600 text-sm");
  expect(cn("bg-zinc-950 text-white", "bg-lens-500")).toBe("text-white bg-lens-500");
  expect(cn("label-mono kbd", "page-in")).toBe("label-mono kbd page-in");
});
