"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ClipboardCheck, LayoutDashboard, FileText, Plus, Settings, Grid3X3, Shield, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";

type ShellApp = {
  id: string;
  name: string;
  shortCode: string;
  iconColor: string;
};

export function AppShell({
  children,
  user,
  apps,
}: {
  children: React.ReactNode;
  user: { name: string; email: string; role: string };
  apps: ShellApp[];
}) {
  const pathname = usePathname();
  const selectedApp = apps.find((app) => pathname.startsWith(`/apps/${app.id}`));
  const workspaceBase = selectedApp ? `/apps/${selectedApp.id}` : null;
  const nav = workspaceBase
    ? [
        { href: `${workspaceBase}/dashboard`, label: "Dashboard", icon: LayoutDashboard },
        { href: `${workspaceBase}/reports`, label: "Reports", icon: FileText },
        { href: `${workspaceBase}/reports/new`, label: "New report", icon: Plus },
      ]
    : [];

  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className="no-print sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r bg-white md:flex">
        <div className="flex items-center gap-2.5 border-b px-5 py-5">
          <div className="rounded-lg bg-primary p-2 text-primary-foreground shadow-sm">
            <ClipboardCheck className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-semibold leading-tight">Adobe Report Studio</div>
            <div className="text-[11px] text-muted-foreground">Test report builder</div>
          </div>
        </div>
        <nav className="flex-1 space-y-1 p-3">
          <Link
            href="/apps"
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              pathname === "/apps"
                ? "bg-primary/10 text-primary"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
            )}
          >
            <Grid3X3 className="h-4 w-4" />
            Adobe apps
          </Link>

          {selectedApp && (
            <div className="my-3 rounded-lg border bg-slate-50 p-3">
              <div className="flex items-center gap-2">
                <div
                  className="flex h-8 w-8 items-center justify-center rounded-md text-xs font-bold text-white"
                  style={{ backgroundColor: selectedApp.iconColor }}
                >
                  {selectedApp.shortCode}
                </div>
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold">{selectedApp.name}</div>
                  <div className="text-[11px] text-muted-foreground">Selected workspace</div>
                </div>
              </div>
            </div>
          )}

          {nav.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-primary/10 text-primary"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
                )}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}

          {user.role === "ADMIN" && (
            <>
              <div className="px-3 pt-4 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                Admin
              </div>
              <Link
                href="/admin"
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  pathname.startsWith("/admin")
                    ? "bg-primary/10 text-primary"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
                )}
              >
                <Shield className="h-4 w-4" />
                Admin console
              </Link>
            </>
          )}
        </nav>
        <div className="space-y-3 border-t p-4">
          <div>
            <div className="truncate text-xs font-medium text-slate-900">{user.name}</div>
            <div className="truncate text-[11px] text-muted-foreground">{user.email}</div>
          </div>
          <form action="/api/auth/logout" method="post">
            <button className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs text-slate-600 hover:bg-slate-100">
              <LogOut className="h-3.5 w-3.5" />
              Sign out
            </button>
          </form>
        </div>
      </aside>
      <main className="min-w-0 flex-1">{children}</main>
    </div>
  );
}
