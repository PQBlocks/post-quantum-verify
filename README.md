# PQBlocks Post-Quantum Verify

Check a detached ML-DSA signature or require **both Ed25519 and ML-DSA** before accepting a release. The caller pins the keys and the expected payload type. A missing second signature fails even when the first one is valid.

ES modules with TypeScript declarations. The default entry uses WebCrypto with zero runtime dependencies. The optional portable entry uses Noble for ML-DSA. Neither entry makes network requests.

## Install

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

Tests include all 45 external pure cases from [NIST sample set 42](test/fixtures/NOTICE.md), plus mutation, signature stripping, order and type checks. Browser tests use Chromium. Other browser engines have not been verified here. [Benchmarks](BENCHMARKS.md) include both code paths. Read [security limits](SECURITY.md) before adoption. No independent audit or certification is claimed.

Apache-2.0. The [NIST fixtures](test/fixtures/NOTICE.md) carry their own terms.
