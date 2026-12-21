"use client";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DropdownMenu, MenuItem, Sheet, Tooltip } from "@/components/ui/overlay";

export function OverlaysDemo() {
  const [dlg, setDlg] = useState(false);
  const [sheet, setSheet] = useState(false);
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button variant="secondary" onClick={() => setDlg(true)}>Open dialog</Button>
      <Button variant="secondary" onClick={() => setSheet(true)}>Open sheet</Button>
      <Button variant="secondary" onClick={() => toast.success("Added to list")}>Show toast</Button>
      <DropdownMenu align="left" trigger={<span className="inline-flex h-10 items-center rounded-control border border-zinc-200 px-4 text-sm">Menu</span>}>
        <MenuItem>Add to list</MenuItem>
        <MenuItem>Compare</MenuItem>
      </DropdownMenu>
      <Tooltip label="Tooltips appear on hover and focus"><Button variant="ghost">Hover me</Button></Tooltip>
      <Dialog open={dlg} onClose={() => setDlg(false)} title="Share report" description="Anyone with the link can view.">
        <p className="text-sm text-zinc-600">Dialog content goes here.</p>
      </Dialog>
      <Sheet open={sheet} onClose={() => setSheet(false)} title="Filters"><p className="text-sm text-zinc-600">Sheet content.</p></Sheet>
    </div>
  );
}
