import { notFound } from "next/navigation";

import { getAdobeAppOr404 } from "@/lib/apps";
import { requireAppAccess } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { buildDailyTrend } from "@/lib/report-helpers";
import { PageHeader } from "@/components/page-header";
import { ReportForm } from "@/components/report/report-form";
import type { BugPriority, Platform, ReportStatus, TestOutcome } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function EditAppReportPage({ params }: { params: { appId: string; id: string } }) {
  await requireAppAccess(params.appId);
  const app = await getAdobeAppOr404(params.appId);
  const report = await prisma.report.findFirst({
    where: { id: params.id, appId: app.id },
    include: { bugs: true, devices: true, testResults: true },
  });
  if (!report) notFound();

  const allReports = await prisma.report.findMany({
    where: { appId: app.id },
    orderBy: { reportDate: "asc" },
    include: { bugs: true, devices: true, testResults: true },
  });
  const trend = buildDailyTrend(allReports, 15);
  const basePath = `/apps/${app.id}/reports`;

  return (
    <div className="mx-auto max-w-7xl p-6 lg:p-8">
      <PageHeader title={`Edit ${app.name} report`} description={`Editing: ${report.title}`} />
      <ReportForm
        appId={app.id}
        basePath={basePath}
        reportId={report.id}
        trend={trend}
        initial={{
          title: report.title,
          productName: report.productName,
          buildVersion: report.buildVersion,
          reportDate: report.reportDate,
          preparedBy: report.preparedBy,
          summary: report.summary,
          status: report.status as ReportStatus,
          bugs: report.bugs.map((b) => ({
            id: b.id,
            jiraId: b.jiraId,
            title: b.title,
            status: b.status,
            priority: b.priority as BugPriority,
            epvFlag: b.epvFlag,
            platform: (b.platform as Platform | null) ?? null,
            isNewToday: b.isNewToday,
            owner: b.owner ?? "",
          })),
          devices: report.devices.map((d) => ({
            id: d.id,
            platform: d.platform as Platform,
            osVersion: d.osVersion,
            processor: d.processor,
            ram: d.ram,
            notes: d.notes ?? "",
          })),
          testResults: report.testResults.map((t) => ({
            id: t.id,
            testcaseId: t.testcaseId,
            testcaseTitle: t.testcaseTitle,
            testsuiteLabel: t.testsuiteLabel,
            macIntelResult: t.macIntelResult as TestOutcome,
            macArmResult: t.macArmResult as TestOutcome,
            windowsResult: t.windowsResult as TestOutcome,
          })),
        }}
      />
    </div>
  );
}
