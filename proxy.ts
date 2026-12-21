import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { db } from "@/lib/db";

// Proxy runs before streaming starts, so a missing record can return a real 404 status
// (notFound() inside a Cache Components page runs after the shell is sent => 200).
async function exists(path: string): Promise<boolean> {
  const seg = decodeURIComponent(path.split("/").filter(Boolean).pop() ?? "");
  if (!seg) return false;
  try {
    if (path.startsWith("/r/")) {
      const r = await db.report.findUnique({ where: { shareToken: seg }, select: { isPublic: true } });
      return !!r?.isPublic;
    }
    if (path.startsWith("/creators/")) return !!(await db.creator.findUnique({ where: { handle: seg }, select: { id: true } }));
    if (path.startsWith("/app/creators/")) return !!(await db.creator.findUnique({ where: { id: seg }, select: { id: true } }));
  } catch {
    return true; // let the page decide on DB errors
  }
  return true;
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname.startsWith("/app/") && !request.cookies.get("cl_session")?.value) {
    const url = new URL("/login", request.url);
    url.searchParams.set("next", pathname + request.nextUrl.search);
    return NextResponse.redirect(url);
  }
  if (!(await exists(pathname))) {
    return NextResponse.rewrite(new URL("/_not-found-record", request.url), { status: 404 });
  }
  return NextResponse.next();
}

export const config = { matcher: ["/app/:path*", "/creators/:handle", "/r/:token"] };
