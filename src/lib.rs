//! # Template Bun Rust Library
//!
//! `flowscripter_template_bun_rust_library` provides a sample function to be called from Bun FFI.

use std::ffi::c_char;

use flowscripter_template_rust_library::adder;

/// Adds two numbers together.
///
/// # Examples
/// ```
/// let arg1 = 2;
/// let arg2 = 2;
/// let answer = flowscripter_template_bun_rust_library::add(arg1, arg2);
///
/// assert_eq!(4, answer);
/// ```
#[no_mangle]
pub extern "C" fn add(a: i32, b: i32) -> i32 {
    adder(a, b)
}

/// Returns this library's crate version as a static NUL-terminated string.
///
/// `@flowscripter/bun-ffi-loader` calls it to check that an installed copy matches the
/// package version the TypeScript bindings expect.
#[no_mangle]
pub extern "C" fn version() -> *const c_char {
    concat!(env!("CARGO_PKG_VERSION"), "\0").as_ptr().cast()
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::ffi::CStr;

    #[test]
    fn adder_works() {
        assert_eq!(4, add(2, 2));
    }

    #[test]
    fn version_returns_crate_version() {
        let version = unsafe { CStr::from_ptr(version()) };
        assert_eq!(env!("CARGO_PKG_VERSION"), version.to_str().unwrap());
    }
}
