import { readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = fileURLToPath(new URL("../", import.meta.url));
const standaloneNextDir = join(
  rootDir,
  ".next",
  "standalone",
  "node_modules",
  "next",
);

function run(command, args, env = {}) {
  const result = spawnSync(command, args, {
    cwd: rootDir,
    env: { ...process.env, ...env },
    stdio: "inherit",
  });

  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

run(
  process.platform === "win32" ? "npm.cmd" : "npm",
  ["run", "build"],
  {
    NEXT_PRIVATE_STANDALONE: "true",
    NEXT_PRIVATE_OUTPUT_TRACE_ROOT: rootDir,
  },
);

// Next 16 includes development-only requires in production server files, but
// OpenNext's trace omits their modules. Keep those branches runtime-only.
for (const [relativePath, replacements] of [
  [
    "dist/server/next.js",
    [
      [
        '"use strict";',
        '"use strict";\nconst requireDevModule = require;',
      ],
      [
        "require('./dev/next-dev-server')",
        "requireDevModule('./dev/next-dev-server')",
      ],
    ],
  ],
  [
    "dist/server/lib/router-server.js",
    [
      [
        '"use strict";',
        '"use strict";\nconst requireDevModule = require;',
      ],
      [
        "require('./router-utils/setup-dev-bundler')",
        "requireDevModule('./router-utils/setup-dev-bundler')",
      ],
      [
        "require('../../lib/upgrade/nudge')",
        "requireDevModule('../../lib/upgrade/nudge')",
      ],
    ],
  ],
]) {
  const filePath = join(standaloneNextDir, relativePath);
  let source = readFileSync(filePath, "utf8");

  for (const [from, to] of replacements) {
    if (!source.includes(from)) {
      throw new Error(`Expected to patch ${relativePath}: ${from}`);
    }
    source = source.replace(from, to);
  }

  writeFileSync(filePath, source);
}

run(process.execPath, [
  join(
    rootDir,
    "node_modules",
    "@opennextjs",
    "cloudflare",
    "dist",
    "cli",
    "index.js",
  ),
  "build",
  "--skipNextBuild",
]);
