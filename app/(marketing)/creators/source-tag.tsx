import { Badge } from "@/components/ui/badge";

/** Data-origin label: synthetic records get the dashed tag, anything else shows its source name. */
export function SourceTag({ source }: { source: string }) {
  if (source === "synthetic") return <Badge tone="synthetic" title="Generated test data, not a real creator">Synthetic</Badge>;
  return <Badge tone="public" title={`Source: ${source}`} className="capitalize">{source.replace(/_/g, " ")}</Badge>;
}
