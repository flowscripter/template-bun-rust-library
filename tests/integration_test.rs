use flowscripter_template_bun_rust_library;

#[test]
fn world_works() {
    assert_eq!(4, flowscripter_template_bun_rust_library::add(2, 2));
}

#[test]
fn version_matches_crate_version() {
    let version =
        unsafe { std::ffi::CStr::from_ptr(flowscripter_template_bun_rust_library::version()) };
    assert_eq!(env!("CARGO_PKG_VERSION"), version.to_str().unwrap());
}
