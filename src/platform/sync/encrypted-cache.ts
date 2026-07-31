export interface KeyValueStorage {
  getItem(key: string): Promise<string | null>;
  removeItem(key: string): Promise<void>;
  setItem(key: string, value: string): Promise<void>;
}

export class BrowserKeyValueStorage implements KeyValueStorage {
  async getItem(key: string) {
    return globalThis.localStorage?.getItem(key) ?? null;
  }
  async removeItem(key: string) {
    globalThis.localStorage?.removeItem(key);
  }
  async setItem(key: string, value: string) {
    globalThis.localStorage?.setItem(key, value);
  }
}

type CacheEnvelope = {
  ciphertext: string;
  expiresAt: number | null;
  iv: string;
  version: 1;
};

const encoder = new TextEncoder();
const decoder = new TextDecoder();

function bytesToBase64(bytes: Uint8Array) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return globalThis.btoa(binary);
}

function base64ToBytes(value: string) {
  const binary = globalThis.atob(value);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

async function deriveKey(secret: string) {
  const digest = await globalThis.crypto.subtle.digest(
    "SHA-256",
    encoder.encode(secret),
  );
  return globalThis.crypto.subtle.importKey("raw", digest, "AES-GCM", false, [
    "encrypt",
    "decrypt",
  ]);
}

export class EncryptedCache {
  constructor(
    private readonly storage: KeyValueStorage,
    private readonly namespace: string,
    private readonly getSecret: () => Promise<string>,
  ) {}

  private key(key: string) {
    return `${this.namespace}:${key}`;
  }

  async set<T>(key: string, value: T, ttlSeconds?: number) {
    const iv = globalThis.crypto.getRandomValues(new Uint8Array(12));
    const cryptoKey = await deriveKey(await this.getSecret());
    const encrypted = await globalThis.crypto.subtle.encrypt(
      { name: "AES-GCM", iv },
      cryptoKey,
      encoder.encode(JSON.stringify(value)),
    );
    const envelope: CacheEnvelope = {
      ciphertext: bytesToBase64(new Uint8Array(encrypted)),
      expiresAt: ttlSeconds ? Date.now() + ttlSeconds * 1000 : null,
      iv: bytesToBase64(iv),
      version: 1,
    };
    await this.storage.setItem(this.key(key), JSON.stringify(envelope));
  }

  async get<T>(key: string, options: { allowExpired?: boolean } = {}) {
    const raw = await this.storage.getItem(this.key(key));
    if (!raw) return null;
    try {
      const envelope = JSON.parse(raw) as CacheEnvelope;
      if (envelope.version !== 1) throw new Error("unsupported-cache-version");
      if (
        !options.allowExpired &&
        envelope.expiresAt &&
        envelope.expiresAt < Date.now()
      ) {
        await this.remove(key);
        return null;
      }
      const cryptoKey = await deriveKey(await this.getSecret());
      const decrypted = await globalThis.crypto.subtle.decrypt(
        { name: "AES-GCM", iv: base64ToBytes(envelope.iv) },
        cryptoKey,
        base64ToBytes(envelope.ciphertext),
      );
      return JSON.parse(decoder.decode(decrypted)) as T;
    } catch {
      await this.remove(key);
      return null;
    }
  }

  async remove(key: string) {
    await this.storage.removeItem(this.key(key));
  }
}
