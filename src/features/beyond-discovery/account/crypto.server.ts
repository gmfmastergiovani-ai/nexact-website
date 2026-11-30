import "server-only";
import {
  randomBytes,
  randomInt,
  scrypt,
  timingSafeEqual,
  createHash,
} from "node:crypto";
export const hashToken = (value: string) =>
  createHash("sha256").update(value).digest("hex");
export const randomToken = () => randomBytes(32).toString("hex");
export function normalizeEmail(value: unknown) {
  if (typeof value !== "string") throw Error("invalid");
  const email = value.trim().normalize("NFC").toLowerCase();
  if (email.length > 254 || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email))
    throw Error("invalid");
  return email;
}
export function validPassword(value: unknown): value is string {
  return (
    typeof value === "string" &&
    Array.from(value).length >= 10 &&
    Array.from(value).length <= 256 &&
    Buffer.byteLength(value, "utf8") <= 1024
  );
}
const derive = (password: string, salt: string) =>
  new Promise<Buffer>((ok, fail) =>
    scrypt(
      password,
      salt,
      64,
      { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 },
      (e, b) => (e ? fail(e) : ok(b)),
    ),
  );
export async function passwordHash(password: string) {
  if (!validPassword(password)) throw Error("invalid");
  const salt = randomBytes(16).toString("hex");
  return `bd-scrypt-v1$32768$8$3$${salt}$${(await derive(password, salt)).toString("hex")}`;
}
export async function verifyPassword(password: unknown, stored: string) {
  if (typeof password !== "string" || Buffer.byteLength(password) > 1024)
    return false;
  const parts = stored.split("$");
  if (
    parts.length !== 6 ||
    parts.slice(0, 4).join("$") !== "bd-scrypt-v1$32768$8$3" ||
    !/^[a-f0-9]{32}$/.test(parts[4]) ||
    !/^[a-f0-9]{128}$/.test(parts[5])
  )
    return false;
  return timingSafeEqual(
    await derive(password, parts[4]),
    Buffer.from(parts[5], "hex"),
  );
}
const alphabet = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
export const ACTIVATION_ENTROPY_BITS = 24 * Math.log2(alphabet.length);
export function generateCode(expeditionId: string, test = false) {
  if (!/^BD-\d{3}$/.test(expeditionId)) throw Error("invalid expedition");
  const body = Array.from(
    { length: 24 },
    () => alphabet[randomInt(alphabet.length)],
  ).join("");
  return `${test ? "BDTEST" : "BD"}${expeditionId.slice(3)}-${body.match(/.{4}/g)!.join("-")}`;
}
export function normalizeCode(value: unknown) {
  if (typeof value !== "string" || value.length > 120) throw Error("invalid");
  const code = value.toUpperCase().replace(/[\s\-‐‑–—]/g, "");
  if (!/^BD(?:TEST)?\d{3}[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{24}$/.test(code))
    throw Error("invalid");
  return code;
}
