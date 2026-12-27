// Raw public key and signature sizes in bytes, FIPS 204 Table 2.
const sizes = new Map([
  ['ML-DSA-44', [1312, 2420]],
  ['ML-DSA-65', [1952, 3309]],
  ['ML-DSA-87', [2592, 4627]]
]);

function bytes(value) {
  if (!(value instanceof Uint8Array)) throw new TypeError('Expected Uint8Array');
  return value;
}

function pin(value, length) {
  if (bytes(value).length !== length) throw new RangeError('Incorrect public key length');
  return new Uint8Array(value);
}

function parameters(algorithm) {
  const pair = sizes.get(algorithm);
  if (!pair) throw new TypeError('Expected ML-DSA-44, ML-DSA-65 or ML-DSA-87');
  return pair;
}

// DSSEv1 PAE. Restrict payload types to visible ASCII so character and byte counts agree.
function frame(type, payload) {
  if (typeof type !== 'string' || !/^[!-~]+$/.test(type)) {
    throw new TypeError('Expected a nonempty printable ASCII type without spaces');
  }
  const prefix = new TextEncoder().encode('DSSEv1 ' + type.length + ' ' + type + ' ' + payload.length + ' ');
  const out = new Uint8Array(prefix.length + payload.length);
  out.set(prefix);
  out.set(payload, prefix.length);
  return out;
}

export function verifier(check) {
  async function verifySignature({algorithm, publicKey, signature, message, context = new Uint8Array()}) {
    const [keySize, sigSize] = parameters(algorithm);
    const key = pin(publicKey, keySize);
    if (bytes(context).length > 255) throw new RangeError('ML-DSA context exceeds 255 bytes');
    if (bytes(signature).length !== sigSize) return false;
    return check(algorithm, key, new Uint8Array(signature), new Uint8Array(bytes(message)), new Uint8Array(context));
  }

  async function verifyArtifact({algorithm, publicKey, ed25519PublicKey, signatures, payloadType, payload}) {
    const [keySize, sigSize] = parameters(algorithm);
    const pq = pin(publicKey, keySize);
    const ed = pin(ed25519PublicKey, 32);
    if (!Array.isArray(signatures) || signatures.length !== 2) return false;
    let [a, b] = signatures;
    if (bytes(a).length === 64) [a, b] = [b, a];
    if (bytes(a).length !== sigSize || bytes(b).length !== 64) return false;

    // Snapshot mutable buffers before the first await, including Node Buffers.
    const message = frame(payloadType, bytes(payload));
    const pqSig = new Uint8Array(a);
    const edSig = new Uint8Array(b);
    const key = await crypto.subtle.importKey('raw', ed, 'Ed25519', false, ['verify']);
    if (!await crypto.subtle.verify('Ed25519', key, edSig, message)) return false;
    return check(algorithm, pq, pqSig, message, new Uint8Array());
  }
  return { verifySignature, verifyArtifact };
}
