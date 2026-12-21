import type { Metadata } from "next";
import { Wordmark } from "@/components/ui/logo";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/form";
import { Reveal } from "@/components/motion";
import { WorkspacePreview } from "@/components/marketing/workspace-preview";
import { demoLogin } from "./actions";

export const metadata: Metadata = { title: "Log in", robots: { index: false } };
export const instant = false;

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <section className="grid flex-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <div className="flex items-center px-4 py-14 sm:px-10 sm:py-20 lg:px-16">
        <div className="mx-auto w-full max-w-md">
          <Reveal variant="fade"><p className="label-mono mb-5 flex items-center gap-3"><span className="h-px w-6 bg-zinc-400" aria-hidden />Demo workspace</p></Reveal>
          <Reveal delay={80}><h1 className="font-display text-[2.5rem] sm:text-[3.5rem]">Open the workspace. No account needed.</h1></Reveal>
          <Reveal delay={160}><p className="mt-5 text-lg leading-relaxed text-zinc-600">CreatorLens is a portfolio project, so there is nothing to sign up for. One click signs you in as the seeded demo user.</p></Reveal>
          <Reveal delay={240} className="mt-8">
            <div className="rounded-card border border-zinc-200 bg-white p-6 transition-colors duration-200 focus-within:border-zinc-900 hover:border-zinc-400 sm:p-7">
              <Wordmark />
              <h2 className="mt-5 text-lg font-semibold">Sign in as the demo user</h2>
              <form action={demoLogin} className="mt-5 space-y-4">
                <input type="hidden" name="next" value={next ?? "/app"} />
                <div>
                  <Label htmlFor="email">Work email</Label>
                  <Input id="email" defaultValue="demo@creatorlens.dev" readOnly />
                </div>
                <div>
                  <Label htmlFor="pw">Password</Label>
                  <Input id="pw" type="password" defaultValue="demo-password" readOnly />
                </div>
                <Button type="submit" size="lg" className="w-full">Enter demo workspace</Button>
              </form>
              <p className="mt-4 text-xs leading-relaxed text-zinc-500">The fields are pre-filled and read-only. Signing in sets one cookie in your browser and creates nothing else.</p>
            </div>
          </Reveal>
        </div>
      </div>
      <WorkspacePreview />
    </section>
  );
}
