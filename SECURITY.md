# Security boundary

This initial release verifies signatures under caller-supplied, independently authenticated public keys. Validate the provenance and suitability of those keys at enrollment. The application owns revocation, rotation, freshness, artifact identity and policy. Verification does not establish certificate trust, transparency log inclusion, FIPS module validation or signer authorization.

Never take pins, algorithm policy or the expected payload type directly from a download. Supply ordinary, stable byte arrays. The verifier copies bytes before asynchronous operations, but it cannot protect shared memory against concurrent writers or prevent an application from subsequently using a different file. Do not use shared buffers. Limit input size and request rate before verification. The portable path runs ML-DSA on the calling thread.

The native path depends on runtime WebCrypto support and configuration. A runtime can reject unsupported algorithms. Fail closed and do not retry a rejected dual signature as a single signature. Neither backend has been independently audited as part of this project.

For private reports email contact@pqblocks.org with the package and runtime versions, a minimal reproduction using disposable keys and the expected and actual decisions. Do not send secrets.
