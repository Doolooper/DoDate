// Adds the ES module entry point next to the CommonJS build that tsc writes to dist/.
//
// dist/index.mjs  re-exports the class from dist/index.js, so `import DoDate from "@doolooper/dodate"`
//                 gives the class in native Node ESM, not only in TypeScript and bundlers.
// dist/index.d.mts is a copy of dist/index.d.ts (it has no imports), typing the .mjs as a plain ES module.
import { copyFileSync, writeFileSync } from "node:fs";

const dist = new URL("../dist/", import.meta.url);

writeFileSync(
    new URL("index.mjs", dist),
    `import cjs from "./index.js";

// Node passes module.exports ({ default: DoDate }); bundlers that honour __esModule pass DoDate itself.
const DoDate = typeof cjs === "function" ? cjs : cjs.default;

export default DoDate;
`,
);

copyFileSync(new URL("index.d.ts", dist), new URL("index.d.mts", dist));
