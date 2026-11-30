import { describe, expect, spyOn, test } from "bun:test";
import { world } from "../src/lib.ts";

describe("World Tests", () => {
  test("calls the native add function", () => {
    const infoSpy = spyOn(console, "info").mockImplementation(() => {});

    world();

    expect(infoSpy).toHaveBeenCalledWith("World 4");
    infoSpy.mockRestore();
  });
});
