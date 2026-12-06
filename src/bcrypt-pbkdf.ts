/**
 * bcrypt PBKDF for OpenSSH keys, compiled from RustCrypto to WebAssembly.
 *
 * Use this to derive a cipher key and IV for an OpenSSH private key. This is
 * bcrypt PBKDF, not the bcrypt password hash used for account passwords. The
 * WebAssembly module is embedded, so no separate file or network request is
 * needed at runtime.
 *
 * @example
 * ```ts
 * import { bcryptPbkdf } from "@rabbit-company/bcrypt-pbkdf";
 *
 * const salt = crypto.getRandomValues(new Uint8Array(16));
 * const keyAndIv = await bcryptPbkdf("my passphrase", salt, 32, 48);
 * const key = keyAndIv.subarray(0, 32);
 * const iv = keyAndIv.subarray(32);
 * // Use the key and IV, then clear keyAndIv when finished.
 * keyAndIv.fill(0);
 * ```
 *
 * @module
 */
import init, { derive } from "./bcrypt_pbkdf_wasm.js";
import wasm from "./bcrypt_pbkdf_wasm_base64.ts";

let loading: Promise<unknown> | null = null;

function load(): Promise<unknown> {
	loading ??= init({ module_or_path: Uint8Array.from(atob(wasm), (character) => character.charCodeAt(0)) }).catch((error) => {
		loading = null;
		throw error;
	});
	return loading;
}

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
export async function bcryptPbkdf(password: string | Uint8Array, salt: Uint8Array, rounds: number, length: number): Promise<Uint8Array> {
	const passwordBytes = typeof password === "string" ? new TextEncoder().encode(password) : password;
	try {
		if (
			!passwordBytes.length ||
			!salt.length ||
			!Number.isInteger(rounds) ||
			rounds < 1 ||
			rounds > 1_048_576 ||
			!Number.isInteger(length) ||
			length < 1 ||
			length > 1024
		)
			throw new Error("invalid bcrypt PBKDF parameters");
		await load();
		return derive(passwordBytes, salt, rounds, length);
	} catch (error) {
		throw error instanceof Error ? error : new Error(typeof error === "string" ? error : "bcrypt PBKDF failed");
	} finally {
		if (typeof password === "string") passwordBytes.fill(0);
	}
}

/** The default export is the same derivation function as {@link bcryptPbkdf}. */
export default bcryptPbkdf;
