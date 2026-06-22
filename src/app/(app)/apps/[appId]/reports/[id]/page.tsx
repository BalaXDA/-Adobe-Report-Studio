import Link from "next/link";
import { notFound } from "next/navigation";
import { Edit, FileDown } from "lucide-react";

import { getAdobeAppOr404 } from "@/lib/apps";
import { requireAppAccess } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/page-header";
import { ReportPreview } from "@/components/report/report-preview";
import { PrintButton } from "@/app/(app)/reports/[id]/print-button";

export const dynamic = "force-dynamic";

export default async function AppReportPreviewPage({ params }: { params: { appId: string; id: string } }) {
  await requireAppAccess(params.appId);
  const app = await getAdobeAppOr404(params.appId);
  const report = await prisma.report.findFirst({
    where: { id: params.id, appId: app.id },
    include: { bugs: true, devices: true, testResults: true },
  });
  if (!report) notFound();

  const basePath = `/apps/${app.id}/reports`;

  return (
    <div className="mx-auto max-w-6xl p-6 lg:p-8">
      <PageHeader
        title={`${app.name} report preview`}
        description="Read-only view, ready for sharing or PDF export."
        actions={
          <>
            <PrintButton />
            <Button asChild variant="outline">
              <a href={`/api/reports/${report.id}/pdf`} target="_blank" rel="noreferrer">
                <FileDown className="mr-2 h-4 w-4" />
                Export PDF
              </a>
            </Button>
            <Button asChild>
              <Link href={`${basePath}/${report.id}/edit`}>
                <Edit className="mr-2 h-4 w-4" />
                Edit
              </Link>
            </Button>
          </>
        }
      />
      <ReportPreview report={report} />
    </div>
  );
}
