import { afterEach, describe, expect, test } from "bun:test";
import { copyFile, mkdir, mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { suffix } from "bun:ffi";
import packageJson from "../package.json";

const libName = "flowscripter_template_bun_rust_library";
const fileName =
  suffix === "dll" ? `${libName}.dll` : `lib${libName}.${suffix}`;
const releaseBuild = path.join(
  import.meta.dir,
  "..",
  "target",
  "release",
  fileName,
);

let installDir: string | undefined;

afterEach(async () => {
  if (installDir !== undefined) {
    await rm(installDir, { recursive: true, force: true });
    installDir = undefined;
  }
});

async function loadInstalled(folderVersion: string, expectedVersion: string) {
  installDir = await mkdtemp(
    path.join(os.tmpdir(), "template-bun-rust-library-"),
  );
  const folder = path.join(installDir, libName, folderVersion);
  await mkdir(folder, { recursive: true });
  await copyFile(releaseBuild, path.join(folder, fileName));

  const proc = Bun.spawn(
    [
      process.execPath,
      path.join(import.meta.dir, "fixtures", "load-installed.ts"),
      installDir,
      expectedVersion,
    ],
    { stdout: "pipe", stderr: "pipe" },
  );
  const [stdout, stderr, exitCode] = await Promise.all([
    new Response(proc.stdout).text(),
    new Response(proc.stderr).text(),
    proc.exited,
  ]);
  return { stdout, stderr, exitCode };
}

describe("Version Tests", () => {
  test("loads an installed copy whose version() matches the package version", async () => {
    const result = await loadInstalled(
      packageJson.version,
      packageJson.version,
    );

    expect(result.exitCode).toBe(0);
    expect(result.stdout.trim()).toBe("4");
  });

  test("rejects an installed copy whose version() does not match", async () => {
    const result = await loadInstalled("0.0.0-other", "0.0.0-other");

    expect(result.exitCode).not.toBe(0);
    expect(result.stderr).toContain(
      `reports version ${packageJson.version}, expected 0.0.0-other`,
    );
  });
});
