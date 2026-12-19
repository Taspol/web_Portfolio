import "server-only";
import { createHash, createHmac, timingSafeEqual } from "crypto";
import { cookies, headers } from "next/headers";

const COOKIE_NAME = "wp_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 8; // 8 hours

/**
 * The admin area is only enabled when all three variables are set.
 * Without them every admin route behaves as if it doesn't exist.
 */
export function adminConfig() {
  const path = process.env.ADMIN_PATH?.replace(/^\/+|\/+$/g, "") ?? "";
  const password = process.env.ADMIN_PASSWORD ?? "";
  const secret = process.env.ADMIN_SESSION_SECRET ?? "";
  const enabled = /^[A-Za-z0-9_-]{12,}$/.test(path) && password.length >= 12 && secret.length >= 32;
  return { enabled, path, password, secret };
}

function sha256(s: string) {
  return createHash("sha256").update(s).digest();
}

function sign(payload: string, secret: string) {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

export function checkPassword(candidate: string): boolean {
  const { enabled, password } = adminConfig();
  if (!enabled) return false;
  // Hash both sides so the comparison is constant-time regardless of length.
  return timingSafeEqual(sha256(candidate), sha256(password));
}

export async function createSession() {
  const { secret } = adminConfig();
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const payload = `v1.${exp}`;
  (await cookies()).set(COOKIE_NAME, `${payload}.${sign(payload, secret)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function destroySession() {
  (await cookies()).delete(COOKIE_NAME);
}

export async function isAdmin(): Promise<boolean> {
  const { enabled, secret } = adminConfig();
  if (!enabled) return false;
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 3 || parts[0] !== "v1") return false;
  const payload = `${parts[0]}.${parts[1]}`;
  const expected = Buffer.from(sign(payload, secret));
  const given = Buffer.from(parts[2]);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return false;
  return Number(parts[1]) > Date.now() / 1000;
}

/** Call at the top of every admin server action. */
export async function requireAdmin() {
  if (!(await isAdmin())) throw new Error("Not authorized. Please log in again.");
}

// ---------- login rate limiting (in-memory, per process) ----------

const WINDOW_MS = 15 * 60 * 1000;
const MAX_PER_IP = 5;
const MAX_GLOBAL = 30; // caps distributed guessing too
const attempts = new Map<string, { count: number; reset: number }>();

async function clientIp() {
  const h = await headers();
  // Only trustworthy when your reverse proxy overwrites these headers.
  return h.get("x-real-ip") || h.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
}

function bump(key: string, max: number): boolean {
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry || entry.reset < now) {
    attempts.set(key, { count: 1, reset: now + WINDOW_MS });
    return true;
  }
  entry.count += 1;
  return entry.count <= max;
}

/** Returns false when this login attempt should be refused. */
export async function allowLoginAttempt(): Promise<boolean> {
  const ip = await clientIp();
  const okIp = bump(`ip:${ip}`, MAX_PER_IP);
  const okGlobal = bump("global", MAX_GLOBAL);
  return okIp && okGlobal;
}

export async function clearLoginAttempts() {
  attempts.delete(`ip:${await clientIp()}`);
}
