#!/usr/bin/env bash
set -euo pipefail
consumer=$(mktemp -d)
trap 'rm -rf -- "$consumer"' EXIT
archive=$(npm pack --silent --pack-destination "$consumer")
node --input-type=module -e 'import { readFileSync } from "node:fs"; process.stdout.write(readFileSync("README.md", "utf8").split("```javascript\n")[1].split("```")[0])' > "$consumer/quickstart.mjs"
cp examples/release.js "$consumer/release.mjs"
cd "$consumer"
npm install --ignore-scripts --no-audit --no-fund "./$archive"
test ! -d node_modules/@noble
node release.mjs
node quickstart.mjs
npm install --ignore-scripts --no-audit --no-fund @noble/post-quantum@0.8.1
sed 's|@pqblocks/post-quantum-verify|@pqblocks/post-quantum-verify/portable|' release.mjs >portable.mjs
node portable.mjs
