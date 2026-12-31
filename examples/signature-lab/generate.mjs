// Regenerate the demonstration vector with Node.js 24.7+. The private key is never exported.
import { writeFileSync } from 'node:fs';
const algorithm = 'ML-DSA-65';
const message = 'release=1.0.0';
const pair = await crypto.subtle.generateKey(algorithm, false, ['sign', 'verify']);
const bytes = new TextEncoder().encode(message);
const signature = await crypto.subtle.sign(algorithm, pair.privateKey, bytes);
const publicKey = await crypto.subtle.exportKey('raw-public', pair.publicKey);
const base64 = buffer => Buffer.from(buffer).toString('base64');
writeFileSync(new URL('fixture.json',import.meta.url),JSON.stringify({
  algorithm, message, publicKey: base64(publicKey), signature: base64(signature)
},null,2)+'\n');
