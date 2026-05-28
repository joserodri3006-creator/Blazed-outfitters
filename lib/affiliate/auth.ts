import { pbkdf2Sync, randomBytes, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { query } from "@/lib/db";
import { SESSION_COOKIE, hashValue, randomToken } from "@/lib/affiliate/utils";
import type { SessionUser } from "@/lib/affiliate/types";

const SESSION_DAYS = 30;

function hashPassword(password: string, salt = randomBytes(16).toString("hex")) {
  const hash = pbkdf2Sync(password, salt, 120000, 64, "sha512").toString("hex");
  return `pbkdf2$120000$${salt}$${hash}`;
}

function verifyPassword(password: string, encoded: string) {
  const [scheme, iterations, salt, expected] = encoded.split("$");
  if (scheme !== "pbkdf2" || !iterations || !salt || !expected) return false;
  const actual = pbkdf2Sync(password, salt, Number(iterations), 64, "sha512");
  const expectedBuffer = Buffer.from(expected, "hex");
  return actual.length === expectedBuffer.length && timingSafeEqual(actual, expectedBuffer);
}

export async function createCustomerAccount(input: {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role?: "customer" | "affiliate" | "admin";
}) {
  const passwordHash = hashPassword(input.password);
  const res = await query<{ id: string }>(
    `insert into customer_accounts (email, password_hash, first_name, last_name, role)
     values ($1, $2, $3, $4, $5)
     on conflict (email) do update
       set first_name = excluded.first_name,
           last_name = excluded.last_name,
           role = case when customer_accounts.role = 'admin' then 'admin' else excluded.role end,
           updated_at = now()
     returning id`,
    [input.email.toLowerCase(), passwordHash, input.firstName, input.lastName, input.role ?? "customer"],
  );
  return res.rows[0];
}

export async function authenticate(email: string, password: string) {
  const res = await query<SessionUser & { password_hash: string }>(
    `select id, email, role, first_name, last_name, password_hash
     from customer_accounts where email = $1`,
    [email.toLowerCase()],
  );
  const user = res.rows[0];
  if (!user || !verifyPassword(password, user.password_hash)) return null;
  return user;
}

export async function createSession(userId: string) {
  const token = randomToken();
  const tokenHash = hashValue(token);
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await query(
    `insert into customer_sessions (user_id, token_hash, expires_at)
     values ($1, $2, $3)`,
    [userId, tokenHash, expiresAt.toISOString()],
  );
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
}

export async function destroySession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (token) {
    await query(`delete from customer_sessions where token_hash = $1`, [hashValue(token)]);
  }
  cookieStore.delete(SESSION_COOKIE);
}

export async function getCurrentUser() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const res = await query<SessionUser>(
    `select u.id, u.email, u.role, u.first_name, u.last_name
     from customer_sessions s
     join customer_accounts u on u.id = s.user_id
     where s.token_hash = $1 and s.expires_at > now()
     limit 1`,
    [hashValue(token)],
  );
  return res.rows[0] ?? null;
}

export async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") throw new Error("Admin access required");
  return user;
}
