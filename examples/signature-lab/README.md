# Verify a signed release in the browser

Try changing the last digit, adding a space or deleting a character. Reset restores the original message. The highlight compares UTF-8 bytes by position. A dash marks a missing byte.

The lab runs the published portable verifier with Noble. The public fixture was signed separately by Node.js Web Crypto. To create a fresh test fixture, run `node generate.mjs` on Node.js 24.7 or later. The private key stays in memory and is discarded.

For local use, run `npm ci` and `npm run dev` in this directory. Open the local address Vite prints. Expect a valid result on load, rejection after pressing **Try 1.0.1**, and a valid result after **Reset**. Never paste secrets into a hosted playground.
