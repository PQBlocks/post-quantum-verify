import test from 'node:test';
import assert from 'node:assert/strict';
import sample from '../examples/signature-lab/fixture.json' with { type: 'json' };
import { verifySignature } from '../src/portable.js';

test('lab fixture accepts the signed release and rejects edits', async () => {
  const check = message => verifySignature({
    algorithm: sample.algorithm,
    publicKey: Buffer.from(sample.publicKey, 'base64'),
    signature: Buffer.from(sample.signature, 'base64'),
    message: new TextEncoder().encode(message)
  });
  assert.equal(await check(sample.message), true);
  for (const changed of ['release=1.0.1', sample.message + ' ', '', 'release=1.0.０']) {
    assert.equal(await check(changed), false);
  }
});
