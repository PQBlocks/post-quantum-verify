# Integration guide

## A package updater accepting two signatures

A desktop updater is moving from Ed25519 to ML-DSA. Provision the two trusted public keys, ML-DSA parameter set and release media type through the updater's existing trust channel. Have both publishers sign the same DSSEv1 frame. Give `verifyArtifact` the original payload and both decoded signatures.

Before applying the update, check the product, release channel, minimum acceptable version and expiry inside the verified manifest. Hash the exact file to be installed and compare it with the signed digest. A correctly signed older manifest can still be a rollback. Exercise the failure path by removing either signature. See the [working example](examples/release.js).

## A browser checking a signed document

A browser application receives a document with a detached ML-DSA signature. Use `verifySignature` with a pinned public key and the agreed context. Preserve the original encoding, line endings and byte order. Perform verification before rendering content. A single newline introduced while copying the document changes the signed bytes.

For a browser without native ML-DSA, bundle the portable entry explicitly. If large documents block interaction, transfer a private buffer to a worker and cap its size. Never accept a provider error as a successful verification.

## A CI job validating a release manifest

Keep trusted keys in protected configuration outside the pull request. Download the manifest and signatures into a temporary directory, enforce size limits and verify before parsing the manifest or running build hooks. Fail the job on a false result or exception. Log the selected policy, build ID and outcome. Avoid logging the full payload.

A deployment requiring X.509 trust chains or a transparency log also needs a separate validation step. This API verifies raw signatures under pinned keys. See [security notes](SECURITY_NOTES.md).
