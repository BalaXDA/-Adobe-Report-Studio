import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const reports = await prisma.report.findMany({
    where:
      user.role === "ADMIN"
        ? undefined
        : { app: { userAccess: { some: { userId: user.id } } } },
    orderBy: { reportDate: "desc" },
    include: { app: true, _count: { select: { bugs: true, testResults: true } } },
  });
  return NextResponse.json(reports);
}
