import { cpus } from 'node:os';
import { performance } from 'node:perf_hooks';
import * as native from './src/index.js';
import * as portable from './src/portable.js';

const { subtle } = crypto;
const payloadType = 'application/vnd.example.release.v1';
const payload = new Uint8Array(4096);
const prefix = Buffer.from(`DSSEv1 ${payloadType.length} ${payloadType} ${payload.length} `);
const frame = Buffer.concat([prefix, payload]);
const ed = await subtle.generateKey('Ed25519', false, ['sign', 'verify']);
const ed25519PublicKey = new Uint8Array(await subtle.exportKey('raw', ed.publicKey));
const sign = async (key, data) => new Uint8Array(await subtle.sign(key.algorithm, key, data));
const edSig = await sign(ed.privateKey, frame);
console.log(process.version, process.versions.openssl, process.platform, process.arch, cpus()[0].model);
console.log('| ML-DSA | Backend | Operation | p50 ms | p95 ms |');
console.log('|---|---|---|---:|---:|');
for (const algorithm of ['ML-DSA-44','ML-DSA-65','ML-DSA-87']) {
  const pq = await subtle.generateKey(algorithm, false, ['sign', 'verify']);
  const publicKey = new Uint8Array(await subtle.exportKey('raw-public', pq.publicKey));
  const signature = await sign(pq.privateKey, payload);
  const signatures = [await sign(pq.privateKey, frame), edSig];
  for (const [name, api] of Object.entries({native, portable})) {
    const operations = {
      raw: () => api.verifySignature({ algorithm, publicKey, message: payload, signature }),
      dual: () => api.verifyArtifact({ algorithm, publicKey, payloadType, payload, ed25519PublicKey, signatures })
    };
    for (const [operation, run] of Object.entries(operations)) {
      const times = [];
      for (let i = -30; i < 300; i++) {
        const start = performance.now();
        if (await run() !== true) throw Error('Invalid benchmark fixture');
        if (i >= 0) times.push(performance.now() - start);
      }
      times.sort((a, b) => a - b);
      console.log(`| ${algorithm} | ${name} | ${operation} | ${times[149].toFixed(3)} | ${times[284].toFixed(3)} |`);
    }
  }
}
console.log('Peak process RSS (KiB):', process.resourceUsage().maxRSS);
