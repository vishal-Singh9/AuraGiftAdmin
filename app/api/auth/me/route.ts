import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  assertAdminEnv,
  ADMIN_SESSION_COOKIE,
  verifyAdminToken,
} from "@/lib/admin/auth";

export async function GET() {
  const env = assertAdminEnv();
  if (!env.ok) {
    return NextResponse.json(
      { authenticated: false, configured: false, message: env.message },
      { status: 503 },
    );
  }

  const jar = await cookies();
  const token = jar.get(ADMIN_SESSION_COOKIE)?.value;
  if (!verifyAdminToken(token)) {
    return NextResponse.json({ authenticated: false, configured: true }, { status: 401 });
  }

  return NextResponse.json({
    authenticated: true,
    configured: true,
    email: process.env.ADMIN_EMAIL,
  });
}
