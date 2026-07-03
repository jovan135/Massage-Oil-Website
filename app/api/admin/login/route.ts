import { NextResponse } from "next/server";
import { buildSessionToken, setAdminSession } from "@/lib/auth";

export async function POST(request: Request) {
  const payload = (await request.json()) as { username?: string; password?: string };
  const username = process.env.ADMIN_USERNAME ?? "admin";
  const password = process.env.ADMIN_PASSWORD ?? "change-me";

  if (payload.username !== username || payload.password !== password) {
    return NextResponse.json({ error: "Invalid credentials." }, { status: 401 });
  }

  await setAdminSession();

  return NextResponse.json({ ok: true, token: buildSessionToken() });
}
