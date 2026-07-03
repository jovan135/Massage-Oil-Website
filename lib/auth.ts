import { cookies } from "next/headers";

const SESSION_COOKIE = "admin_session";

export async function isAdminAuthenticated() {
  const store = await cookies();
  return store.get(SESSION_COOKIE)?.value === buildSessionToken();
}

export function buildSessionToken() {
  const username = process.env.ADMIN_USERNAME ?? "admin";
  const password = process.env.ADMIN_PASSWORD ?? "change-me";
  return Buffer.from(`${username}:${password}`).toString("base64");
}

export async function setAdminSession() {
  const store = await cookies();
  store.set(SESSION_COOKIE, buildSessionToken(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/"
  });
}

export async function clearAdminSession() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}
