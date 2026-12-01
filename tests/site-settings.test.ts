import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  LANDING_SECTION_KEYS,
  landingSectionsSchema,
  safeExternalUrl,
} from "../src/lib/validators/site-settings";

describe("landingSectionsSchema", () => {
  it("keeps stored order and visibility", () => {
    const parsed = landingSectionsSchema.parse([
      { key: "faq", visible: false },
      { key: "services", visible: true },
    ]);
    assert.deepEqual(parsed.slice(0, 3), [
      { key: "hero", visible: true },
      { key: "faq", visible: false },
      { key: "services", visible: true },
    ]);
  });

  it("drops unknown and duplicate keys and appends missing sections", () => {
    const parsed = landingSectionsSchema.parse([
      { key: "faq", visible: false },
      { key: "faq", visible: true },
      { key: "pricing", visible: true },
      "junk",
    ]);
    assert.equal(parsed.length, LANDING_SECTION_KEYS.length);
    assert.equal(parsed.find((section) => section.key === "faq")?.visible, false);
  });

  it("forces the hero first and visible, and survives non-array input", () => {
    const parsed = landingSectionsSchema.parse({ not: "an array" });
    assert.deepEqual(parsed[0], { key: "hero", visible: true });
    const hidden = landingSectionsSchema.parse([{ key: "about", visible: true }, { key: "hero", visible: false }]);
    assert.deepEqual(hidden[0], { key: "hero", visible: true });
    assert.equal(hidden.filter((section) => section.key === "hero").length, 1);
  });
});

describe("safeExternalUrl", () => {
  it("accepts http(s) and rejects script or malformed links", () => {
    assert.equal(safeExternalUrl("https://t.me/example"), "https://t.me/example");
    assert.equal(safeExternalUrl("javascript:alert(1)"), null);
    assert.equal(safeExternalUrl("not a url"), null);
    assert.equal(safeExternalUrl(null), null);
  });
});
