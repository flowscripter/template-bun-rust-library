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

# Format (auto-fixes in place)
bun fmt
cargo fmt

# Format check
bun fmt --check && cargo fmt -- --check

# Lint (warnings fail the check)
bun lint --max-warnings=0 index.ts src/ tests/

# Generate HTML API Documentation
bunx typedoc --readme none index.ts
```

## Architecture

- `index.ts` -- public entry point, re-exports from `src/lib.ts`
- `src/lib.ts` -- TypeScript bindings; loads the compiled Rust shared library with `loadLibrary` from `@flowscripter/bun-ffi-loader` (lookup order: `target/release` inside this package, passed as an absolute `releaseDir` via `import.meta.dir`, `~/.flowscripter/lib/<libName>/<version>/`, download from `package.json` `ffiLibBaseUri`) with `verifyProvenance: { repository: "flowscripter/template-bun-rust-library", workflow: "flowscripter/.github/.github/workflows/release-bun-rust-library.yml" }` (no `verifySha256`; provenance implies the sha256 check) and `version: packageJson.version` (installs per version, removes other installed versions after a download, and checks an installed copy's `version()` against the package version), so a download is installed only when the `<asset>.sigstore.json` bundle the release workflow publishes next to each asset verifies (Sigstore public-good root, GitHub Actions issuer, this source repository, the shared release workflow as signer, library sha256 among the attested digests) and the attested digest is stored as `.shasum`; repos generated from this template must change `repository` in `src/lib.ts` and `tests/loader_options_test.ts`; the installed copy is then trusted via a `.verified` stat stamp (size, mtime, inode) and hashed again only when the stamp is missing or differs (the `target/release` build is not verified). Do not add a local copy of the lookup/download/`dlopen` code; change the loader package instead
- `src/lib.rs` -- Rust library source; exposes `add` and `version` via `#[no_mangle]` for FFI. `version()` takes no arguments and returns a pointer to the static NUL-terminated `CARGO_PKG_VERSION` string; the loader calls it to check installed copies, so every library made from this template must keep it
- `tests/world_test.ts` -- Bun test suite for the TypeScript bindings (loads the real library from `target/release`)
- `tests/loader_options_test.ts` -- checks the options `src/lib.ts` passes to `loadLibrary`, by running `tests/fixtures/print-loader-options.ts` in a subprocess that swaps the loader for a stub with `Bun.plugin`
- `tests/version_test.ts` -- copies the `target/release` build into a temp install folder and loads it through the real loader in a subprocess (`tests/fixtures/load-installed.ts`), checking a matching `version()` loads and a mismatch throws
- `tests/integration_test.rs` -- Rust integration tests
- `Cargo.toml` -- Rust crate definition (crate-type = `cdylib` for FFI)
- `tsconfig.json` -- TypeScript config; includes `"types": ["bun", "node"]` in compilerOptions

The Rust library must be built with `cargo build --release` before running `bun test`, as the FFI binding loads the compiled artifact at runtime.

## Coverage

CI reports Bun line coverage (`coverage/lcov.info`) with the in-house coverage step from `flowscripter/.github`; Rust code is not included. The validate workflow passes no thresholds, so the org default (80% total and patch) applies, and repos made from this template inherit it. Keep Bun coverage at or above 80% (`bun test --coverage`). Badges are served from the orphan `badges` branch, written by the release workflow.

## API Doc Links

Exported symbol names written as inline code in `README.md` link to their API docs (typedoc for this package and `@flowscripter/bun-ffi-loader`, docs.rs for the crate). After changing the README, build the docs (`bunx typedoc index.ts`, `cargo doc --no-deps`) and run `python3 -I ~/projects/flowscripter/.github/actions/api-doc-links/api_doc_links.py --fix`; CI runs `--check`. The README ignores `version` (`<!-- api-doc-links: ignore version -->`) because it means the `package.json` field and loader option there, not the Rust `version` function.
