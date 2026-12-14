import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { DatabaseConfigError } from "./db";
import type { AuthUser } from "./types";

/**
 * Stateless signed session cookies (HMAC-SHA256, HTTP-only, SameSite=Lax).
 * Passwords themselves are hashed with bcryptjs inside the auth routes.
 */
export const SESSION_COOKIE = "hepatoscan_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;

interface SessionPayload extends AuthUser {
  exp: number;
}

function secret(): string {
  const configured = process.env.SESSION_SECRET?.trim();
  if (configured && !configured.startsWith("replace-with")) return configured;
  if (process.env.NODE_ENV === "production") {
    throw new Error("SESSION_SECRET must be set in production.");
  }
  return "hepatoscan-local-development-session-secret";
}

function sign(value: string): string {
  return crypto.createHmac("sha256", secret()).update(value).digest("base64url");
}

export function createSessionToken(user: AuthUser): string {
  const payload: SessionPayload = {
    ...user,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${encoded}.${sign(encoded)}`;
}

export function verifySessionToken(token?: string): AuthUser | null {
  if (!token) return null;
  const [encoded, signature] = token.split(".");
  if (!encoded || !signature) return null;
  const expected = Buffer.from(sign(encoded));
  const provided = Buffer.from(signature);
  if (expected.length !== provided.length) return null;
  if (!crypto.timingSafeEqual(expected, provided)) return null;
  try {
    const data = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as SessionPayload;
    if (!data.id || !data.email || data.exp < Date.now() / 1000) return null;
    return { id: data.id, name: data.name, email: data.email };
  } catch {
    return null;
  }
}

export async function getSessionUser(): Promise<AuthUser | null> {
  const store = await cookies();
  return verifySessionToken(store.get(SESSION_COOKIE)?.value);
}

export function setSessionCookie(res: NextResponse, user: AuthUser): void {
  res.cookies.set(SESSION_COOKIE, createSessionToken(user), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export function clearSessionCookie(res: NextResponse): void {
  res.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export function jsonError(message: string, status: number): NextResponse {
  return NextResponse.json({ error: message }, { status });
}

/** Maps infrastructure failures to clear, user-safe API responses. */
export function handleRouteError(err: unknown): NextResponse {
  if (err instanceof DatabaseConfigError) return jsonError(err.message, 503);
  const name = (err as { name?: string })?.name ?? "";
  if (
    name === "MongooseServerSelectionError" ||
    name === "MongoServerSelectionError" ||
    name === "MongoNetworkError"
  ) {
    return jsonError(
      "The database is unreachable. Check MONGODB_URI and that MongoDB is running.",
      503
    );
  }
  console.error("[HepatoScan API]", err);
  return jsonError("Unexpected server error.", 500);
}
