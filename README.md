# Bcrypt-PBKDF-WASM

This library provides bcrypt PBKDF for OpenSSH keys in browsers, Bun, Deno and Node.js. It runs the RustCrypto `bcrypt-pbkdf` crate in WebAssembly.

```ts
import { bcryptPbkdf } from "@rabbit-company/bcrypt-pbkdf";

const salt = crypto.getRandomValues(new Uint8Array(16));
const keyAndIv = await bcryptPbkdf("passphrase", salt, 32, 48);
// First 32 bytes: AES-256 key. Last 16 bytes: IV.
```

The function derives key material for encryption. It does not encrypt data or implement the bcrypt password hash used for account passwords. Store the salt and round count with the encrypted data. Clear the returned key material after use.

## Building

```bash
bun install --frozen-lockfile
bun run build-rust
bun run build
bun run typecheck
bun test
```

`build-rust` needs the `wasm32-unknown-unknown` Rust target and `wasm-pack`.
