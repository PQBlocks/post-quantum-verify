import { verifier } from './core.js';

async function webcrypto(name, publicKey, signature, message, context) {
  const key = await crypto.subtle.importKey('raw-public', publicKey, name, false, ['verify']);
  return crypto.subtle.verify({ name, context }, key, signature, message);
}

export const { verifySignature, verifyArtifact } = verifier(webcrypto);
