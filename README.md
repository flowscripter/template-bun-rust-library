# template-bun-rust-library

[![version](https://raw.githubusercontent.com/flowscripter/template-bun-rust-library/badges/version.svg)](https://github.com/flowscripter/template-bun-rust-library/releases)
[![build](https://github.com/flowscripter/template-bun-rust-library/actions/workflows/release-bun-rust-library.yml/badge.svg?branch=main)](https://github.com/flowscripter/template-bun-rust-library/actions/workflows/release-bun-rust-library.yml?query=branch%3Amain+is%3Asuccess)
[![coverage](https://raw.githubusercontent.com/flowscripter/template-bun-rust-library/badges/coverage.svg)](https://github.com/flowscripter/template-bun-rust-library/blob/badges/coverage.md)
[![docs](https://raw.githubusercontent.com/flowscripter/template-bun-rust-library/badges/docs.svg)](https://flowscripter.github.io/template-bun-rust-library/index.html)
[![rust doc](https://img.shields.io/docsrs/flowscripter_template_bun_rust_library)](https://docs.rs/flowscripter_template_bun_rust_library)
[![license](https://raw.githubusercontent.com/flowscripter/template-bun-rust-library/badges/license.svg)](https://github.com/flowscripter/template-bun-rust-library/blob/main/LICENSE)

> Project template for a Rust library with Bun FFI bindings

## Template Usage

Create a new Bun project using this as a template:

`bun create @flowscripter/template-bun-rust-library`

## Bun Module Usage

Add the module:

`bun add @flowscripter/template-bun-rust-library`

Use the module:

```typescript
import { world } from "@flowscripter/template-bun-rust-library";

world();
```

## Development

Install dependencies:

`bun install`

Build (produces `dist/` for Node.js and TypeScript consumers; Bun uses raw source directly):

`bun run build`

Test:

`cargo test`

`cargo build --release && bun test`

Format:

`bun fmt && cargo fmt`

Format check:

`bun fmt --check && cargo fmt -- --check`

Lint (warnings fail the check):

`bun lint --max-warnings=0 index.ts src/ tests/`

Formatting and linting use Bun's built-in `bun fmt` and `bun lint` with their default style and rules, which need Bun 1.4.6 or newer. Lint warnings fail the check, as they do in CI.

Generate HTML API Documentation:

`bunx typedoc index.ts`

## Documentation

### Overview

Sample mermaid diagram to test rendering in markdown:

```mermaid
classDiagram
    Foo <|-- Bar
```

### Native Library Loading

<!-- api-doc-links: ignore version -->

`src/lib.ts` opens the compiled Rust library with [`loadLibrary`](https://flowscripter.github.io/bun-ffi-loader/variables/loadLibrary.html) from [@flowscripter/bun-ffi-loader](https://github.com/flowscripter/bun-ffi-loader), passing the `ffiLibBaseUri` from `package.json` as `baseUri`, the `version` from `package.json` as `version`, and this package's own `target/release` as an absolute `releaseDir`. The loader uses the first of:

1. a local release build in `target/release` inside this package (never the working directory)
2. the installed copy in `~/.flowscripter/lib/<libName>/<version>/`
3. a download from `ffiLibBaseUri` into `~/.flowscripter/lib/<libName>/<version>/`

If none works it throws a [`LibraryNotFoundError`](https://flowscripter.github.io/bun-ffi-loader/classes/LibraryNotFoundError.html) listing the candidates it tried. The release workflow updates `ffiLibBaseUri` to point at the release assets, so each release downloads its own native library. After a download the loader removes this library's other version folders and any older unversioned copy in `~/.flowscripter/lib`, as a best effort.

The Rust library exports `version()`, which returns its crate version (`CARGO_PKG_VERSION`) as a static NUL-terminated string. The release workflow keeps the crate and package versions in step, and the loader calls `version()` on an installed copy and throws an error naming both versions if it differs from the package version. The local `target/release` build is not checked.

`src/lib.ts` also sets `verifySha256: true`, so the downloaded library is verified. The release workflow publishes a `<asset>.shasum` (sha256) next to each native library asset. A download is checked against it before it is installed, and its digest is stored beside the installed copy as a `.shasum` file. After that check the loader writes a `.verified` stamp with the file's size, mtime and inode, and later starts only compare the file with the stamp; the installed copy is hashed again only when the stamp is missing or differs. If that check fails, the library is downloaded again once, and if that download also fails verification the loader throws instead of loading an unverified file. The stamp catches re-installs, partial writes and corruption, not a deliberate edit that restores the mtime. The local `target/release` build is not verified.

### API

Link to auto-generated API docs:

[API Documentation](https://flowscripter.github.io/template-bun-rust-library/index.html)

## Design Records

- [Architecture decision records](design/adr/) for decisions specific to this repo
- [Change specs and plans](design/changes/) from the agentic development workflow

## License

MIT © Flowscripter
