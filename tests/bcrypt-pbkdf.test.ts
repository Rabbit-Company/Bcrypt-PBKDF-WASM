import { describe, expect, test } from "bun:test";
import { bcryptPbkdf } from "../module/bcrypt-pbkdf.js";

const salt = new TextEncoder().encode("salt");
const hex = (bytes: Uint8Array) => Buffer.from(bytes).toString("hex");

describe("bcrypt PBKDF", () => {
	test("matches OpenBSD vectors", async () => {
		expect(hex(await bcryptPbkdf("password", salt, 4, 32))).toBe("5bbf0cc293587f1c3635555c27796598d47e579071bf427e9d8fbe842aba34d9");
		expect(hex(await bcryptPbkdf("password", new Uint8Array([0]), 4, 16))).toBe("c12b566235eee04c212598970a579a67");
	});

	test("handles binary passwords and rejects invalid parameters", async () => {
		expect(hex(await bcryptPbkdf(new Uint8Array([0]), salt, 4, 16))).toBe("6051be18c2f4f82cbf0efee5471b4bb9");
		await expect(bcryptPbkdf("", salt, 4, 32)).rejects.toThrow();
		await expect(bcryptPbkdf("password", salt, 0, 32)).rejects.toThrow();
		await expect(bcryptPbkdf("password", salt, 1_048_577, 32)).rejects.toThrow();
		await expect(bcryptPbkdf("password", salt, 4, 0)).rejects.toThrow();
	});
});
