import { notFound } from "next/navigation";

import { prisma } from "./prisma";

export async function getVisibleApps(user: {
  id: string;
  role: string;
  appAccess?: Array<{ app: { id: string; active: boolean } }>;
}) {
  if (user.role === "ADMIN") {
    return prisma.adobeApp.findMany({
      where: { active: true },
      orderBy: { name: "asc" },
      include: { _count: { select: { reports: true, userAccess: true } } },
    });
  }

  return prisma.adobeApp.findMany({
    where: {
      active: true,
      userAccess: { some: { userId: user.id } },
    },
    orderBy: { name: "asc" },
    include: { _count: { select: { reports: true, userAccess: true } } },
  });
}

export async function getAdobeAppOr404(appId: string) {
  const app = await prisma.adobeApp.findFirst({
    where: { id: appId, active: true },
  });
  if (!app) notFound();
  return app;
}
