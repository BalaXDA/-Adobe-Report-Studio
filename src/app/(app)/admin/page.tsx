import Link from "next/link";
import { AppWindow, ClipboardList, FileText, Settings, Users } from "lucide-react";

import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  await requireAdmin();
  const [appCount, userCount, reportCount, auditCount] = await Promise.all([
    prisma.adobeApp.count(),
    prisma.user.count(),
    prisma.report.count(),
    prisma.auditLog.count(),
  ]);

  const items = [
    { href: "/admin/apps", label: "Adobe apps", value: appCount, icon: AppWindow },
    { href: "/admin/users", label: "Users", value: userCount, icon: Users },
    { href: "/admin/options", label: "Report options", value: "Manage", icon: Settings },
    { href: "/admin/audit", label: "Audit log", value: auditCount, icon: ClipboardList },
  ];

  return (
    <div className="mx-auto max-w-7xl p-6 lg:p-8">
      <PageHeader
        title="Admin console"
        description={`${reportCount} reports across all Adobe app workspaces.`}
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href}>
              <Card className="transition hover:border-primary/30 hover:shadow-sm">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">{item.label}</CardTitle>
                  <Icon className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-semibold">{item.value}</div>
                  <div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                    <FileText className="h-3 w-3" />
                    Open
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
