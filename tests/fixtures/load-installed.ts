import { FFIType } from "bun:ffi";
import { loadLibrary } from "@flowscripter/bun-ffi-loader";

const [installDir, version] = process.argv.slice(2);

const {
  symbols: { add },
} = await loadLibrary(
  "flowscripter_template_bun_rust_library",
  { add: { args: [FFIType.i32, FFIType.i32], returns: FFIType.i32 } },
  { installDir, version },
);

console.log(add(2, 2));
