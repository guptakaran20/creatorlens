import { Badge } from "@/components/ui/badge";

export function SourceBadge({ source }: { source: string }) {
  const synthetic = source === "synthetic";
  return (
    <Badge tone={synthetic ? "synthetic" : "public"} title={synthetic ? "Generated test data, not a real creator" : `Source: ${source}`}>
      {synthetic ? "Synthetic" : source}
    </Badge>
  );
}
