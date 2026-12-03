# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Project template for a Rust library with Bun FFI bindings (`@flowscripter/template-bun-rust-library`). Demonstrates how to build a native Rust library and expose it to TypeScript/Bun via FFI.

## Commands

```bash
# Install
bun install

# Test
cargo test
cargo build --release && bun test

# Format
bunx oxfmt
cargo fmt

# Lint
bunx oxlint index.ts src/ tests/

# Generate HTML API Documentation
bunx typedoc --readme none index.ts
```

## Architecture

- `index.ts` -- public entry point, re-exports from `src/lib.ts`
- `src/lib.ts` -- TypeScript bindings; loads the compiled Rust shared library with `loadLibrary` from `@flowscripter/bun-ffi-loader` (lookup order: `target/release` inside this package, passed as an absolute `releaseDir` via `import.meta.dir`, `~/.flowscripter/lib`, download from `package.json` `ffiLibBaseUri`) with `verifySha256: true`, so a download is checked against the `<asset>.shasum` the release workflow publishes next to each asset; the installed copy is then trusted via a `.verified` stat stamp (size, mtime, inode) and hashed again only when the stamp is missing or differs (the `target/release` build is not verified). Do not add a local copy of the lookup/download/`dlopen` code; change the loader package instead
- `src/lib.rs` -- Rust library source; exposes `add` via `#[no_mangle]` for FFI
- `tests/world_test.ts` -- Bun test suite for the TypeScript bindings (loads the real library from `target/release`)
- `tests/loader_options_test.ts` -- checks the options `src/lib.ts` passes to `loadLibrary`, by running `tests/fixtures/print-loader-options.ts` in a subprocess that swaps the loader for a stub with `Bun.plugin`
- `tests/integration_test.rs` -- Rust integration tests
- `Cargo.toml` -- Rust crate definition (crate-type = `cdylib` for FFI)
- `tsconfig.json` -- TypeScript config; includes `"types": ["bun", "node"]` in compilerOptions

The Rust library must be built with `cargo build --release` before running `bun test`, as the FFI binding loads the compiled artifact at runtime.

## Coverage

CI reports Bun line coverage (`coverage/lcov.info`) with the in-house coverage step from `flowscripter/.github`; Rust code is not included. The validate workflow passes no thresholds, so the org default (80% total and patch) applies, and repos made from this template inherit it. Keep Bun coverage at or above 80% (`bun test --coverage`). Badges are served from the orphan `badges` branch, written by the release workflow.
