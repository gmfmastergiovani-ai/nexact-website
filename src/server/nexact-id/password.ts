import {
  randomBytes,
  scrypt as scryptCallback,
  timingSafeEqual,
} from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(scryptCallback);

const KEY_LENGTH = 64;
const PASSWORD_ALGORITHM = "scrypt";
const PASSWORD_VERSION = "v1";

export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("base64url");
  const derivedKey = (await scrypt(password, salt, KEY_LENGTH)) as Buffer;

  return [
    PASSWORD_ALGORITHM,
    PASSWORD_VERSION,
    salt,
    derivedKey.toString("base64url"),
  ].join("$");
}

export async function verifyPassword(
  password: string,
  passwordHash?: string | null,
) {
  if (!passwordHash) return false;

  const [algorithm, version, salt, storedHash] = passwordHash.split("$");
  if (
    algorithm !== PASSWORD_ALGORITHM ||
    version !== PASSWORD_VERSION ||
    !salt ||
    !storedHash
  ) {
    return false;
  }

  const stored = Buffer.from(storedHash, "base64url");
  const derivedKey = (await scrypt(password, salt, stored.length)) as Buffer;

  if (stored.length !== derivedKey.length) return false;

  return timingSafeEqual(stored, derivedKey);
}
