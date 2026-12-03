import assert from "node:assert/strict";
import { pbkdf2Sync } from "node:crypto";
import test from "node:test";
import { hashPassword, verifyPassword } from "../app/backend/shop-auth/password.service";

test("new shop passwords use salted SHA-512 hashes within the Workers limit", async () => {
  const password = "staging-test-password";
  const record = await hashPassword(password);
  const reference = pbkdf2Sync(password, Buffer.from(record.salt, "base64"), 100_000, 32, "sha512");

  assert.equal(record.iterations, 100_000);
  assert.equal(record.hash, `pbkdf2-sha512$${reference.toString("base64")}`);
  assert.notEqual(record.salt, (await hashPassword(password)).salt);
  assert.equal(await verifyPassword(password, record), true);
  assert.equal(await verifyPassword("incorrect-password", record), false);
});

test("legacy shop hashes still use SHA-256 and their stored iteration count", async () => {
  const password = "legacy-test-password";
  const salt = Buffer.alloc(16, 7);
  const iterations = 210_000;
  const hash = pbkdf2Sync(password, salt, iterations, 32, "sha256").toString("base64");
  const record = { hash, salt: salt.toString("base64"), iterations };

  assert.equal(await verifyPassword(password, record), true);
  assert.equal(await verifyPassword("incorrect-password", record), false);
});
