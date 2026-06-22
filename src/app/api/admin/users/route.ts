import { NextResponse } from "next/server";

import { requireAdmin } from "@/lib/auth";
import { hashPassword } from "@/lib/password";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const admin = await requireAdmin();
  const formData = await req.formData();
  const action = String(formData.get("action") ?? "create");
  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const role = String(formData.get("role") ?? "QA_USER");
  const active = formData.get("active") === "on";
  const appIds = formData.getAll("appIds").map(String);

  if (action === "create" && name && email && password) {
    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash: hashPassword(password),
        role,
        active: true,
        appAccess: { create: appIds.map((appId) => ({ appId })) },
      },
    });
    await prisma.auditLog.create({
      data: { userId: admin.id, action: "USER_CREATED", entityType: "User", entityId: user.id },
    });
  }

  if (action === "update" && id) {
    await prisma.user.update({
      where: { id },
      data: {
        name,
        email,
        role,
        active,
        ...(password ? { passwordHash: hashPassword(password) } : {}),
      },
    });
    await prisma.userAppAccess.deleteMany({ where: { userId: id } });
    await prisma.userAppAccess.createMany({
      data: appIds.map((appId) => ({ userId: id, appId })),
    });
    await prisma.auditLog.create({
      data: { userId: admin.id, action: "USER_UPDATED", entityType: "User", entityId: id },
    });
  }

  return NextResponse.redirect(new URL("/admin/users", req.url), 303);
}
