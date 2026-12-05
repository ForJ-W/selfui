import { test } from "node:test";
import assert from "node:assert/strict";
import { classifySurface } from "../native/scripts/public-surface.mjs";

test("new Web exports, stale exemptions and cross-collection duplicates cannot silently pass parity", () => {
  const surface = { application: ["A", "B", "Part", "Waiting", "New"] };
  const collections = { application: ["A"], chat: ["B"] };
  const exceptions = {
    application: { composed: { Part: "A" }, pending: ["Waiting"] },
  };
  const audit = classifySurface(surface, collections, exceptions);
  assert.deepEqual(audit.pending, ["application/Waiting"]);
  assert.deepEqual(audit.errors, [
    "application: unaccounted public UI export New",
  ]);
  const bad = classifySurface(
    surface,
    { ...collections, chat: ["A", "B"] },
    { application: { composed: { Old: "Missing" }, pending: ["A"] } },
  );
  assert.ok(
    bad.errors.some((value) =>
      value.includes("duplicate native classification for A"),
    ),
  );
  assert.ok(
    bad.errors.some((value) =>
      value.includes("stale or missing public UI export Old"),
    ),
  );
  assert.ok(
    bad.errors.some((value) =>
      value.includes("missing native composition owner Missing"),
    ),
  );
});
