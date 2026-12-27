# Contributing to Post-Quantum Verify

Start with [the API](README.md) and [the verification model](SECURITY_NOTES.md). Keep the native entry usable without installing the optional ML-DSA provider.

- Put shared byte handling and signature policy in `src/core.js`. Keep backend-specific operations in the two entry points.
- Keep the TypeScript declarations consistent with both entry points. Add a typed consumer example when changing an input.
- Every acceptance case needs a rejection case. Cover malformed inputs and mutations before and after asynchronous calls. Never use an implementation's output to decide its own expected test result.
- Keep the NIST sample revision, file digests and selection procedure together in [the fixture notice](tests/fixtures/NOTICE.md).
- Run the [test checklist](TESTING.md), including the packed consumer. Update the changelog when behavior changes. Report runtime versions and skipped tests with any results.
- For a potential security issue, follow [the reporting policy](SECURITY.md) before opening a public issue.
