import { ExternalLink, Globe, Mail } from "lucide-react";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/card";
import { PlatformTag } from "./CreatorCards";

type Social = { id: string; platform: string; handle: string; url: string; source: string; sourceUrl: string | null };

const safe = (u: string) => (/^https?:\/\//i.test(u) ? u : undefined);

export function ContactCard({ email, sourceUrl, website, socials }: { email: string | null; sourceUrl: string | null; website: string | null; socials: Social[] }) {
  return (
    <Card>
      <CardHeader><CardTitle>Contact</CardTitle></CardHeader>
      <CardBody className="space-y-3 text-sm">
        {email ? (
          <div>
            <a href={`mailto:${email}`} className="inline-flex items-center gap-2 font-medium text-zinc-900 underline-offset-2 hover:underline"><Mail className="size-4" />{email}</a>
            <p className="mt-1 text-xs text-zinc-500">
              {sourceUrl && safe(sourceUrl) ? <>Found at <a href={sourceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-0.5 text-zinc-700 underline underline-offset-2 hover:text-lens-600">public source<ExternalLink className="size-3" /></a></> : "No public source recorded."}
            </p>
          </div>
        ) : <p className="text-zinc-500">No public business contact on file.</p>}
        {website && safe(website) && (
          <a href={website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-zinc-700 hover:text-lens-600"><Globe className="size-4" />{website.replace(/^https?:\/\//, "")}</a>
        )}
        {socials.length > 0 && (
          <ul className="space-y-1.5 border-t border-zinc-100 pt-3">
            {socials.map((s) => (
              <li key={s.id} className="flex items-center gap-2"><PlatformTag platform={s.platform} />
                {safe(s.url) && !s.url.includes("example.invalid") ? <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-zinc-700 hover:text-lens-600">@{s.handle}</a> : <span className="text-zinc-700">@{s.handle}</span>}
              </li>
            ))}
          </ul>
        )}
      </CardBody>
    </Card>
  );
}
