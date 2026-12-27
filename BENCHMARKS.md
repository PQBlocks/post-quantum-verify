# Verification latency

One local run on 27 December 2026. Run `npm ci && npm run bench` to repeat. The environment line lists Node, OpenSSL, OS, architecture and CPU.

v26.15.1 4.1.1 linux x64 Intel(R) Core(TM) Ultra 7 258V

| ML-DSA | Backend | Operation | p50 ms | p95 ms |
|---|---|---|---:|---:|
| ML-DSA-44 | native | raw | 0.208 | 0.482 |
| ML-DSA-44 | native | dual | 0.506 | 1.197 |
| ML-DSA-44 | portable | raw | 0.468 | 0.997 |
| ML-DSA-44 | portable | dual | 0.719 | 1.540 |
| ML-DSA-65 | native | raw | 0.254 | 0.609 |
| ML-DSA-65 | native | dual | 0.590 | 1.142 |
| ML-DSA-65 | portable | raw | 1.841 | 2.020 |
| ML-DSA-65 | portable | dual | 0.864 | 1.733 |
| ML-DSA-87 | native | raw | 0.416 | 1.086 |
| ML-DSA-87 | native | dual | 0.818 | 1.480 |
| ML-DSA-87 | portable | raw | 0.794 | 2.909 |
| ML-DSA-87 | portable | dual | 1.153 | 2.109 |

The full benchmark process reached **86020 KiB peak resident memory** on Linux. This includes the Node runtime, both providers, key generation, warmups and every timed row. It does not isolate allocations for one verification.

Each row uses 30 warmups then 300 sequential valid verifications of 4,096 bytes. The table shows nearest-rank elapsed milliseconds per call. Key generation and signing occur outside timing. Both backends use the same inputs for each row pair. Timing includes input copies and any public-key imports. Dual also includes DSSE framing and WebCrypto Ed25519. Portable uses Noble 0.8.1 for ML-DSA.

This is a single-machine latency sample. CPU scheduling, power state and runtime optimizations can change the results. No cold-start, network, concurrency, browser speed or universal throughput claims follow from this sample.
