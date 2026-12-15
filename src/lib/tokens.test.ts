import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

test("the docs kit's tokens.css is the starter kit's, byte for byte", () => {
  const starter = readFileSync(new URL("../../starter-kit/src/styles/tokens.css", import.meta.url));
  const docs = readFileSync(new URL("../../docs-kit/src/styles/tokens.css", import.meta.url));
  assert.ok(docs.equals(starter), "docs-kit/src/styles/tokens.css differs from starter-kit/src/styles/tokens.css");
});
