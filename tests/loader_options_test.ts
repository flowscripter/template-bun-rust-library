import { describe, expect, test } from "bun:test";
import path from "node:path";
import packageJson from "../package.json";

describe("Loader Options Tests", () => {
  test("loads the library with provenance verification and the package version from the release assets", async () => {
    const proc = Bun.spawn(
      [
        process.execPath,
        path.join(import.meta.dir, "fixtures", "print-loader-options.ts"),
      ],
      { stdout: "pipe", stderr: "inherit" },
    );
    const output = await new Response(proc.stdout).text();

    expect(await proc.exited).toBe(0);
    expect(JSON.parse(output)).toEqual({
      baseUri: packageJson.ffiLibBaseUri,
      releaseDir: path.join(import.meta.dir, "..", "target", "release"),
      verifyProvenance: {
        repository: "flowscripter/template-bun-rust-library",
        workflow:
          "flowscripter/.github/.github/workflows/release-bun-rust-library.yml",
      },
      version: packageJson.version,
    });
  });
});
