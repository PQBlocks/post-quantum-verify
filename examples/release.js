// A publisher signs the DSSEv1 encoding. The client separately pins both public keys.
import { verifyArtifact } from '@pqblocks/post-quantum-verify';
import assert from 'node:assert/strict';

const { subtle } = crypto;
const algorithm = 'ML-DSA-65';
const payloadType = 'application/vnd.example.release.v1';
const payload = new TextEncoder().encode('version=1.2.3\n');
const header = new TextEncoder().encode(`DSSEv1 ${payloadType.length} ${payloadType} ${payload.length} `);
const framed = new Uint8Array([...header, ...payload]);

async function publish(name, format) {
  const keys = await subtle.generateKey(name, false, ['sign', 'verify']);
  const publicKey = new Uint8Array(await subtle.exportKey(format, keys.publicKey));
  const signature = new Uint8Array(await subtle.sign(name, keys.privateKey, framed));
  return { publicKey, signature };
}
const pq = await publish(algorithm, 'raw-public');
const ed = await publish('Ed25519', 'raw');
const pins = { algorithm, payloadType, publicKey: pq.publicKey, ed25519PublicKey: ed.publicKey };
const signatures = [pq.signature, ed.signature];

assert.equal(await verifyArtifact({ ...pins, payload, signatures }), true);
payload[0] ^= 1;
assert.equal(await verifyArtifact({ ...pins, payload, signatures }), false);
console.log('Original accepted. Modified release rejected.');
