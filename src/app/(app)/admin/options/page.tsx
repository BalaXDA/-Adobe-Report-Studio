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

export default async function AdminOptionsPage() {
  await requireAdmin();
  const [options, apps] = await Promise.all([
    prisma.reportOption.findMany({ orderBy: [{ type: "asc" }, { label: "asc" }], include: { app: true } }),
    prisma.adobeApp.findMany({ where: { active: true }, orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="mx-auto max-w-7xl p-6 lg:p-8">
      <PageHeader title="Report options" description="Maintain shared option values for future report workflows." />

      <Card className="mb-6">
        <CardHeader><CardTitle>Add option</CardTitle></CardHeader>
        <CardContent>
          <form action="/api/admin/options" method="post" className="grid gap-4 md:grid-cols-5">
            <Field label="Type"><Input name="type" required placeholder="BUILD_CHANNEL" /></Field>
            <Field label="Label"><Input name="label" required placeholder="Beta" /></Field>
            <Field label="Value"><Input name="value" required placeholder="BETA" /></Field>
            <Field label="Scope">
              <select name="appId" className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm">
                <option value="">Global</option>
                {apps.map((app) => <option key={app.id} value={app.id}>{app.name}</option>)}
              </select>
            </Field>
            <div className="flex items-end"><Button type="submit" className="w-full">Add option</Button></div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Type</TableHead>
                <TableHead>Label</TableHead>
                <TableHead>Value</TableHead>
                <TableHead>Scope</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {options.map((option) => (
                <TableRow key={option.id}>
                  <TableCell>{option.type}</TableCell>
                  <TableCell>{option.label}</TableCell>
                  <TableCell><code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">{option.value}</code></TableCell>
                  <TableCell>{option.app ? option.app.name : "Global"}</TableCell>
                  <TableCell><Badge variant={option.active ? "success" : "muted"}>{option.active ? "Active" : "Disabled"}</Badge></TableCell>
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
