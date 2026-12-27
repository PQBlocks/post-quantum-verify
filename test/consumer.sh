#!/usr/bin/env bash
set -euo pipefail
consumer=$(mktemp -d)
trap 'rm -rf -- "$consumer"' EXIT
archive=$(npm pack --silent --pack-destination "$consumer")
cp examples/release.js "$consumer/release.mjs"
cd "$consumer"
npm install --ignore-scripts --no-audit --no-fund "./$archive"
test ! -d node_modules/@noble
node release.mjs
npm install --ignore-scripts --no-audit --no-fund @noble/post-quantum@0.8.1
sed 's|@pqblocks/post-quantum-verify|@pqblocks/post-quantum-verify/portable|' release.mjs >portable.mjs
node portable.mjs
