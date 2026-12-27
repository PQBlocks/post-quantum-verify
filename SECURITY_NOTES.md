# Verification model

A signature answers one question. Did a particular key sign these bytes under this algorithm and context? Your application decides which key is authorized, which release it expected and whether the release is fresh.

## Choosing a verification path

| Path | Input to the signature scheme | Trust decision |
|---|---|---|
| `verifySignature` | Message and a 0–255 byte context, empty by default | One pinned ML-DSA key |
| `verifyArtifact` | DSSEv1 pre-authentication encoding of the expected type and payload | Both pinned keys, Ed25519 and ML-DSA with empty context |

The [shared implementation](src/core.js) checks the requested ML-DSA parameter set and key lengths. For dual verification it accepts two raw signatures in either order. The Ed25519 signature is 64 bytes and all supported ML-DSA signatures are longer. Length selects a slot. Only cryptographic verification establishes validity.

Pin the expected type before processing the download. Types must contain visible ASCII characters without spaces. Signatures cover the exact type, byte lengths and payload. Re-serializing JSON can change those bytes. Reject ambiguous data at the application boundary. The package does not parse envelopes, headers, certificates or key IDs.

## Failure handling

- Await the result inside an error boundary. A Promise is truthy even when it will resolve to false.
- Reject false, malformed data and provider errors. Record diagnostic details locally. Never switch to a single signature after dual verification fails.
- Keep keys in a separate trust store. A self-consistent key and signature supplied by the same download prove no publisher identity. Enforce key rotation and revocation independently.

## Memory and timing

The verifier copies inputs before asynchronous verification. This protects in-progress calls against later mutation of ordinary buffers. Keep a private copy of the bytes you consume and avoid concurrent writers or shared memory. Limit payload size before decoding. A dual check creates a second buffer at least as large as the payload. Garbage collection determines when it is reclaimed.

The native path delegates to WebCrypto. The portable path runs Noble's ML-DSA code synchronously on the calling thread. Neither path promises constant-time processing. Length checks and an invalid Ed25519 signature can stop verification early. Rate-limit untrusted requests and use a worker where blocking the main thread matters. This API handles public verification material only. Private signing keys in the example are temporary demonstration inputs.

See [security reporting](SECURITY.md), [source evidence](EVIDENCE.md) and [test scope](VERIFICATION_REPORT.md).
