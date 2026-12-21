import "server-only";
import { cookies } from "next/headers";
import { db } from "@/lib/db";

export const SESSION_COOKIE = "cl_session";

export type Session = {
  user: { id: string; name: string; email: string };
  org: { id: string; name: string };
};

/** Demo session: the cookie holds a user id set by /login. Returns null when signed out. */
export async function getSession(): Promise<Session | null> {
  const id = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!id) return null;
  const user = await db.user.findUnique({ where: { id }, include: { org: true } });
  if (!user?.org) return null;
  return {
    user: { id: user.id, name: user.name ?? user.email, email: user.email },
    org: { id: user.org.id, name: user.org.name },
  };
}
