# Verification latency

One local run on 27 December 2026. Run `npm ci && npm run bench` to repeat. The environment line lists Node, OpenSSL, OS, architecture and CPU.

v26.15.1 4.1.1 linux x64 Intel(R) Core(TM) Ultra 7 258V

| ML-DSA | Backend | Operation | p50 ms | p95 ms |
|---|---|---|---:|---:|
| ML-DSA-44 | native | raw | 0.292 | 0.585 |
| ML-DSA-44 | native | dual | 0.820 | 1.309 |
| ML-DSA-44 | portable | raw | 0.346 | 0.860 |
| ML-DSA-44 | portable | dual | 0.850 | 1.194 |
| ML-DSA-65 | native | raw | 0.451 | 0.777 |
| ML-DSA-65 | native | dual | 0.719 | 1.045 |
| ML-DSA-65 | portable | raw | 0.515 | 0.601 |
| ML-DSA-65 | portable | dual | 0.933 | 1.309 |
| ML-DSA-87 | native | raw | 0.502 | 0.700 |
| ML-DSA-87 | native | dual | 1.000 | 2.180 |
| ML-DSA-87 | portable | raw | 0.725 | 0.751 |
| ML-DSA-87 | portable | dual | 1.233 | 2.122 |

Each row uses 30 warmups then 300 sequential valid verifications of 4,096 bytes. The table shows nearest-rank elapsed milliseconds per call. Key generation and signing occur outside timing. Both backends use the same inputs for each row pair. Timing includes input copies and any public-key imports. Dual also includes DSSE framing and WebCrypto Ed25519. Portable uses Noble 0.8.1 for ML-DSA.

This is a single-machine latency sample. CPU scheduling, power state and runtime optimizations can change the results. No cold-start, network, concurrency, browser speed or universal throughput claims follow from this sample.
