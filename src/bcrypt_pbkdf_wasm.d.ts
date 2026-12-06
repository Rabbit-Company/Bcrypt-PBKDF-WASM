/* tslint:disable */
/* eslint-disable */

/**
 * OpenSSH's bcrypt PBKDF, which is distinct from the bcrypt password hash.
 */
export function derive(password: Uint8Array | number[], salt: Uint8Array | number[], rounds: number, length: number): Uint8Array;

/** Input accepted by the asynchronous WebAssembly initializer. */
export type InitInput = RequestInfo | URL | Response | BufferSource | WebAssembly.Module;

/** Low-level exports of the initialized WebAssembly module. */
export interface InitOutput {
    /** Memory shared with the generated JavaScript bindings. */
    readonly memory: WebAssembly.Memory;
    /** Raw bcrypt PBKDF export used by the JavaScript wrapper. */
    readonly derive: (a: number, b: number, c: number, d: number, e: number, f: number) => [number, number, number, number];
    /** References used by wasm-bindgen for JavaScript values. */
    readonly __wbindgen_externrefs: WebAssembly.Table;
    /** Allocates memory for values passed into WebAssembly. */
    readonly __wbindgen_malloc: (a: number, b: number) => number;
    /** Releases WebAssembly memory after use. */
    readonly __wbindgen_free: (a: number, b: number, c: number) => void;
    /** Releases a JavaScript reference from the WebAssembly table. */
    readonly __externref_table_dealloc: (a: number) => void;
    /** Initializes wasm-bindgen runtime state. */
    readonly __wbindgen_start: () => void;
}

/** Input accepted by the synchronous WebAssembly initializer. */
export type SyncInitInput = BufferSource | WebAssembly.Module;

/**
 * Instantiates the given `module`, which can either be bytes or
 * a precompiled `WebAssembly.Module`.
 *
 * @param {{ module: SyncInitInput }} module - Passing `SyncInitInput` directly is deprecated.
 *
 * @returns {InitOutput}
 */
export function initSync(module: { module: SyncInitInput } | SyncInitInput): InitOutput;

/**
 * If `module_or_path` is {RequestInfo} or {URL}, makes a request and
 * for everything else, calls `WebAssembly.instantiate` directly.
 *
 * @param {{ module_or_path: InitInput | Promise<InitInput> }} module_or_path - Passing `InitInput` directly is deprecated.
 *
 * @returns {Promise<InitOutput>}
 */
export default function __wbg_init (module_or_path?: { module_or_path: InitInput | Promise<InitInput> } | InitInput | Promise<InitInput>): Promise<InitOutput>;
