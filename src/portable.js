import { ml_dsa44, ml_dsa65, ml_dsa87 } from '@noble/post-quantum/ml-dsa.js';
import { verifier } from './core.js';

const implementations = { 'ML-DSA-44': ml_dsa44, 'ML-DSA-65': ml_dsa65, 'ML-DSA-87': ml_dsa87 };

export const { verifySignature, verifyArtifact } = verifier(
  (name, publicKey, signature, message, context) =>
    implementations[name].verify(signature, message, publicKey, { context })
);
