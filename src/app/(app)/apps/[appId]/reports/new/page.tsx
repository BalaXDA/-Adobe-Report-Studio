import { getAdobeAppOr404 } from "@/lib/apps";
import { requireAppAccess } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { buildDailyTrend } from "@/lib/report-helpers";
import { PageHeader } from "@/components/page-header";
import { ReportForm } from "@/components/report/report-form";

export const dynamic = "force-dynamic";

export default async function NewAppReportPage({ params }: { params: { appId: string } }) {
  const user = await requireAppAccess(params.appId);
  const app = await getAdobeAppOr404(params.appId);
  const reports = await prisma.report.findMany({
    where: { appId: app.id },
    orderBy: { reportDate: "asc" },
    include: { bugs: true, devices: true, testResults: true },
  });
  const trend = buildDailyTrend(reports, 15);
  const today = new Date().toISOString().slice(0, 10);
  const basePath = `/apps/${app.id}/reports`;

  return (
    <div className="mx-auto max-w-7xl p-6 lg:p-8">
      <PageHeader
        title={`New ${app.name} report`}
        description="Capture QA results, bugs, devices, and detailed platform outcomes for this app."
      />
      <ReportForm
        appId={app.id}
        basePath={basePath}
        trend={trend}
        initial={{
          preparedBy: user.name,
          productName: `Adobe ${app.name}`,
          title: `Daily QA Report - Adobe ${app.name} - ${today}`,
        }}
      />
    </div>
  );
}
