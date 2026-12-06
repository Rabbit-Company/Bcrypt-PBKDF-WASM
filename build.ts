import dts from "bun-plugin-dts";
import { Logger } from "@rabbit-company/logger";
import fs from "fs/promises";

const logger = new Logger();

await fs.rm("./module", { recursive: true, force: true });

logger.info("Start building module...");
const moduleBuild = await Bun.build({
	entrypoints: ["./src/bcrypt-pbkdf.ts"],
	outdir: "./module",
	target: "browser",
	format: "esm",
	naming: { entry: "[name].js" },
	plugins: [dts({ output: { noBanner: true }, compilationOptions: { preferredConfigPath: "./tsconfig.build.json" } })],
});
if (!moduleBuild.success) throw new AggregateError(moduleBuild.logs, "Building the module failed");
const declaration = "./module/bcrypt-pbkdf.d.ts";
const types = await fs.readFile(declaration, "utf8");
if (!types.includes("export declare function bcryptPbkdf(") || !types.includes("bcryptPbkdf as default,"))
	throw new Error("The generated bcrypt PBKDF declarations have changed");
await fs.writeFile(
	declaration,
	`/** bcrypt PBKDF for OpenSSH keys, compiled from RustCrypto to WebAssembly. @module */\n${types.replace(
		"export {\n\tbcryptPbkdf as default,",
		"/** The default export is the same derivation function as bcryptPbkdf. */\nexport {\n\tbcryptPbkdf as default,",
	)}`,
);
logger.info("Building module complete");
