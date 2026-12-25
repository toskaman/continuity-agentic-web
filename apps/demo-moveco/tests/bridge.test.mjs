import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { ActionRegistry } from "../../../skills/agentify-website/runtime/actions.js";

const BRIDGE_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), "../bridge");

/**
 * Regression test for issue #1: each peer bridge must declare actions.module so the
 * action bridge loads the site's website_* actions into its registry. Before the fix the
 * moveco bridge manifest listed no module and bridge-actions.js did not exist, so a
 * downstream peer's bridge could not load any actions and the passive scan failed.
 */
test("MoveCo bridge manifest declares actions.module pointing to bridge-actions.js", async () => {
  const manifest = JSON.parse(
    await readFile(path.join(BRIDGE_DIR, "agent-manifest.json"), "utf8"),
  );
  assert.equal(manifest.networks[0].name, "moveco_dispatch");
  assert.equal(manifest.actions.version, 1);
  assert.equal(
    manifest.actions.module,
    "./bridge-actions.js",
    "bridge agent-manifest.json must declare actions.module -> ./bridge-actions.js",
  );
});

test("MoveCo bridge actions module exports registerActions and registers all site actions", async () => {
  const mod = await import(path.join(BRIDGE_DIR, "bridge-actions.js"));
  assert.equal(typeof mod.registerActions, "function");

  const registry = new ActionRegistry();
  const scope = { base: "http://127.0.0.1:8081", network: "moveco_dispatch" };
  mod.registerActions({ register: (def) => registry.register(scope, def) });

  const names = new Set();
  for (const entry of registry.catalog(scope)) {
    names.add(entry.name);
  }
  assert.equal(names.size, 3, "bridge-actions.js must register all 3 MoveCo website_* actions");
  assert.ok(names.has("get_moveco_state"), "bridge registers get_moveco_state");
  assert.ok(names.has("hold_crew_slot"), "bridge registers hold_crew_slot");
  assert.ok(names.has("confirm_van_reschedule"), "bridge registers confirm_van_reschedule");

  // Every action keeps local-only availability on the bridge: nothing is exposed remotely.
  for (const entry of registry.catalog(scope)) {
    assert.equal(entry.availability, "local-only", `${entry.name} must stay local-only on the bridge`);
  }
});
