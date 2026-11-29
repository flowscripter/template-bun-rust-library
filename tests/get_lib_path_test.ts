import { afterEach, beforeEach, describe, expect, spyOn, test } from "bun:test";
import { suffix } from "bun:ffi";
import { mkdir, mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import packageJson from "../package.json";
import { buildLocalLibName, buildRemoteLibName, getLibPath } from "../src/lib-path.ts";

const libName = "foo";
const localLibName = buildLocalLibName(libName, suffix);

describe("getLibPath", () => {
  const originalCwd = process.cwd();
  let tempDir: string;
  let homedirSpy: ReturnType<typeof spyOn>;
  let installedLibPath: string;

  beforeEach(async () => {
    tempDir = await mkdtemp(path.join(os.tmpdir(), "get-lib-path-"));
    process.chdir(tempDir);
    homedirSpy = spyOn(os, "homedir").mockReturnValue(tempDir);
    installedLibPath = path.join(tempDir, ".flowscripter", "lib", localLibName);
  });

  afterEach(async () => {
    process.chdir(originalCwd);
    homedirSpy.mockRestore();
    await rm(tempDir, { recursive: true, force: true });
  });

  test("returns the release build path when it exists", async () => {
    const builtLibPath = path.join("target", "release", localLibName);
    await Bun.write(builtLibPath, "built");

    expect(await getLibPath(libName)).toBe(builtLibPath);
  });

  test("returns the installed path when only the installed library exists", async () => {
    await Bun.write(installedLibPath, "installed");
    const fetchSpy = spyOn(globalThis, "fetch");

    expect(await getLibPath(libName)).toBe(installedLibPath);
    expect(fetchSpy).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
  });

  test("downloads the library to the installed path when none exists", async () => {
    const fetchSpy = spyOn(globalThis, "fetch").mockResolvedValue(new Response("downloaded"));

    expect(await getLibPath(libName)).toBe(installedLibPath);
    const remoteLibName = buildRemoteLibName(libName, suffix, process.arch);
    expect(fetchSpy).toHaveBeenCalledWith(`${packageJson.ffiLibBaseUri}/${remoteLibName}`);
    expect(await Bun.file(installedLibPath).text()).toBe("downloaded");
    fetchSpy.mockRestore();
  });

  test("logs an error and returns the installed path when the download fails", async () => {
    await mkdir(path.dirname(installedLibPath), { recursive: true });
    const fetchSpy = spyOn(globalThis, "fetch").mockRejectedValue(new Error("offline"));
    const errorSpy = spyOn(console, "error").mockImplementation(() => {});

    expect(await getLibPath(libName)).toBe(installedLibPath);
    expect(errorSpy).toHaveBeenCalledTimes(1);
    expect(String(errorSpy.mock.calls[0]?.[0])).toContain("offline");
    expect(await Bun.file(installedLibPath).exists()).toBe(false);
    fetchSpy.mockRestore();
    errorSpy.mockRestore();
  });
});
