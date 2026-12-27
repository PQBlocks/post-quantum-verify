# Evidence and boundaries

| Question | Primary reference | What to inspect |
|---|---|---|
| Which ML-DSA inputs are accepted? | [FIPS 204](https://csrc.nist.gov/pubs/fips/204/final), Table 2 and Algorithm 3 | [Key lengths, signature lengths and context checks](src/core.js) |
| Where do expected decisions come from? | [NIST ACVP sample files at the pinned revision](https://github.com/usnistgov/ACVP-Server/tree/3adf0837732eab0f801b387692b2db2166687208/gen-val/json-files/ML-DSA-sigVer-FIPS204) | [Digests and selection](tests/fixtures/NOTICE.md), [extraction](tests/extract-vectors.js) |
| How is the payload type authenticated? | [DSSE protocol](https://github.com/secure-systems-lab/dsse/blob/master/protocol.md) | The verifier builds DSSEv1 pre-authentication encoding. The [browser test](tests/browser.js) constructs a reference frame independently. |
| How is the second signature checked? | [RFC 8032, section 5.1.7](https://www.rfc-editor.org/rfc/rfc8032#section-5.1.7) | The dual policy requires Ed25519 over the same bytes as ML-DSA. The two-signature requirement is a PQBlocks policy. |
| Which provider runs? | [Node WebCrypto](https://nodejs.org/api/webcrypto.html) and [Noble](https://github.com/paulmillr/noble-post-quantum) | [Native entry](src/index.js) and [portable entry](src/portable.js) |
| How was the release distributed? | [GitHub release](https://github.com/PQBlocks/post-quantum-verify/releases/tag/v0.1.0) and [npm version](https://www.npmjs.com/package/@pqblocks/post-quantum-verify/v/0.1.0) | Read the archive comparison below. |

## Release archive

The npm and GitHub archives for 0.1.0 had the same SHA-256 digest on 27 December 2026. To reproduce on Linux in an empty directory, run the following commands.

```sh
npm pack @pqblocks/post-quantum-verify@0.1.0
echo '498a7d3afd50cdea753be94a489bfba145385282daad8cd74c59612a5ca9b9b1  pqblocks-post-quantum-verify-0.1.0.tgz' | sha256sum -c -
```

Digest equality identifies matching bytes. Authentication of the publisher requires separate trust evidence. Repository documentation can change after publication. The digest applies only to the published archive.
