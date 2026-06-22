import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export const dynamic = "force-dynamic";

const ROLES = ["ADMIN", "QA_LEAD", "QA_USER", "VIEWER"];

export default async function AdminUsersPage() {
  await requireAdmin();
  const [users, apps] = await Promise.all([
    prisma.user.findMany({
      orderBy: { createdAt: "asc" },
      include: { appAccess: { include: { app: true } } },
    }),
    prisma.adobeApp.findMany({ where: { active: true }, orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="mx-auto max-w-7xl p-6 lg:p-8">
      <PageHeader title="Manage users" description="Create users, assign roles, and control Adobe app access." />

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Create user</CardTitle>
        </CardHeader>
        <CardContent>
          <form action="/api/admin/users" method="post" className="grid gap-4 lg:grid-cols-4">
            <input type="hidden" name="action" value="create" />
            <Field label="Name"><Input name="name" required placeholder="New QA User" /></Field>
            <Field label="Email"><Input name="email" type="email" required placeholder="user@adobereport.local" /></Field>
            <Field label="Password"><Input name="password" type="text" required placeholder="Temporary password" /></Field>
            <Field label="Role">
              <select name="role" defaultValue="QA_USER" className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm">
                {ROLES.map((role) => <option key={role} value={role}>{role}</option>)}
              </select>
            </Field>
            <div className="lg:col-span-4">
              <div className="mb-2 text-sm font-medium">App access</div>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
                {apps.map((app) => (
                  <label key={app.id} className="flex items-center gap-2 rounded-md border p-2 text-sm">
                    <input type="checkbox" name="appIds" value={app.id} />
                    <span>{app.name}</span>
                  </label>
                ))}
              </div>
            </div>
            <div className="lg:col-span-4">
              <Button type="submit">Create user</Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>User</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Access</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-[360px]">Update user</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>
                    <div className="font-medium">{user.name}</div>
                    <div className="text-xs text-muted-foreground">{user.email}</div>
                  </TableCell>
                  <TableCell><Badge variant="muted">{user.role}</Badge></TableCell>
                  <TableCell className="max-w-sm">
                    <div className="flex flex-wrap gap-1">
                      {user.role === "ADMIN" ? (
                        <Badge variant="success">All apps</Badge>
                      ) : (
                        user.appAccess.map(({ app }) => <Badge key={app.id} variant="muted">{app.shortCode}</Badge>)
                      )}
                    </div>
                  </TableCell>
                  <TableCell><Badge variant={user.active ? "success" : "muted"}>{user.active ? "Active" : "Disabled"}</Badge></TableCell>
                  <TableCell>
                    <form action="/api/admin/users" method="post" className="space-y-2">
                      <input type="hidden" name="action" value="update" />
                      <input type="hidden" name="id" value={user.id} />
                      <div className="grid grid-cols-2 gap-2">
                        <Input name="name" defaultValue={user.name} aria-label={`${user.name} name`} />
                        <Input name="email" type="email" defaultValue={user.email} aria-label={`${user.name} email`} />
                        <Input name="password" placeholder="New password optional" aria-label={`${user.name} password`} />
                        <select name="role" defaultValue={user.role} className="h-10 rounded-md border border-input bg-background px-3 text-sm">
                          {ROLES.map((role) => <option key={role} value={role}>{role}</option>)}
                        </select>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {apps.map((app) => (
                          <label key={app.id} className="flex items-center gap-1 text-xs">
                            <input
                              type="checkbox"
                              name="appIds"
                              value={app.id}
                              defaultChecked={user.appAccess.some((access) => access.appId === app.id)}
                            />
                            {app.shortCode}
                          </label>
                        ))}
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <label className="flex items-center gap-2 text-xs text-muted-foreground">
                          <input name="active" type="checkbox" defaultChecked={user.active} />
                          Active
                        </label>
                        <Button type="submit" size="sm">Save</Button>
                      </div>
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
