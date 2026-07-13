// Encrypts the page's own content the way the app encrypts a vault:
//   PIN --PBKDF2(200k, SHA-256)--> key --AES-256-GCM--> ciphertext
// Output is what index.html fetches and decrypts in the browser via WebCrypto.
// Run: node build.js
const { webcrypto, randomBytes } = require('crypto');
const { subtle } = webcrypto;
const { readFileSync, writeFileSync } = require('fs');

const ITER = 200_000;

async function seal(pin, plaintext) {
  const salt = randomBytes(16);
  const iv = randomBytes(12);
  const base = await subtle.importKey('raw', Buffer.from(pin), 'PBKDF2', false, ['deriveKey']);
  const key = await subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: ITER, hash: 'SHA-256' },
    base, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
  const ct = await subtle.encrypt({ name: 'AES-GCM', iv }, key, Buffer.from(plaintext, 'utf8'));
  const b64 = (b) => Buffer.from(b).toString('base64');
  return JSON.stringify({ v: 1, iter: ITER, salt: b64(salt), iv: b64(iv), ct: b64(ct) });
}

(async () => {
  for (const [pin, src, out] of [['4021', 'content.html', 'vault.enc'], ['0000', 'decoy.html', 'decoy.enc']]) {
    writeFileSync(out, await seal(pin, readFileSync(src, 'utf8')));
    console.log(`${src} -> ${out} (pin ${pin})`);
  }
})();
