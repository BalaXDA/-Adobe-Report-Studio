import { NextResponse } from "next/server";

import { login } from "@/lib/auth";

export async function POST(req: Request) {
  const formData = await req.formData();
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");

  const user = await login(email, password);
  if (!user) return NextResponse.redirect(new URL("/login?error=1", req.url), 303);

  return NextResponse.redirect(new URL("/apps", req.url), 303);
}
