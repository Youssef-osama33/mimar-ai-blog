import { cookies } from "next/headers";
import { getDb, newId } from "./db";
import { generateSessionToken, hashToken } from "./security";

export const SESSION_COOKIE_NAME = "mimar_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 14; // 14 days

export type UserRole = "ADMIN" | "AUTHOR" | "READER";
export type SubscriptionTier = "FREE" | "STANDARD" | "PLUS";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  whatsapp: string | null;
  countryCode: string;
  tier: SubscriptionTier;
  subscriptionStatus: string;
}

export async function createSession(userId: string): Promise<{
  token: string;
  expiresAt: Date;
}> {
  const db = getDb();
  const token = generateSessionToken();
  const tokenHash = hashToken(token);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

  db.prepare(
    `INSERT INTO sessions (id, tokenHash, userId, expiresAt, createdAt)
     VALUES (?, ?, ?, ?, ?)`
  ).run(newId(), tokenHash, userId, expiresAt.toISOString(), new Date().toISOString());

  return { token, expiresAt };
}

function isHttpsCookie(): boolean {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "";
  if (siteUrl) return siteUrl.startsWith("https://");
  return process.env.NODE_ENV === "production";
}

export async function setSessionCookie(token: string, expiresAt: Date) {
  const jar = await cookies();
  jar.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttpsCookie(),
    path: "/",
    expires: expiresAt,
  });
}

export async function clearSessionCookie() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE_NAME)?.value;
  if (token) {
    try {
      const db = getDb();
      db.prepare("DELETE FROM sessions WHERE tokenHash = ?").run(hashToken(token));
    } catch {
      // Ignore cleanup failures
    }
  }
  jar.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttpsCookie(),
    path: "/",
    maxAge: 0,
  });
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  try {
    const jar = await cookies();
    const token = jar.get(SESSION_COOKIE_NAME)?.value;
    if (!token) return null;

    const db = getDb();
    const tokenHash = hashToken(token);
    const row = db
      .prepare(
        `SELECT s.id AS sessionId, s.expiresAt,
                u.id, u.email, u.name, u.role, u.whatsapp, u.countryCode,
                sub.tier AS subTier, sub.status AS subStatus
         FROM sessions s
         JOIN users u ON u.id = s.userId
         LEFT JOIN subscriptions sub ON sub.userId = u.id
         WHERE s.tokenHash = ?`
      )
      .get(tokenHash) as
      | {
          sessionId: string;
          expiresAt: string;
          id: string;
          email: string;
          name: string;
          role: string;
          whatsapp: string | null;
          countryCode: string;
          subTier: string | null;
          subStatus: string | null;
        }
      | undefined;

    if (!row) return null;
    if (new Date(row.expiresAt).getTime() < Date.now()) {
      db.prepare("DELETE FROM sessions WHERE id = ?").run(row.sessionId);
      return null;
    }

    const role: UserRole =
      row.role === "ADMIN" || row.role === "AUTHOR" ? row.role : "READER";
    const tier: SubscriptionTier =
      row.subTier === "PLUS" || row.subTier === "STANDARD" ? row.subTier : "FREE";

    return {
      id: row.id,
      email: row.email,
      name: row.name,
      role,
      whatsapp: row.whatsapp,
      countryCode: row.countryCode,
      tier,
      subscriptionStatus: row.subStatus ?? "ACTIVE",
    };
  } catch {
    return null;
  }
}

export function isStaff(user: AuthUser | null): boolean {
  return Boolean(user && (user.role === "ADMIN" || user.role === "AUTHOR"));
}

export function isAdmin(user: AuthUser | null): boolean {
  return Boolean(user && user.role === "ADMIN");
}
