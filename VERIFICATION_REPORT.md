# Verification report for 0.1.0

On 27 December 2026 the repository checks ran on Linux x64 with Node.js 26.15.1, OpenSSL 4.1.1 and Chromium 159.0.8154.6. The native entry delegates to WebCrypto. The portable entry uses Noble 0.8.1 for ML-DSA. Both use WebCrypto for Ed25519.

## Vector coverage

Each row counts unique cases from NIST ACVP sample set 42. The expected decision comes from NIST's result file. A correct rejection counts as a match.

| Parameter set | Group | Expected valid | Expected invalid | Matched per backend in each runtime |
|---|---:|---:|---:|---:|
| ML-DSA-44 | 1 | 3 | 12 | 15/15 |
| ML-DSA-65 | 3 | 3 | 12 | 15/15 |
| ML-DSA-87 | 5 | 3 | 12 | 15/15 |
| Total | | 9 | 36 | 45/45 |

These are all pure external signature verification examples in the pinned set. Internal interfaces and prehash groups are outside this API. Repeating the same vectors on two providers and in two runtimes leaves the number of distinct cases at 45.

## Execution record

- Node reported 94 passed, 0 failed and 0 skipped. Each backend ran 45 vector tests, one dual-policy test and one asynchronous input snapshot test.
- Chromium matched the 45 vector results and three dual-signature decisions per backend. The latter cover an intact pair, a changed Ed25519 signature and a changed ML-DSA signature.
- TypeScript checks and the packed consumer test passed. In a clean project, the native entry ran without Noble installed. The portable entry ran after the explicit peer install.

[Reproduction commands](TESTING.md) · [Fixture provenance](tests/fixtures/NOTICE.md) · [CI history](https://github.com/PQBlocks/post-quantum-verify/actions/workflows/ci.yml)

These observations cover the tested inputs and environments. They provide no guarantee for every input, browser or provider and do not confer NIST validation or an independent audit.
