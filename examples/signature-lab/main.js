import { verifySignature } from '@pqblocks/post-quantum-verify/portable';
import fixture from './fixture.json';

const decode = value => Uint8Array.from(atob(value), c => c.charCodeAt(0));
const publicKey = decode(fixture.publicKey);
const signature = decode(fixture.signature);
const encoder = new TextEncoder();
const original = encoder.encode(fixture.message);
const input = document.querySelector('#message');
const result = document.querySelector('output');
const details = document.querySelector('#details');
const bytes = document.querySelector('#bytes');
let revision = 0;

async function update() {
  const current = ++revision;
  const message = encoder.encode(input.value);
  bytes.replaceChildren();
  for (let i = 0; i < Math.max(original.length, message.length); i++) {
    const node = document.createElement(message[i] === original[i] ? 'span' : 'mark');
    node.textContent = message[i]?.toString(16).padStart(2,'0') ?? '––';
    bytes.append(node, ' ');
  }
  details.textContent = message.length + ' message bytes · ' + signature.length + ' signature bytes';
  result.textContent = 'Checking…';
  delete result.dataset.valid;
  try {
    const valid = await verifySignature({ algorithm: fixture.algorithm, publicKey, message, signature });
    if (current !== revision) return;
    result.dataset.valid = String(valid);
    result.textContent = valid ? 'Signature verified' : 'Signature does not match';
  } catch {
    if (current === revision) result.textContent = 'Verification unavailable. Try reloading the example.';
  }
}

input.addEventListener('input', update);
function setMessage(text) { input.value = text; update(); }
document.querySelector('#edit').onclick = () => setMessage('release=1.0.1');
document.querySelector('#reset').onclick = () => setMessage(fixture.message);
setMessage(fixture.message);
