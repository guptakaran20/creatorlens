import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { getSession } from "@/lib/session";
import { logout } from "@/app/(marketing)/login/actions";

export const instant = false;
export const metadata = { title: { default: "Workspace", template: "%s | CreatorLens" }, robots: { index: false } };

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/login");
  return (
    <AppShell user={session.user} orgName={session.org.name} onLogout={logout}>
      {children}
    </AppShell>
  );
}
