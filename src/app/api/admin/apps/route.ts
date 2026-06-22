import { NextResponse } from "next/server";

import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const user = await requireAdmin();
  const formData = await req.formData();
  const action = String(formData.get("action") ?? "create");
  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const shortCode = String(formData.get("shortCode") ?? "").trim();
  const iconColor = String(formData.get("iconColor") ?? "#334155").trim();
  const description = String(formData.get("description") ?? "").trim();
  const logoUrl = String(formData.get("logoUrl") ?? "").trim();
  const active = formData.get("active") === "on";

  if (action === "update" && id) {
    await prisma.adobeApp.update({
      where: { id },
      data: { name, shortCode, iconColor, description, logoUrl: logoUrl || null, active },
    });
    await prisma.auditLog.create({
      data: { userId: user.id, action: "APP_UPDATED", entityType: "AdobeApp", entityId: id },
    });
  }

  if (action === "create" && name && shortCode) {
    const app = await prisma.adobeApp.create({
      data: { name, shortCode, iconColor, description, logoUrl: logoUrl || null, active: true },
    });
    await prisma.auditLog.create({
      data: { userId: user.id, action: "APP_CREATED", entityType: "AdobeApp", entityId: app.id },
    });
  }

  return NextResponse.redirect(new URL("/admin/apps", req.url), 303);
}
