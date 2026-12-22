import clsx, { type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/** tailwind-merge taught this theme's custom tokens, so a later `h-8` or `rounded-card` overrides the base class. */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      radius: ["control", "card", "hero"],
      shadow: ["card", "pop"],
      font: ["display"],
    },
  },
});

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));
