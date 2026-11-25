import test from "node:test";
import assert from "node:assert/strict";
import {
  isValidConfidence,
  isNonEmptyText,
  validateCreateEntry,
} from "./validation.js";

test("confidence rule accepts integers 1–5 and rejects invalid values", () => {
  assert.equal(isValidConfidence(1), true);
  assert.equal(isValidConfidence(5), true);
  assert.equal(isValidConfidence(0), false);
  assert.equal(isValidConfidence(6), false);
  assert.equal(isValidConfidence(2.5), false);
  assert.equal(isValidConfidence("4"), false);
});

test("required text rule accepts text and rejects missing or blank topic", () => {
  assert.equal(isNonEmptyText("React"), true);
  assert.equal(isNonEmptyText("   "), false);
  assert.equal(isNonEmptyText(undefined), false);
  assert.equal(
    validateCreateEntry({
      topic: "",
      date: "2026-11-25",
      learned: "Practised tests",
      confidence: 4,
      category: "Programming",
    }),
    "Topic is required.",
  );
  assert.equal(
    validateCreateEntry({
      topic: "React",
      date: "2026-11-25",
      learned: "Practised tests",
      confidence: 4,
      category: "Programming",
    }),
    null,
  );
});
