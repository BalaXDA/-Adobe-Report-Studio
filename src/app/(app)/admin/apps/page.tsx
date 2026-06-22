import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export const dynamic = "force-dynamic";

export default async function AdminAppsPage() {
  await requireAdmin();
  const apps = await prisma.adobeApp.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { reports: true, userAccess: true } } },
  });

  return (
    <div className="mx-auto max-w-7xl p-6 lg:p-8">
      <PageHeader title="Manage Adobe apps" description="Add products and control which app workspaces are active." />

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Add Adobe app</CardTitle>
        </CardHeader>
        <CardContent>
          <form action="/api/admin/apps" method="post" className="grid gap-4 md:grid-cols-5">
            <input type="hidden" name="action" value="create" />
            <Field label="Name"><Input name="name" required placeholder="Adobe Firefly" /></Field>
            <Field label="Code"><Input name="shortCode" required placeholder="Fy" maxLength={4} /></Field>
            <Field label="Tile color"><Input name="iconColor" type="color" defaultValue="#334155" /></Field>
            <Field label="Logo URL"><Input name="logoUrl" placeholder="Optional" /></Field>
            <div className="flex items-end">
              <Button type="submit" className="w-full">Add app</Button>
            </div>
            <div className="md:col-span-5">
              <Field label="Description"><Textarea name="description" rows={2} placeholder="What this app team tests." /></Field>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>App</TableHead>
                <TableHead>Code</TableHead>
                <TableHead>Reports</TableHead>
                <TableHead>Users</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-[360px]">Edit</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {apps.map((app) => (
                <TableRow key={app.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-md text-xs font-bold text-white" style={{ backgroundColor: app.iconColor }}>{app.shortCode}</div>
                      <div>
                        <div className="font-medium">{app.name}</div>
                        <div className="text-xs text-muted-foreground">{app.description}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{app.shortCode}</TableCell>
                  <TableCell>{app._count.reports}</TableCell>
                  <TableCell>{app._count.userAccess}</TableCell>
                  <TableCell><Badge variant={app.active ? "success" : "muted"}>{app.active ? "Active" : "Archived"}</Badge></TableCell>
                  <TableCell>
                    <form action="/api/admin/apps" method="post" className="grid grid-cols-[1fr_56px_44px] gap-2">
                      <input type="hidden" name="action" value="update" />
                      <input type="hidden" name="id" value={app.id} />
                      <Input name="name" defaultValue={app.name} aria-label={`${app.name} name`} />
                      <Input name="shortCode" defaultValue={app.shortCode} aria-label={`${app.name} code`} />
                      <Input name="iconColor" type="color" defaultValue={app.iconColor} aria-label={`${app.name} color`} />
                      <input type="hidden" name="description" value={app.description} />
                      <input type="hidden" name="logoUrl" value={app.logoUrl ?? ""} />
                      <label className="col-span-2 flex items-center gap-2 text-xs text-muted-foreground">
                        <input name="active" type="checkbox" defaultChecked={app.active} />
                        Active
                      </label>
                      <Button type="submit" size="sm">Save</Button>
                    </form>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {children}
    </div>
  );
}
