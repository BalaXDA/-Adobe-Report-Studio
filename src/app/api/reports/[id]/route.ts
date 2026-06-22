import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { reportSchema } from "@/lib/validators";
import { getCurrentUser, userCanAccessApp } from "@/lib/auth";

async function findAccessibleReport(id: string) {
  const user = await getCurrentUser();
  if (!user) return { user: null, report: null, unauthorized: true };

  const report = await prisma.report.findUnique({
    where: { id },
    include: { bugs: true, devices: true, testResults: true },
  });
  if (!report) return { user, report: null, unauthorized: false };

  const canAccess = await userCanAccessApp(user.id, user.role, report.appId);
  return { user, report: canAccess ? report : null, unauthorized: !canAccess };
}

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const { report, unauthorized } = await findAccessibleReport(params.id);
  if (unauthorized) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!report) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(report);
}

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const { user, report, unauthorized } = await findAccessibleReport(params.id);
  if (unauthorized || !user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!report) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = await req.json();
  const parsed = reportSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 },
    );
  }
  const data = parsed.data;

  const updated = await prisma.$transaction(async (tx) => {
    await tx.bug.deleteMany({ where: { reportId: params.id } });
    await tx.deviceConfiguration.deleteMany({ where: { reportId: params.id } });
    await tx.testResult.deleteMany({ where: { reportId: params.id } });

    return tx.report.update({
      where: { id: params.id },
      data: {
        title: data.title,
        productName: data.productName,
        buildVersion: data.buildVersion,
        reportDate: data.reportDate,
        preparedBy: data.preparedBy,
        summary: data.summary,
        status: data.status,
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
  });

  await prisma.auditLog.create({
    data: {
      userId: user.id,
      action: "REPORT_UPDATED",
      entityType: "Report",
      entityId: params.id,
      metadata: JSON.stringify({ appId: report.appId }),
    },
  });

  return NextResponse.json(updated);
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const { user, report, unauthorized } = await findAccessibleReport(params.id);
  if (unauthorized || !user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!report) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await prisma.report.delete({ where: { id: params.id } });
  await prisma.auditLog.create({
    data: {
      userId: user.id,
      action: "REPORT_DELETED",
      entityType: "Report",
      entityId: params.id,
      metadata: JSON.stringify({ appId: report.appId }),
    },
  });
  return NextResponse.json({ ok: true });
}
