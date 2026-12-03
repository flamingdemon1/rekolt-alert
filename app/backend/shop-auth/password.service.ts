// Cloudflare Workers caps PBKDF2 at 100,000 iterations.
const PASSWORD_HASH_ROUNDS = 100_000;
const PASSWORD_HASH_PREFIX = "pbkdf2-sha512$";
const SALT_BYTES = 16;
const DERIVED_KEY_BYTES = 32;

export type PasswordRecord = {
  hash: string;
  salt: string;
  iterations: number;
};

/** Converts bytes to portable base64 without relying on Node-only Buffer APIs. */
function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary);
}

function base64ToBytes(value: string): Uint8Array {
  const binary = atob(value);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

async function derivePassword(
  password: string,
  salt: Uint8Array,
  iterations: number,
  hash: "SHA-256" | "SHA-512",
): Promise<Uint8Array> {
  const passwordKey = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      hash,
      salt: new Uint8Array(salt).buffer,
      iterations,
    },
    passwordKey,
    DERIVED_KEY_BYTES * 8,
  );

  return new Uint8Array(bits);
}

/** Creates a unique salt and a deliberately expensive PBKDF2 password hash. */
export async function hashPassword(password: string): Promise<PasswordRecord> {
  const salt = crypto.getRandomValues(new Uint8Array(SALT_BYTES));
  const derived = await derivePassword(password, salt, PASSWORD_HASH_ROUNDS, "SHA-512");

  return {
    hash: PASSWORD_HASH_PREFIX + bytesToBase64(derived),
    salt: bytesToBase64(salt),
    iterations: PASSWORD_HASH_ROUNDS,
  };
}

/** Uses a constant-work comparison so incorrect bytes do not exit early. */
export async function verifyPassword(
  password: string,
  record: PasswordRecord,
): Promise<boolean> {
  // Original records store an unprefixed PBKDF2-SHA256 hash.
  const tagged = record.hash.startsWith(PASSWORD_HASH_PREFIX);
  const encodedHash = tagged ? record.hash.slice(PASSWORD_HASH_PREFIX.length) : record.hash;
  const expected = base64ToBytes(encodedHash);
  const actual = await derivePassword(
    password,
    base64ToBytes(record.salt),
    record.iterations,
    tagged ? "SHA-512" : "SHA-256",
  );

  if (actual.length !== expected.length) return false;

  let difference = 0;
  for (let index = 0; index < actual.length; index += 1) {
    difference |= actual[index] ^ expected[index];
  }

  return difference === 0;
}

/** One-way hashes an opaque session token before it reaches SQLite. */
export async function hashSessionToken(token: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(token),
  );
  return bytesToBase64(new Uint8Array(digest));
}

/** Session cookies receive the raw random token; SQLite stores only its hash. */
export function createSessionToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return bytesToBase64(bytes)
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");
}

export const passwordPolicy = {
  iterations: PASSWORD_HASH_ROUNDS,
  minimumLength: 10,
  maximumLength: 128,
} as const;
