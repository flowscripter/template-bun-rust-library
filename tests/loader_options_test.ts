import { describe, expect, test } from "bun:test";
import path from "node:path";
import packageJson from "../package.json";

describe("Loader Options Tests", () => {
  test("loads the library with sha256 verification and the package version from the release assets", async () => {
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
      verifySha256: true,
      version: packageJson.version,
    });
  });
});
