import Link from "next/link";
import { redirect } from "next/navigation";
import { ClipboardCheck } from "lucide-react";

import { getCurrentUser } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default async function LoginPage({
  searchParams,
}: {
  searchParams?: { error?: string };
}) {
  const user = await getCurrentUser();
  if (user) redirect("/apps");

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 flex items-center justify-center gap-2 text-white">
          <div className="rounded-lg bg-white p-2 text-slate-950">
            <ClipboardCheck className="h-5 w-5" />
          </div>
          <div>
            <div className="font-semibold">Adobe Report Studio</div>
            <div className="text-xs text-white/55">Secure test reporting portal</div>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Sign in</CardTitle>
            <CardDescription>Select apps, create reports, and manage QA workspaces.</CardDescription>
          </CardHeader>
          <CardContent>
            {searchParams?.error && (
              <div className="mb-4 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
                Invalid email or password.
              </div>
            )}
            <form action="/api/auth/login" method="post" className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" name="email" type="email" required placeholder="admin@adobereport.local" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input id="password" name="password" type="password" required placeholder="Password" />
              </div>
              <Button type="submit" className="w-full">
                Sign in
              </Button>
            </form>

            <div className="mt-5 rounded-md bg-slate-50 p-3 text-xs text-slate-600">
              <div className="font-medium text-slate-900">Local demo credentials</div>
              <div className="mt-2 grid gap-1">
                <div>Admin: admin@adobereport.local / Admin@12345</div>
                <div>User: qa.user@adobereport.local / User@12345</div>
              </div>
            </div>

            <Button asChild variant="ghost" className="mt-4 w-full">
              <Link href="/">Back to home</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
