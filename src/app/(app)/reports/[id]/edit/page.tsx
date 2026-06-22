import { redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";

export default async function EditReportRedirectPage({ params }: { params: { id: string } }) {
  const report = await prisma.report.findUnique({ where: { id: params.id }, select: { appId: true } });
  redirect(report ? `/apps/${report.appId}/reports/${params.id}/edit` : "/apps");
}
