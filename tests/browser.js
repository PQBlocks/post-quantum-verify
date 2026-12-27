import assert from 'node:assert/strict'
import { once } from 'node:events'
import { createServer } from 'node:http'
import { build } from 'esbuild'
import { chromium } from 'playwright'
import vectors from './fixtures/sigver.json' with { type: 'json' }

// Generate a dual-signed binary payload independently of the library's DSSE encoder.
const payload = Buffer.from([0, 0xff, 0x20, 0x00])
const payloadType = 'application/vnd.pqblocks.test.v1+bin'
const pae = Buffer.concat([Buffer.from('DSSEv1 36 application/vnd.pqblocks.test.v1+bin 4 '), payload])
async function sign(name, format) {
  const pair = await crypto.subtle.generateKey(name, true, ['sign', 'verify'])
  const publicKey = await crypto.subtle.exportKey(format, pair.publicKey)
  const signature = await crypto.subtle.sign(name, pair.privateKey, pae)
  return { pk: [...new Uint8Array(publicKey)], sig: [...new Uint8Array(signature)] }
}
const algorithm = 'ML-DSA-65'
const pq = await sign(algorithm, 'raw-public')
const ed = await sign('Ed25519', 'raw')

const bundle = await build({
  stdin: {
    contents: `
      import * as native from '@pqblocks/post-quantum-verify'
      import * as portable from '@pqblocks/post-quantum-verify/portable'
      window.backends = { native, portable }
    `,
    resolveDir: process.cwd()
  },
  platform: 'browser', bundle: true, write: false
})
const server = createServer((_, res) => res.end('<!doctype html><title>Verification</title>'))
server.listen(0, '127.0.0.1')
await once(server, 'listening')
let browser
try {
  browser = await chromium.launch({ executablePath: process.env.CHROME_PATH })
  const page = await browser.newPage()
  await page.goto(`http://127.0.0.1:${server.address().port}/`)
  await page.addScriptTag({ content: bundle.outputFiles[0].text })
  for (const backend of ['portable', 'native']) {
    const results = await page.evaluate(async ({ backend, vectors, algorithm, payloadType, bytes, ed, pq }) => {
      const api = window.backends[backend]
      const hex = s => Uint8Array.from(s.match(/../g) ?? [], x => parseInt(x, 16))
      const raw = await Promise.all(vectors.map(v => api.verifySignature({
        algorithm: v.parameterSet, publicKey: hex(v.pk), message: hex(v.message),
        context: hex(v.context), signature: hex(v.signature)
      })))
      const input = {
        algorithm, publicKey: new Uint8Array(pq.pk), ed25519PublicKey: new Uint8Array(ed.pk),
        signatures: [new Uint8Array(ed.sig), new Uint8Array(pq.sig)],
        payloadType, payload: new Uint8Array(bytes)
      }
      const valid = await api.verifyArtifact(input)
      input.signatures[0][0] ^= 1
      const badEd = await api.verifyArtifact(input)
      input.signatures[0][0] ^= 1
      input.signatures[1][0] ^= 1
      const badPq = await api.verifyArtifact(input)
      return { raw, valid, badEd, badPq }
    }, { backend, vectors, algorithm, payloadType, bytes: [...payload], ed, pq })
    assert.deepEqual(results.raw, vectors.map(v => v.testPassed))
    assert.equal(results.valid, true)
    assert.equal(results.badEd, false)
    assert.equal(results.badPq, false)
    console.log(`Chromium ${browser.version()} ${backend} passed ${vectors.length} ACVP cases and 3 dual-signature checks.`)
  }
} finally {
  server.close()
  await browser?.close()
}
