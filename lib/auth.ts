import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const COOKIE = "blazed_session";
const secret = new TextEncoder().encode(process.env.JWT_SECRET!);

export interface SessionUser {
  id: number;
  email: string;
  name: string;
}

async function signSession(user: SessionUser): Promise<string> {
  return new SignJWT({ ...user })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("30d")
    .sign(secret);
}

async function verifySession(token: string): Promise<SessionUser> {
  const { payload } = await jwtVerify(token, secret);
  return payload as unknown as SessionUser;
}

export async function getSession(): Promise<SessionUser | null> {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (!token) return null;
  try {
    return await verifySession(token);
  } catch {
    return null;
  }
}

export async function setSessionCookie(user: SessionUser): Promise<void> {
  const token = await signSession(user);
  const store = await cookies();
  store.set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 30,
    path: "/",
  });
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.set(COOKIE, "", { maxAge: 0, path: "/" });
}
