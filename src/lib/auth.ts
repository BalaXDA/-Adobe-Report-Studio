import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { prisma } from "./prisma";
import { verifyPassword } from "./password";

const SESSION_COOKIE = "ars_session";
const SESSION_MAX_AGE = 60 * 60 * 8;

function authSecret() {
  return process.env.AUTH_SECRET || "local-adobe-report-studio-secret";
}

function sign(value: string) {
  return createHmac("sha256", authSecret()).update(value).digest("hex");
}

function createSessionToken(userId: string) {
  const payload = `${userId}.${Date.now()}`;
  return `${payload}.${sign(payload)}`;
}

function verifySessionToken(token?: string) {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;

  const payload = `${parts[0]}.${parts[1]}`;
  const expected = Buffer.from(sign(payload));
  const actual = Buffer.from(parts[2]);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return null;

  return parts[0];
}

export async function login(email: string, password: string) {
  const normalizedEmail = email.trim().toLowerCase();
  const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });
  if (!user || !user.active || !verifyPassword(password, user.passwordHash)) return null;

  cookies().set(SESSION_COOKIE, createSessionToken(user.id), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });

  await prisma.auditLog.create({
    data: {
      userId: user.id,
      action: "LOGIN",
      entityType: "User",
      entityId: user.id,
    },
  });

  return user;
}

export function logout() {
  cookies().delete(SESSION_COOKIE);
}

export async function getCurrentUser() {
  const token = cookies().get(SESSION_COOKIE)?.value;
  const userId = verifySessionToken(token);
  if (!userId) return null;

  return prisma.user.findFirst({
    where: { id: userId, active: true },
    include: { appAccess: { include: { app: true } } },
  });
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "ADMIN") redirect("/apps");
  return user;
}

export async function userCanAccessApp(userId: string, role: string, appId: string) {
  if (role === "ADMIN") return true;
  const access = await prisma.userAppAccess.findUnique({
    where: { userId_appId: { userId, appId } },
  });
  return Boolean(access);
}

export async function requireAppAccess(appId: string) {
  const user = await requireUser();
  const canAccess = await userCanAccessApp(user.id, user.role, appId);
  if (!canAccess) redirect("/apps");
  return user;
}
