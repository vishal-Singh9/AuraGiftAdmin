import { NextResponse } from "next/server";
import {
  assertAdminEnv,
  createAdminToken,
  ADMIN_SESSION_COOKIE,
} from "@/lib/admin/auth";

export async function POST(req: Request) {
  const env = assertAdminEnv();
  if (!env.ok) {
    return NextResponse.json({ error: env.message }, { status: 500 });
  }

  try {
    const body = await req.json();
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");

    const expectedEmail = process.env.ADMIN_EMAIL!.trim().toLowerCase();
    if (email !== expectedEmail || password !== process.env.ADMIN_PASSWORD) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }

    const token = createAdminToken();
    const res = NextResponse.json({ ok: true });
    res.cookies.set(ADMIN_SESSION_COOKIE, token, {
      httpOnly: true,
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    });
    return res;
  } catch (e) {
    console.error("Admin login:", e);
    return NextResponse.json({ error: "Login failed" }, { status: 500 });
  }
}
