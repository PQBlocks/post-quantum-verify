# PQBlocks Post-Quantum Verify

[![Status: Preview](https://img.shields.io/badge/status-Preview-9a6700.svg)](CHANGELOG.md)
[![npm](https://img.shields.io/npm/v/@pqblocks/post-quantum-verify)](https://www.npmjs.com/package/@pqblocks/post-quantum-verify)
[![CI](https://github.com/PQBlocks/post-quantum-verify/actions/workflows/ci.yml/badge.svg)](https://github.com/PQBlocks/post-quantum-verify/actions/workflows/ci.yml)
[![Docs](https://img.shields.io/badge/docs-pqblocks.org-007e89)](https://docs.pqblocks.org/packages/post-quantum-verify/)

Check a detached ML-DSA signature or require **both Ed25519 and ML-DSA** before accepting a release. The caller pins the keys and the expected payload type. A missing second signature fails even when the first one is valid.

[Open the signature lab in StackBlitz](https://stackblitz.com/github/PQBlocks/post-quantum-verify/tree/main/examples/signature-lab) · [Run it locally](examples/signature-lab/README.md)

Change one digit in a release message and watch the portable verifier check the original signature against the new bytes.

ES modules with TypeScript declarations. The default entry uses WebCrypto with zero runtime dependencies. The optional portable entry uses Noble for ML-DSA. Neither entry makes network requests.

## Installation

**npm:** [@pqblocks/post-quantum-verify](https://www.npmjs.com/package/@pqblocks/post-quantum-verify) · **Docs:** [Package guide](https://docs.pqblocks.org/packages/post-quantum-verify/)

Install [version 0.1.0 from npm](https://www.npmjs.com/package/@pqblocks/post-quantum-verify) for Node.js 24.7+ or a browser bundler.

```sh
npm install @pqblocks/post-quantum-verify@0.1.0
```

<details>
<summary>Alternative GitHub download with SHA-256 verification on Linux</summary>


```sh
set -e
release=https://github.com/PQBlocks/post-quantum-verify/releases/download/v0.1.0
curl -fsSLO "$release/pqblocks-post-quantum-verify-0.1.0.tgz"
echo "498a7d3afd50cdea753be94a489bfba145385282daad8cd74c59612a5ca9b9b1  pqblocks-post-quantum-verify-0.1.0.tgz" | sha256sum -c -
npm install ./pqblocks-post-quantum-verify-0.1.0.tgz
```

</details>

If the runtime lacks native ML-DSA, install `npm install --save-exact @noble/post-quantum@0.8.1` and import from `@pqblocks/post-quantum-verify/portable`. Dual verification still requires WebCrypto Ed25519 and a secure context. Choose a backend at integration time. There is no automatic fallback.

## Quickstart

Run this example as an ES module on Node.js 24.7 or later. It generates a temporary key pair and signs a short message. In a real client, provision the public key separately from the download.

```javascript
import { verifySignature } from '@pqblocks/post-quantum-verify';

const algorithm = 'ML-DSA-65';
const { subtle } = crypto;
const keys = await subtle.generateKey(algorithm, false, ['sign', 'verify']);
const publicKey = new Uint8Array(await subtle.exportKey('raw-public', keys.publicKey));
const message = new TextEncoder().encode('release-1');
const signature = new Uint8Array(await subtle.sign(algorithm, keys.privateKey, message));
const check = () => verifySignature({ algorithm, publicKey, signature, message });

if (await check() !== true) throw Error('Unexpected rejection');
message[0] ^= 1;
if (await check() !== false) throw Error('Unexpected acceptance');
console.log('Original accepted. Modified message rejected.');
```

## Architecture

```mermaid
flowchart LR
    Pins["Caller pins algorithm and keys"] --> Guard["Check types and lengths"]
    Bytes["Message or payload and signatures"] --> Guard
    Guard -->|Raw| Raw["Snapshot message and context"]
    Guard -->|Dual| Frame["Frame type and payload with DSSEv1"]
    Frame --> Ed["Verify Ed25519"]
    Ed -->|Valid| Verify["Verify ML-DSA with empty context"]
    Raw --> Backend{"Selected ML-DSA backend"}
    Verify --> Backend
    Backend --> Native["WebCrypto"]
    Backend --> Portable["Noble"]
    Native --> Result["Boolean decision"]
    Portable --> Result
    Ed -->|Invalid| Reject["Reject"]
```

### What happens when a signature is stripped?

```mermaid
sequenceDiagram
    participant C as Release client
    participant V as Verifier
    participant E as Ed25519
    participant M as ML-DSA
    C->>V: Pinned keys, type, bytes and signatures
    alt Missing signature or wrong pair lengths
        V-->>C: false
    else Complete pair
        V->>V: Copy inputs and build one DSSEv1 frame
        V->>E: Verify the frame
        alt Invalid Ed25519 signature
            V-->>C: false
        else Valid Ed25519 signature
            V->>M: Verify the same frame
            M-->>V: Valid or invalid
            V-->>C: Return ML-DSA result
        end
    end
```

Errors can interrupt either path. Treat every rejected promise as verification failure.

| API | Trusted configuration | Input to verify | Result |
|---|---|---|---|
| `verifySignature` | Algorithm, public key, optional context | Message and raw signature | `Promise<boolean>` |
| `verifyArtifact` | Algorithm, both public keys, expected payload type | Payload and two signatures in either order | `Promise<boolean>` |

## Check a release

```js
import { verifyArtifact } from '@pqblocks/post-quantum-verify';

export async function acceptRelease(download, signatures, trustedKeys) {
  // Keep the exact bytes being verified private until acceptance.
  const payload = new Uint8Array(download);
  const ok = await verifyArtifact({
    algorithm: 'ML-DSA-65',
    publicKey: trustedKeys.mlDsa,
    ed25519PublicKey: trustedKeys.ed25519,
    payloadType: 'application/vnd.example.release.v1',
    payload,
    signatures
  });
  if (!ok) throw new Error('Release verification failed');
  return payload;
}
```

Run [the working example](examples/release.js) with `node examples/release.js` in this repository. It signs a short release record with two ephemeral keys, accepts the original and rejects a one-byte edit. Real clients need a separate trusted channel for public keys.

### How to use existing DSSE signatures

1. Decode the envelope body and each signature to a Uint8Array using your protocol's strict decoder. Reject ambiguous envelopes and enforce size limits before decoding.
2. Require the envelope type to equal your configured type. Compare the body with the exact bytes you intend to use. Pass those bytes as `payload`. Ignore untrusted key IDs when selecting trust anchors.
3. Pass exactly two raw signatures in either order. Both must cover [DSSEv1 pre-authentication encoding](https://github.com/dsse-lf/dsse/blob/master/protocol.md) of the same type and bytes, with pure Ed25519 and pure ML-DSA with empty context. The signatures have distinct lengths. A signature over unframed bytes will fail.
4. Await a true result before consuming the bytes. For signed manifests, also check the artifact digest, identity, expiry and minimum version yourself. Two signatures do not prevent replay.

This is a strict detached profile. The library does not parse JSON, choose keys from the envelope or support threshold policies. Payload types must contain only visible ASCII without spaces. Verification buffers the framed message in memory. For large downloads, use a bounded signed manifest and verify its digest against the downloaded file.

## Check a raw signature

```js
import { verifySignature } from '@pqblocks/post-quantum-verify';

const ok = await verifySignature({
  algorithm: 'ML-DSA-65', publicKey, message, signature,
  context: new Uint8Array() // Optional. Use the exact bytes supplied to the signer.
});
if (!ok) throw new Error('Invalid signature');
```

All binary fields accept Uint8Array, including Node Buffer. The context is 0–255 bytes. Pass raw public keys, without DER or PEM wrappers. Only the pure external [FIPS 204](https://csrc.nist.gov/pubs/fips/204/final) interface is supported.

| Algorithm | Public key bytes | Signature bytes |
|---|---:|---:|
| ML-DSA-44 | 1,312 | 2,420 |
| ML-DSA-65 | 1,952 | 3,309 |
| ML-DSA-87 | 2,592 | 4,627 |
| Ed25519, dual only | 32 | 64 |

Both functions return `Promise<boolean>`. Invalid signatures, stripped pairs and wrong signature lengths yield false. Invalid pins, malformed argument types and provider failures can reject the promise. **Reject on exceptions and on any result other than true.** Always await the promise.

## Evidence and development

```sh
npm ci
npm test
npm run types
npx playwright install chromium
npm run browser
npm run bench
```

Tests include all 45 external pure cases from [NIST sample set 42](tests/fixtures/NOTICE.md), plus mutation, signature stripping, order and type checks. Browser tests use Chromium. Other browser engines have not been verified here. [Benchmarks](BENCHMARKS.md) include both code paths. Read [security limits](SECURITY.md) before adoption. No independent audit or certification is claimed.

Apache-2.0. The [NIST fixtures](tests/fixtures/NOTICE.md) carry their own terms.


## Reference

[Use cases](USE_CASES.md) · [Security notes](SECURITY_NOTES.md) · [Testing](TESTING.md) · [Verification report](VERIFICATION_REPORT.md) · [Evidence](EVIDENCE.md) · [Change history](CHANGELOG.md) · [Contributor guide](AGENTS.md)
