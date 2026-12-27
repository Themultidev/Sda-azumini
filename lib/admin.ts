import { createHash, randomBytes, scrypt as scryptCallback, timingSafeEqual } from "crypto";
import { ObjectId } from "mongodb";
import { cookies } from "next/headers";
import { getDatabase } from "@/lib/mongodb";

const SESSION_HOURS = 8;
const SCRYPT_N = 2 ** 17;
const SCRYPT_R = 8;
const SCRYPT_P = 1;
let indexesReady: Promise<void> | undefined;
type AdminRole = "admin" | "editor";
type SessionUser = { id: string; email: string; name: string; role: AdminRole };

const cookieName = () => process.env.NODE_ENV === "production" ? "__Host-azumini_admin" : "azumini_admin_dev";
const digest = (value: string) => createHash("sha256").update(value).digest("hex");
const normalizeEmail = (value: string) => value.trim().toLowerCase();
const deriveKey = (password: string, salt: Buffer, length: number, options: { N: number; r: number; p: number; maxmem: number }) => new Promise<Buffer>((resolve, reject) => {
  scryptCallback(password, salt, length, options, (error, key) => error ? reject(error) : resolve(key));
});

async function ensureIndexes() {
  if (!indexesReady) indexesReady = (async () => {
    const db = await getDatabase();
    await Promise.all([
      db.collection("admin_users").createIndex({ email: 1 }, { unique: true }),
      db.collection("admin_sessions").createIndex({ sessionId: 1 }, { unique: true }),
      db.collection("admin_sessions").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
      db.collection("admin_login_attempts").createIndex({ key: 1 }, { unique: true }),
      db.collection("admin_login_attempts").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    ]);
  })();
  return indexesReady;
}

export async function hashPassword(password: string) {
  if (password.length < 12 || password.length > 128) throw new Error("Admin passwords must be between 12 and 128 characters.");
  const salt = randomBytes(16);
  const key = await deriveKey(password, salt, 64, { N: SCRYPT_N, r: SCRYPT_R, p: SCRYPT_P, maxmem: 256 * 1024 * 1024 });
  return `scrypt$${SCRYPT_N}$${SCRYPT_R}$${SCRYPT_P}$${salt.toString("base64url")}$${key.toString("base64url")}`;
}

async function verifyPassword(password: string, stored: string) {
  try {
    const [algorithm, n, r, p, saltValue, keyValue] = stored.split("$");
    if (algorithm !== "scrypt") return false;
    const expected = Buffer.from(keyValue, "base64url");
    const actual = await deriveKey(password, Buffer.from(saltValue, "base64url"), expected.length, { N: Number(n), r: Number(r), p: Number(p), maxmem: 256 * 1024 * 1024 });
    return expected.length === actual.length && timingSafeEqual(expected, actual);
  } catch { return false; }
}

async function bootstrapFirstAdmin() {
  await ensureIndexes();
  const email = normalizeEmail(process.env.ADMIN_BOOTSTRAP_EMAIL || "");
  const password = process.env.ADMIN_BOOTSTRAP_PASSWORD || "";
  if (!email || !password) return;
  const db = await getDatabase();
  if (await db.collection("admin_users").countDocuments({}, { limit: 1 })) return;
  const passwordHash = await hashPassword(password);
  await db.collection("admin_users").updateOne({ email }, { $setOnInsert: { email, name: "Church Administrator", role: "admin", passwordHash, active: true, createdAt: new Date(), passwordChangedAt: new Date() } }, { upsert: true });
}

const requestKey = (email: string, ip: string) => digest(`${normalizeEmail(email)}|${ip}`);
export function requestIp(request: Request) { return request.headers.get("cf-connecting-ip") || request.headers.get("x-real-ip") || request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown"; }
export function isSameOrigin(request: Request) { const origin = request.headers.get("origin"); if (!origin) return true; try { return new URL(origin).host === new URL(request.url).host; } catch { return false; } }

export async function loginAdmin(emailInput: string, password: string, ip: string) {
  await bootstrapFirstAdmin();
  const email = normalizeEmail(emailInput);
  const db = await getDatabase();
  const key = requestKey(email, ip);
  const attempt = await db.collection("admin_login_attempts").findOne({ key });
  if (attempt?.lockedUntil && attempt.lockedUntil > new Date()) return { ok: false as const, retryAfter: Math.ceil((attempt.lockedUntil.getTime() - Date.now()) / 1000) };
  const user = await db.collection("admin_users").findOne({ email, active: true });
  const valid = Boolean(user) && await verifyPassword(password, String(user?.passwordHash || ""));
  if (!valid) {
    const failures = Number(attempt?.failures || 0) + 1;
    const lockedUntil = failures >= 5 ? new Date(Date.now() + 15 * 60 * 1000) : null;
    await db.collection("admin_login_attempts").updateOne({ key }, { $set: { failures, lockedUntil, updatedAt: new Date(), expiresAt: new Date(Date.now() + 86400000) } }, { upsert: true });
    return { ok: false as const, retryAfter: lockedUntil ? 900 : 0 };
  }
  await db.collection("admin_login_attempts").deleteOne({ key });
  const sessionId = randomBytes(16).toString("base64url");
  const verifier = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_HOURS * 3600000);
  await db.collection("admin_sessions").insertOne({ sessionId, verifierHash: digest(verifier), userId: user!._id, role: user!.role, createdAt: new Date(), expiresAt, ipHash: digest(ip) });
  (await cookies()).set(cookieName(), `${sessionId}.${verifier}`, { httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production", path: "/", expires: expiresAt, priority: "high" });
  return { ok: true as const };
}

export async function getAdminUser(): Promise<SessionUser | null> {
  const value = (await cookies()).get(cookieName())?.value;
  if (!value) return null;
  const [sessionId, verifier] = value.split(".");
  if (!sessionId || !verifier) return null;
  try {
    const db = await getDatabase();
    const session = await db.collection("admin_sessions").findOne({ sessionId, expiresAt: { $gt: new Date() } });
    if (!session) return null;
    const expected = Buffer.from(String(session.verifierHash));
    const actual = Buffer.from(digest(verifier));
    if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return null;
    const user = await db.collection("admin_users").findOne({ _id: new ObjectId(session.userId), active: true });
    if (!user) return null;
    return { id: user._id.toString(), email: String(user.email), name: String(user.name || "Administrator"), role: user.role as AdminRole };
  } catch { return null; }
}

export async function isAdmin() { return Boolean(await getAdminUser()); }
export async function logoutAdmin() {
  const cookieStore = await cookies();
  const value = cookieStore.get(cookieName())?.value;
  const sessionId = value?.split(".")[0];
  if (sessionId) { try { await (await getDatabase()).collection("admin_sessions").deleteOne({ sessionId }); } catch {} }
  cookieStore.delete(cookieName());
}
