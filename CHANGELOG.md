# Changelog

This project follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added

- Browser signature lab with an independent Web Crypto fixture and editable UTF-8 message.

- Test inventory, evidence references, verification report, security notes, use cases and citation metadata.
- Executable README quickstart, architecture and protocol diagrams, and a packed consumer check for the quickstart.
- Peak process memory reporting for the benchmark suite.

### Changed

- Moved repository tests to `tests/` and CI to `.github/workflows/ci.yml`. The public verification API is unchanged.

## [0.1.0] - 2026-12-27

### Added

- Pure ML-DSA-44, 65 and 87 signature verification with caller-supplied context.
- Detached DSSEv1 verification requiring both Ed25519 and ML-DSA.
- WebCrypto and optional Noble entry points, TypeScript declarations, Chromium tests and Node benchmarks.

[Unreleased]: https://github.com/PQBlocks/post-quantum-verify/compare/v0.1.0...main
[0.1.0]: https://github.com/PQBlocks/post-quantum-verify/releases/tag/v0.1.0
