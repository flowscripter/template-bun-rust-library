Bun.plugin({
  name: "stub @flowscripter/bun-ffi-loader",
  setup(build) {
    build.module("@flowscripter/bun-ffi-loader", () => ({
      loader: "object",
      exports: {
        loadLibrary: async (
          _name: string,
          _symbols: unknown,
          options: unknown,
        ) => {
          console.log(JSON.stringify(options));
          return { symbols: { add: () => 4 } };
        },
      },
    }));
  },
});

await import("../../src/lib.ts");
