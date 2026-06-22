import { NextResponse } from "next/server";

import { requireAppAccess } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { reportSchema } from "@/lib/validators";

export async function POST(req: Request, { params }: { params: { appId: string } }) {
  const user = await requireAppAccess(params.appId);
  const body = await req.json();
  const parsed = reportSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const data = parsed.data;
  const report = await prisma.report.create({
    data: {
      appId: params.appId,
      title: data.title,
      productName: data.productName,
      buildVersion: data.buildVersion,
      reportDate: data.reportDate,
      preparedBy: data.preparedBy,
      summary: data.summary,
      status: data.status,
      createdById: user.id,
      bugs: {
        create: data.bugs.map((b) => ({
          jiraId: b.jiraId,
          title: b.title,
          status: b.status,
          priority: b.priority,
          epvFlag: b.epvFlag,
          platform: b.platform ?? null,
          isNewToday: b.isNewToday,
          owner: b.owner || null,
        })),
      },
      devices: {
        create: data.devices.map((d) => ({
          platform: d.platform,
          osVersion: d.osVersion,
          processor: d.processor,
          ram: d.ram,
          notes: d.notes || null,
        })),
      },
      testResults: {
        create: data.testResults.map((t) => ({
          testcaseId: t.testcaseId,
          testcaseTitle: t.testcaseTitle,
          testsuiteLabel: t.testsuiteLabel,
          macIntelResult: t.macIntelResult,
          macArmResult: t.macArmResult,
          windowsResult: t.windowsResult,
        })),
      },
    },
  });

  await prisma.auditLog.create({
    data: {
      userId: user.id,
      action: "REPORT_CREATED",
      entityType: "Report",
      entityId: report.id,
      metadata: JSON.stringify({ appId: params.appId }),
    },
  });

  return NextResponse.json(report, { status: 201 });
}
