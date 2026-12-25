import "server-only";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import type { AdminUser, Role } from "@prisma/client";
import { db } from "./db";
import { SESSION_COOKIE, SESSION_HOURS, signSession, verifySessionToken } from "./session-token";

export type CurrentUser = Pick<AdminUser, "id" | "email" | "name" | "role"> & { sessionId: string };

export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const claims = await verifySessionToken(token);
  if (!claims) return null;
  const session = await db.session.findUnique({ where: { id: claims.sid }, include: { user: true } });
  if (!session || session.expiresAt < new Date() || !session.user.active || session.userId !== claims.uid) return null;
  const { id, email, name, role } = session.user;
  return { id, email, name, role, sessionId: session.id };
});

/** For admin server components. */
export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");
  return user;
}

export async function createSession(userId: string): Promise<void> {
  await db.session.deleteMany({ where: { expiresAt: { lt: new Date() } } });
  const session = await db.session.create({
    data: { userId, expiresAt: new Date(Date.now() + SESSION_HOURS * 3600_000) },
  });
  const proto = (await headers()).get("x-forwarded-proto");
  (await cookies()).set(SESSION_COOKIE, await signSession(session.id, userId), {
    httpOnly: true,
    sameSite: "lax",
    // Secure whenever the request arrived over HTTPS; plain-HTTP localhost still works.
    secure: proto?.split(",")[0] === "https" || (process.env.NEXT_PUBLIC_SITE_URL ?? "").startsWith("https://"),
    path: "/",
    maxAge: SESSION_HOURS * 3600,
  });
}

export async function destroySession(): Promise<void> {
  const user = await getCurrentUser();
  if (user) await db.session.deleteMany({ where: { id: user.sessionId } });
  (await cookies()).delete(SESSION_COOKIE);
}

export const canEdit = (role: Role) => role === "ADMIN" || role === "EDITOR";
