import Link from "next/link";
import { ArrowRight, Plus, Shield } from "lucide-react";

import { getVisibleApps } from "@/lib/apps";
import { requireUser } from "@/lib/auth";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export default async function AppsPage() {
  const user = await requireUser();
  const apps = await getVisibleApps(user);

  return (
    <div className="mx-auto max-w-7xl p-6 lg:p-8">
      <PageHeader
        title="Select Adobe app"
        description="Choose the product workspace before viewing dashboards or creating reports."
        actions={
          user.role === "ADMIN" ? (
            <Button asChild variant="outline">
              <Link href="/admin/apps">
                <Shield className="mr-2 h-4 w-4" />
                Manage apps
              </Link>
            </Button>
          ) : null
        }
      />

      {apps.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center">
            <p className="text-sm text-muted-foreground">No Adobe app access is assigned to your account yet.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {apps.map((app) => (
            <Link
              key={app.id}
              href={`/apps/${app.id}/dashboard`}
              className="group rounded-lg border bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-3">
                <div
                  className="flex h-12 w-12 items-center justify-center rounded-lg text-base font-bold text-white shadow-sm"
                  style={{ backgroundColor: app.iconColor }}
                >
                  {app.shortCode}
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:text-primary" />
              </div>
              <div className="mt-4">
                <div className="font-semibold text-slate-950">{app.name}</div>
                <p className="mt-1 line-clamp-2 min-h-10 text-sm text-muted-foreground">{app.description}</p>
              </div>
              <div className="mt-4 flex items-center gap-2">
                <Badge variant="muted">{app._count.reports} reports</Badge>
                {user.role === "ADMIN" && <Badge variant="muted">{app._count.userAccess} users</Badge>}
              </div>
            </Link>
          ))}
        </div>
      )}

      {user.role === "ADMIN" && (
        <div className="mt-6">
          <Button asChild>
            <Link href="/admin/apps">
              <Plus className="mr-2 h-4 w-4" />
              Add another Adobe app
            </Link>
          </Button>
        </div>
      )}
    </div>
  );
}
