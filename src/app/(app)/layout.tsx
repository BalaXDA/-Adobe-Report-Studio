import { AppShell } from "@/components/app-shell";
import { getVisibleApps } from "@/lib/apps";
import { requireUser } from "@/lib/auth";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const apps = await getVisibleApps(user);

  return (
    <AppShell
      user={{ name: user.name, email: user.email, role: user.role }}
      apps={apps.map((app) => ({
        id: app.id,
        name: app.name,
        shortCode: app.shortCode,
        iconColor: app.iconColor,
      }))}
    >
      {children}
    </AppShell>
  );
}
