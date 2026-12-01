import assert from "node:assert/strict";
import test from "node:test";
import { hasRequiredElements } from "../src/js/required-elements.js";

test("feature guard accepts a complete DOM contract without logging", () => {
  const errors = [];
  const documentRef = {
    getElementById: (id) => (id === "panel" || id === "diagram" ? {} : null),
  };
  const logger = { error: (message) => errors.push(message) };

  assert.equal(
    hasRequiredElements(documentRef, "Demo", ["panel", "diagram"], logger),
    true,
  );
  assert.deepEqual(errors, []);
});

test("feature guard reports missing DOM IDs and skips initialization", () => {
  const errors = [];
  const documentRef = { getElementById: (id) => (id === "panel" ? {} : null) };
  const logger = { error: (message) => errors.push(message) };

  assert.equal(
    hasRequiredElements(documentRef, "Demo", ["panel", "diagram"], logger),
    false,
  );
  assert.match(errors[0], /\[Demo\]/);
  assert.match(errors[0], /#diagram/);
});
