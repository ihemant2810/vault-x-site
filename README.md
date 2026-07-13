# vault-x-site

Landing page for **Vault X** (offline Windows file vault). Contains no app source — site only.

The page is genuinely encrypted: `content.html` and `decoy.html` are sealed with
`PBKDF2-SHA256(200k) → AES-256-GCM` into `vault.enc` / `decoy.enc`, and the browser
decrypts them with WebCrypto after the demo PIN (`4021`, or decoy `0000`) is entered.

Edit the copy, then reseal:

```
node build.js     # content.html -> vault.enc, decoy.html -> decoy.enc
```

Push to `main`; GitHub Pages serves the root.
