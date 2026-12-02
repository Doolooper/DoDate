// Smoke test for the published entry points, run against dist/ (`npm run test:esm` builds it first).
// It imports the package by its own name, so it goes through the "exports" map like a real user would.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import DoDate from "@doolooper/dodate";

const require = createRequire(import.meta.url);

// ES module: the default import is the class itself
assert.equal(typeof DoDate, "function");
assert.equal(DoDate.fromJalali(1402, 1, 1).format("YYYY-MM-DD"), "2023-03-21");

// CommonJS: unchanged, the class is on .default
const cjs = require("@doolooper/dodate");
assert.equal(cjs.default, DoDate);

// older deep imports keep working
assert.equal(require("@doolooper/dodate/dist/utils").MONTH_NAMES[0], "فروردین");
assert.equal(require("@doolooper/dodate/dist/utils.js").MONTH_NAMES[0], "فروردین");
assert.equal(require("@doolooper/dodate/package.json").name, "@doolooper/dodate");

console.log("ESM and CommonJS entry points OK");
