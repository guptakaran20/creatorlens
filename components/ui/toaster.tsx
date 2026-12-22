"use client";
import { Toaster as Sonner } from "sonner";

export function Toaster() {
  return (
    <Sonner
      position="bottom-right"
      gap={8}
      toastOptions={{
        unstyled: false,
        classNames: {
          toast: "!rounded-card !border !border-zinc-200 !bg-white !font-sans !text-[13px] !text-zinc-900 !shadow-pop",
          title: "!font-medium",
          description: "!text-zinc-500",
          actionButton: "!rounded-control !bg-primary !text-on-primary",
          cancelButton: "!rounded-control !bg-zinc-100 !text-zinc-700",
          success: "[&_[data-icon]]:!text-success",
          error: "[&_[data-icon]]:!text-danger",
        },
      }}
    />
  );
}
