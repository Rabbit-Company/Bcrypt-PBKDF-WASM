/** bcrypt PBKDF for OpenSSH keys, compiled from RustCrypto to WebAssembly. @module */
/**
 * Derive bytes from a passphrase using OpenSSH's bcrypt PBKDF.
 *
 * Each call derives new bytes from the supplied salt and round count. Use a
 * fresh, random salt when protecting a new private key. The returned bytes
 * contain key material and should be cleared with `fill(0)` after use.
 *
 * @param password - A passphrase as UTF-8 text or raw bytes. Must not be empty.
 * @param salt - Nonempty salt bytes. OpenSSH uses 16 random bytes.
 * @param rounds - Work factor from 1 to 1,048,576. OpenSSH's default is 32.
 * @param length - Number of bytes to derive, from 1 to 1,024. Use 48 for an AES-256 key and 16-byte IV.
 * @returns The derived bytes. Rejects if the parameters are invalid or WebAssembly cannot run.
 *
 * @example
 * ```ts
 * const salt = crypto.getRandomValues(new Uint8Array(16));
 * const material = await bcryptPbkdf("my passphrase", salt, 32, 48);
 * try {
 *   // Use material.subarray(0, 32) as the key and material.subarray(32) as the IV.
 * } finally {
 *   material.fill(0);
 * }
 * ```
 */
export declare function bcryptPbkdf(password: string | Uint8Array, salt: Uint8Array, rounds: number, length: number): Promise<Uint8Array>;

/** The default export is the same derivation function as bcryptPbkdf. */
export {
	bcryptPbkdf as default,
};

export {};
