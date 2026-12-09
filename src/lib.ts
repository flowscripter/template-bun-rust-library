import path from "node:path";
import { FFIType } from "bun:ffi";
import { loadLibrary } from "@flowscripter/bun-ffi-loader";
import packageJson from "../package.json";

const {
  symbols: { add },
} = await loadLibrary(
  "flowscripter_template_bun_rust_library",
  {
    add: {
      args: [FFIType.i32, FFIType.i32],
      returns: FFIType.i32,
    },
  },
  {
    baseUri: packageJson.ffiLibBaseUri,
    releaseDir: path.join(import.meta.dir, "..", "target", "release"),
    verifySha256: true,
    version: packageJson.version,
  },
);

/**
 * Adds 2 and 2 and logs the result as "World 4"
 */
export function world(): void {
  console.info(`World ${add(2, 2)}`);
}
