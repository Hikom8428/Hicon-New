import "server-only";
import { NextResponse } from "next/server";
import { Prisma, type Role } from "@prisma/client";
import { ZodError } from "zod";
import { getCurrentUser, type CurrentUser } from "./auth";

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export function fail(status: number, message: string, fields?: Record<string, string>) {
  return NextResponse.json({ error: message, fields }, { status });
}

/** Rejects cross-site state-changing requests (defence in depth on top of SameSite=Lax). */
export function assertSameOrigin(req: Request): void {
  if (req.method === "GET" || req.method === "HEAD") return;
  const origin = req.headers.get("origin");
  if (!origin) return; // non-browser clients
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (new URL(origin).host !== host) throw new HttpError(403, "Cross-origin request rejected.");
}

export function errorResponse(error: unknown) {
  if (error instanceof HttpError) return fail(error.status, error.message);
  if (error instanceof ZodError) {
    const fields: Record<string, string> = {};
    for (const issue of error.issues) fields[issue.path.join(".")] ??= issue.message;
    const first = error.issues[0];
    return fail(422, first ? `${first.path.join(".")}: ${first.message}` : "Invalid input.", fields);
  }
  if (error instanceof SyntaxError) return fail(400, "Malformed request body.");
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") return fail(409, "That value is already in use (slug and email must be unique).");
    if (error.code === "P2025") return fail(404, "Record not found.");
    if (error.code === "P2003") return fail(409, "This record is still referenced by other records.");
  }
  console.error(error);
  return fail(500, "Something went wrong. Please try again.");
}

/** Wraps an admin route handler with authentication, role and origin checks. */
export function adminRoute<C>(
  roles: Role[],
  handler: (req: Request, ctx: C, user: CurrentUser) => Promise<Response>,
) {
  return async (req: Request, ctx: C): Promise<Response> => {
    try {
      assertSameOrigin(req);
      const user = await getCurrentUser();
      if (!user) throw new HttpError(401, "Please sign in again.");
      if (!roles.includes(user.role)) throw new HttpError(403, "Your role does not allow this action.");
      return await handler(req, ctx, user);
    } catch (error) {
      return errorResponse(error);
    }
  };
}

export const ALL_ROLES: Role[] = ["ADMIN", "EDITOR", "VIEWER"];
export const EDIT_ROLES: Role[] = ["ADMIN", "EDITOR"];
export const ADMIN_ONLY: Role[] = ["ADMIN"];
