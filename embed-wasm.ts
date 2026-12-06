const wasm = await Bun.file("./pkg/bcrypt_pbkdf_wasm_bg.wasm").bytes();
const glue = await Bun.file("./pkg/bcrypt_pbkdf_wasm.js").text();
const begin = glue.indexOf("export function derive(");
const end = glue.indexOf("\nfunction __wbg_get_imports()", begin);
if (begin < 0 || end < 0) throw new Error("Unexpected wasm-bindgen output: derive wrapper changed");
// wasm-bindgen does not clear borrowed input slices or the returned Vec before freeing them.
const secureDerive = `export function derive(password, salt, rounds, length) {
    let ptr0, len0, ptr1, len1, outPtr, outLen, called = false;
    try {
        ptr0 = passArray8ToWasm0(password, wasm.__wbindgen_malloc);
        len0 = WASM_VECTOR_LEN;
        ptr1 = passArray8ToWasm0(salt, wasm.__wbindgen_malloc);
        len1 = WASM_VECTOR_LEN;
        called = true;
        const ret = wasm.derive(ptr0, len0, ptr1, len1, +rounds, +length);
        if (ret[3]) throw takeFromExternrefTable0(ret[2]);
        outPtr = ret[0];
        outLen = ret[1];
        return getArrayU8FromWasm0(outPtr, outLen).slice();
    } finally {
        wipeAndFree(outPtr, outLen);
        if (called) {
            wipe(ptr1, len1);
            wipe(ptr0, len0);
        } else {
            wipeAndFree(ptr1, len1);
            wipeAndFree(ptr0, len0);
        }
    }
}
function wipeAndFree(ptr, len) {
    if (ptr === undefined || len === undefined) return;
    wipe(ptr, len);
    wasm.__wbindgen_free(ptr, len, 1);
}
function wipe(ptr, len) {
    if (ptr === undefined || len === undefined) return;
    getUint8ArrayMemory0().fill(0, ptr, ptr + len);
}
`;
const secureGlue = glue.slice(0, begin) + secureDerive + glue.slice(end);
const typed = secureGlue.includes("@ts-self-types") ? secureGlue : `/* @ts-self-types="./bcrypt_pbkdf_wasm.d.ts" */\n${secureGlue}`;

let declarations = await Bun.file("./pkg/bcrypt_pbkdf_wasm.d.ts").text();
const annotations = new Map([
	["export type InitInput", "/** Input accepted by the asynchronous WebAssembly initializer. */\n"],
	["export interface InitOutput", "/** Low-level exports of the initialized WebAssembly module. */\n"],
	["    readonly memory:", "    /** Memory shared with the generated JavaScript bindings. */\n"],
	["    readonly derive:", "    /** Raw bcrypt PBKDF export used by the JavaScript wrapper. */\n"],
	["    readonly __wbindgen_externrefs:", "    /** References used by wasm-bindgen for JavaScript values. */\n"],
	["    readonly __wbindgen_malloc:", "    /** Allocates memory for values passed into WebAssembly. */\n"],
	["    readonly __wbindgen_free:", "    /** Releases WebAssembly memory after use. */\n"],
	["    readonly __externref_table_dealloc:", "    /** Releases a JavaScript reference from the WebAssembly table. */\n"],
	["    readonly __wbindgen_start:", "    /** Initializes wasm-bindgen runtime state. */\n"],
	["export type SyncInitInput", "/** Input accepted by the synchronous WebAssembly initializer. */\n"],
]);
for (const [needle, comment] of annotations) {
	if (declarations.split(needle).length !== 2) throw new Error(`Unexpected wasm-bindgen output: ${needle} changed`);
	declarations = declarations.replace(needle, comment + needle);
}

await Bun.write("./src/bcrypt_pbkdf_wasm.js", typed);
await Bun.write("./src/bcrypt_pbkdf_wasm.d.ts", declarations);
await Bun.write(
	"./src/bcrypt_pbkdf_wasm_base64.ts",
	`/** Embedded bcrypt PBKDF WebAssembly bytes. @internal */\nexport default "${Buffer.from(wasm).toString("base64")}";\n`,
);
