#![cfg_attr(not(any(feature = "library", test)), no_std)]
#![cfg_attr(not(test), no_main)]

#[cfg(any(feature = "library", test))]
extern crate alloc;

#[cfg(not(any(feature = "library", test)))]
ckb_std::entry!(program_entry); // sets up CKB-VM entry + panic handler
#[cfg(not(any(feature = "library", test)))]
// By default, the following heap configuration is used:
// * 16KB fixed heap
// * 1.2MB(rounded up to be 16-byte aligned) dynamic heap
// * Minimal memory block in dynamic heap is 64 bytes
// For more details, please refer to ckb-std's default_alloc macro
// and the buddy-alloc alloc implementation.
ckb_std::default_alloc!(16384, 1258306, 64); // heap allocator config

use ckb_std::ckb_constants::Source;
use ckb_std::high_level::*;

fn verify() -> Result<(), i8> {
    // 1. Load our own script to read args (the "password")
    let script = load_script().map_err(|_| 1)?;
    let args = script.args().raw_data();
    let expected: &[u8] = args.as_ref();

    // 2. Load witness from first input in our script group
    let witness = load_witness(0, Source::GroupInput).map_err(|_| 2)?;
    let provided: &[u8] = witness.as_ref();

    // 3. Compare witness to args
    if provided.len() == expected.len() && provided == expected {
        Ok(())
    } else {
        Err(3)
    }
}

pub fn program_entry() -> i8 {
    match verify() {
        Ok(()) => 0,
        Err(e) => e,
    }
}
