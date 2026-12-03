import assert from "node:assert/strict";
import { pbkdf2Sync } from "node:crypto";
import test from "node:test";
import { hashPassword, verifyPassword } from "../app/backend/shop-auth/password.service";

test("the Worker uses Oracle for new and legacy hashes without forwarding credentials on redirects", async (t) => {
  const config = {
    SHOP_PASSWORD_SERVICE_URL: "https://auth.example.test/v1/derive",
    SHOP_PASSWORD_SERVICE_TOKEN: "test-worker-token",
    SHOP_PASSWORD_SERVICE_REQUIRED: "true",
  };
  for (const [name, value] of Object.entries(config)) {
    const previous = process.env[name];
    process.env[name] = value;
    t.after(() => {
      if (previous === undefined) delete process.env[name];
      else process.env[name] = previous;
    });
  }

  const calls: number[] = [];
  const fetchMock = t.mock.method(globalThis, "fetch", async (url: URL, options: RequestInit) => {
    assert.equal(url.href, config.SHOP_PASSWORD_SERVICE_URL);
    assert.equal(new Headers(options.headers).get("Authorization"), "Bearer test-worker-token");
    assert.equal(options.redirect, "manual");
    const payload = JSON.parse(options.body as string);
    calls.push(payload.iterations);
    const password = Buffer.from(payload.password, "base64");
    const salt = Buffer.from(payload.salt, "base64");
    const hash = pbkdf2Sync(password, salt, payload.iterations, 32, "sha256");
    return Response.json({ hash: hash.toString("base64") });
  });

  const password = "mo-de-p�s";
  const record = await hashPassword(password);
  assert.equal(record.iterations, 600_000);
  assert.equal(await verifyPassword(password, record), true);
  const salt = Buffer.alloc(16, 7);
  const hash = pbkdf2Sync(password, salt, 210_000, 32, "sha256").toString("base64");
  assert.equal(await verifyPassword(password, { hash, salt: salt.toString("base64"), iterations: 210_000 }), true);
  assert.deepEqual(calls, [600_000, 600_000, 210_000]);

  delete process.env.SHOP_PASSWORD_SERVICE_TOKEN;
  await assert.rejects(hashPassword(password), { reason: "password_service_token_missing" });

  process.env.SHOP_PASSWORD_SERVICE_TOKEN = config.SHOP_PASSWORD_SERVICE_TOKEN;
  process.env.SHOP_PASSWORD_SERVICE_URL = "invalid";
  await assert.rejects(hashPassword(password), { reason: "password_service_invalid_url" });

  process.env.SHOP_PASSWORD_SERVICE_URL = config.SHOP_PASSWORD_SERVICE_URL;
  fetchMock.mock.mockImplementation(async () => Response.redirect("https://other.example.test/derive", 302));
  await assert.rejects(hashPassword(password), {
    reason: "password_service_http_error",
    upstreamStatus: 302,
  });

  fetchMock.mock.mockImplementation(async () => new Response(null, { status: 401 }));
  await assert.rejects(hashPassword(password), {
    reason: "password_service_http_error",
    upstreamStatus: 401,
  });

  fetchMock.mock.mockImplementation(async () => {
    throw new Error("Network failure");
  });
  await assert.rejects(hashPassword(password), { reason: "password_service_connection_failed" });

  fetchMock.mock.mockImplementation(async () => Response.json({ hash: "AA==" }));
  await assert.rejects(hashPassword(password), { reason: "password_service_invalid_response" });
});
