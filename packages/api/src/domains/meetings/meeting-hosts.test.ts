import assert from "node:assert/strict";
import { test } from "node:test";
import type { UserId } from "@denser/contracts";
import { isMeetingHost, resolveHostUserIds } from "./meeting-hosts.js";

const creator = "user-creator" as UserId;
const host = "user-host" as UserId;
const guest = "user-guest" as UserId;

test("create with an explicit host list that excludes the creator still stores the creator", () => {
  assert.deepEqual(resolveHostUserIds([host], creator), [creator, host]);
});

test("create with no host list stores only the creator", () => {
  assert.deepEqual(resolveHostUserIds(undefined, creator), [creator]);
  assert.deepEqual(resolveHostUserIds([], creator), [creator]);
});

test("create with the creator already listed does not duplicate them", () => {
  assert.deepEqual(resolveHostUserIds([host, creator], creator), [creator, host]);
});

test("patching the host list cannot remove the creator", () => {
  assert.deepEqual(resolveHostUserIds([host], creator), [creator, host]);
  assert.deepEqual(resolveHostUserIds([], creator), [creator]);
});

test("a creator not on the stored list is still a host", () => {
  assert.equal(isMeetingHost([host], creator, creator), true);
});

test("a listed host is a host, and a plain guest is not", () => {
  assert.equal(isMeetingHost([host], creator, host), true);
  assert.equal(isMeetingHost([host], creator, guest), false);
  assert.equal(isMeetingHost([], creator, guest), false);
});
