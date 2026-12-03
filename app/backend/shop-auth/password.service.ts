const PASSWORD_HASH_ROUNDS = 600_000;
const SALT_BYTES = 16;
const DERIVED_KEY_BYTES = 32;

type PasswordServiceFailure =
  | "password_service_url_missing"
  | "password_service_token_missing"
  | "password_service_invalid_url"
  | "password_service_timeout"
  | "password_service_connection_failed"
  | "password_service_http_error"
  | "password_service_invalid_response";

export class ShopPasswordServiceError extends Error {
  constructor(
    public readonly reason: PasswordServiceFailure,
    public readonly upstreamStatus?: number,
  ) {
    super("Shop password service is unavailable.");
  }
}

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
): Promise<Uint8Array> {
  const passwordBytes = new TextEncoder().encode(password);
  // These are server-side Worker secrets. Local development uses Web Crypto.
  const serviceUrl = process.env.SHOP_PASSWORD_SERVICE_URL;
  const serviceToken = process.env.SHOP_PASSWORD_SERVICE_TOKEN;
  if (process.env.SHOP_PASSWORD_SERVICE_REQUIRED === "true" || serviceUrl || serviceToken) {
    if (!serviceUrl) throw new ShopPasswordServiceError("password_service_url_missing");
    if (!serviceToken) throw new ShopPasswordServiceError("password_service_token_missing");
    let endpoint: URL;
    try {
      endpoint = new URL(serviceUrl);
    } catch {
      throw new ShopPasswordServiceError("password_service_invalid_url");
    }
    if (endpoint.protocol !== "https:" || endpoint.username || endpoint.password || endpoint.search || endpoint.hash) {
      throw new ShopPasswordServiceError("password_service_invalid_url");
    }

    const signal = AbortSignal.timeout(5_000);
    let response: Response;
    try {
      response = await fetch(endpoint, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${serviceToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          password: bytesToBase64(passwordBytes),
          salt: bytesToBase64(salt),
          iterations,
        }),
        // Older Workers runtimes support manual redirects. Non-2xx responses
        // are rejected below without sending credentials to another URL.
        redirect: "manual",
        signal,
      });
    } catch {
      throw new ShopPasswordServiceError(
        signal.aborted ? "password_service_timeout" : "password_service_connection_failed",
      );
    }

    if (!response.ok) {
      throw new ShopPasswordServiceError("password_service_http_error", response.status);
    }

    try {
      const result = (await response.json()) as { hash?: string };
      const derived = base64ToBytes(result.hash ?? "");
      if (derived.length !== DERIVED_KEY_BYTES) {
        throw new Error("Invalid derived key.");
      }
      return derived;
    } catch {
      throw new ShopPasswordServiceError(
        signal.aborted ? "password_service_timeout" : "password_service_invalid_response",
      );
    }
  }

  const passwordKey = await crypto.subtle.importKey(
    "raw",
    passwordBytes,
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      hash: "SHA-256",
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
  const derived = await derivePassword(password, salt, PASSWORD_HASH_ROUNDS);

  return {
    hash: bytesToBase64(derived),
    salt: bytesToBase64(salt),
    iterations: PASSWORD_HASH_ROUNDS,
  };
}

/** Uses a constant-work comparison so incorrect bytes do not exit early. */
export async function verifyPassword(
  password: string,
  record: PasswordRecord,
): Promise<boolean> {
  const expected = base64ToBytes(record.hash);
  const actual = await derivePassword(
    password,
    base64ToBytes(record.salt),
    record.iterations,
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
