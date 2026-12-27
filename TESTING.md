# Testing the verifier

Use Node.js 24.7 or later. The [CI workflow](.github/workflows/ci.yml) runs the Node suite on 24 and 26. Its browser job uses Chromium on the Node 26 runner.

## Reproduce locally

```sh
npm ci --ignore-scripts
npm run build
npm test
node examples/release.js
bash tests/consumer.sh
npx playwright install chromium
npm run browser
npm run bench
```

The build checks JavaScript syntax and TypeScript consumers. The package ships native ES modules, so there is no compilation output. The consumer and browser setup steps need network access. The vector suite runs offline once dependencies are installed. Set `CHROME_PATH` to use an existing compatible Chromium executable.

| Check | Inputs | Failure signal |
|---|---|---|
| [Node tests](tests/verify.test.js) | 45 NIST cases and two additional tests per backend | Unexpected decision, thrown error or mutation effect |
| [Type checks](tests/types.ts) | Both entry points and expected compile errors | Invalid calls compile or valid calls fail |
| [Browser](tests/browser.js) | All 45 cases and a dual-signed binary frame, tested with each signature changed separately | Browser returns an unexpected result or cannot run a backend |
| [Consumer](tests/consumer.sh) | Packed archive in an empty directory, then explicit Noble installation | Unexpected dependency, broken import or incorrect example output |
| [Example](examples/release.js) | Fresh signing keys and a one-byte payload change | Original rejected or modified release accepted |

## Adding test evidence

Follow the [fixture instructions](tests/fixtures/NOTICE.md) to retrieve the two source files at the pinned revision. Run `node tests/extract-vectors.js <directory>`, then `git diff --exit-code -- tests/fixtures/sigver.json`. The extractor checks both file digests and the number of selected cases. Never derive expected outcomes from the implementation under test.

A failed setup or missing vector set is an incomplete test run. Report the backend, runtime, parameter set, group and case ID when investigating a disagreement. Keep test-case counts separate from the many assertions within a case. See the [verification report](VERIFICATION_REPORT.md).
