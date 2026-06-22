import { NextResponse } from "next/server";

import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const user = await requireAdmin();
  const formData = await req.formData();
  const type = String(formData.get("type") ?? "").trim();
  const label = String(formData.get("label") ?? "").trim();
  const value = String(formData.get("value") ?? "").trim();
  const appIdValue = String(formData.get("appId") ?? "");
  const appId = appIdValue || null;

  if (type && label && value) {
    const option = await prisma.reportOption.create({
      data: { type, label, value, appId },
    });
    await prisma.auditLog.create({
      data: { userId: user.id, action: "OPTION_CREATED", entityType: "ReportOption", entityId: option.id },
    });
  }

  return NextResponse.redirect(new URL("/admin/options", req.url), 303);
}
