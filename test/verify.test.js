import { test } from 'node:test';
import assert from 'node:assert/strict';
import vectors from './fixtures/sigver.json' with { type: 'json' };
import * as native from '../src/index.js';
import * as portable from '../src/portable.js';

const hex = x => Buffer.from(x, 'hex');
const bytes = x => Buffer.from(x, 'utf8');
const changed = x => { const y = Uint8Array.from(x); y[0] ^= 1; return y; };
const { subtle } = crypto;
const payload = bytes('release');
const algorithm = 'ML-DSA-65';
const payloadType = 'application/octet-stream';
const frame = bytes('DSSEv1 24 application/octet-stream 7 release');
const pq = await subtle.generateKey(algorithm, true, ['sign', 'verify']);
const ed = await subtle.generateKey('Ed25519', true, ['sign', 'verify']);
const sign = async (key, data) => new Uint8Array(await subtle.sign(key.algorithm, key, data));
const artifact = {
  algorithm, payloadType, payload,
  publicKey: new Uint8Array(await subtle.exportKey('raw-public', pq.publicKey)),
  ed25519PublicKey: new Uint8Array(await subtle.exportKey('raw', ed.publicKey)),
  signatures: [await sign(pq.privateKey, frame), await sign(ed.privateKey, frame)]
};

for (const [label, {verifySignature, verifyArtifact}] of Object.entries({native, portable})) {
  for (const v of vectors) {
    test(label + ' ACVP ' + v.parameterSet + ' tcId ' + v.tcId, async () => {
      const input = {algorithm:v.parameterSet, publicKey:hex(v.pk), message:hex(v.message),
        signature:hex(v.signature), context:hex(v.context)};
      assert.equal(await verifySignature(input), v.testPassed);
      if (!v.testPassed) return;
      for (const k of ['signature', 'publicKey', 'message', 'context']) {
        assert.equal(await verifySignature({...input, [k]:input[k].length ? changed(input[k]) : bytes('x')}), false, k);
      }
      assert.equal(await verifySignature({...input, signature:input.signature.subarray(1)}), false);
      await assert.rejects(verifySignature({...input, context:new Uint8Array(256)}), RangeError);
      await assert.rejects(verifySignature({...input, algorithm:'toString'}), TypeError);
      await assert.rejects(verifySignature({...input, message:'x'}), TypeError);
    });
  }

  test(label + ' requires both signatures over identical DSSE bytes', async () => {
    const [a,b] = artifact.signatures;
    const verify = args => verifyArtifact({...artifact, ...args});
    assert.equal(await verify({}), true);
    assert.equal(await verify({signatures:[b,a]}), true);
    for (const signatures of [[a],[b],[],[a,b,a],[a,a],[b,b],[changed(a),b],[a,changed(b)],
      [await sign(pq.privateKey, payload),b],[a,await sign(ed.privateKey,payload)]]) {
      assert.equal(await verify({signatures}), false);
    }
    for (const key of ['publicKey','ed25519PublicKey','payload']) {
      assert.equal(await verify({[key]: changed(artifact[key])}), false);
    }
    assert.equal(await verify({payloadType:'text/plain'}), false);
    await assert.rejects(verify({payloadType:''}), TypeError);
    await assert.rejects(verify({algorithm:'ML-DSA-99'}), TypeError);
    await assert.rejects(verify({publicKey:new Uint8Array(1)}), RangeError);
  });

  test(label + ' snapshots inputs before asynchronous verification', async () => {
    const copy = structuredClone(artifact);
    const decision = verifyArtifact(copy);
    for (const x of [copy.publicKey,copy.ed25519PublicKey,copy.payload,...copy.signatures]) x.fill(0);
    assert.equal(await decision, true);
  });
}
