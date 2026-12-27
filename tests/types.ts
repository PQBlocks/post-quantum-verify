import { verifySignature, verifyArtifact } from '@pqblocks/post-quantum-verify'
import * as portable from '@pqblocks/post-quantum-verify/portable'

const bytes = new Uint8Array(0)
const algorithm = 'ML-DSA-65' as const
const raw = { algorithm, publicKey: bytes, signature: bytes, message: bytes }
const artifact = {
  algorithm, publicKey: bytes, ed25519PublicKey: bytes,
  signatures: [bytes, bytes] as const,
  payloadType: 'application/vnd.pqblocks.test.v1+bin', payload: bytes
}

const results: Promise<boolean>[] = [
  verifySignature(raw), portable.verifySignature({ ...raw, context: bytes }),
  verifyArtifact(artifact), portable.verifyArtifact(artifact)
]

// @ts-expect-error A key encapsulation algorithm cannot verify a signature.
verifySignature({ ...raw, algorithm: 'ML-KEM-768' })
// @ts-expect-error The caller must supply the exact bytes.
portable.verifySignature({ ...raw, message: 'hello' })
// @ts-expect-error Both pinned keys are required.
verifyArtifact({ ...artifact, ed25519PublicKey: undefined })
// @ts-expect-error A one-signature artifact is outside the dual-signature profile.
portable.verifyArtifact({ ...artifact, signatures: [bytes] })
