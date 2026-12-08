#![cfg_attr(not(any(feature = "library", test)), no_std)]
#![cfg_attr(not(test), no_main)]

use ckb_std::{
    ckb_constants::Source,
    high_level::{load_script, load_witness},
};

#[cfg(any(feature = "library", test))]
extern crate alloc;

#[cfg(not(any(feature = "library", test)))]
ckb_std::entry!(program_entry);
#[cfg(not(any(feature = "library", test)))]
// By default, the following heap configuration is used:
// * 16KB fixed heap
// * 1.2MB(rounded up to be 16-byte aligned) dynamic heap
// * Minimal memory block in dynamic heap is 64 bytes
// For more details, please refer to ckb-std's default_alloc macro
// and the buddy-alloc alloc implementation.
ckb_std::default_alloc!(16384, 1258306, 64);

const BLAKE2B_HASH_LEN: usize = 32;

const ERROR_FAILED_TO_LOAD_SCRIPT: i8 = 1; // Failed to load script
const ERROR_NO_WITNESS: i8 = 6; // No witness provided

pub fn program_entry() -> i8 {
    let script = match load_script() {
        Ok(script) => script,
        Err(_) => return ERROR_FAILED_TO_LOAD_SCRIPT,
    };

    let args = script.args().raw_data();
    ckb_std::debug!("buggy-lock: program_entry: args: {:02x}", args[0]);

    let expected_hash = &args[1..BLAKE2B_HASH_LEN]; // starts at 1 instead of 0
    ckb_std::debug!(
        "buggy-lock: program_entry: expected_hash: {:02x}",
        expected_hash[0]
    );

    let witness = match load_witness(0, Source::GroupInput) {
        // index 1 instead of 0
        Ok(witness) => witness,
        Err(_) => return ERROR_NO_WITNESS,
    };
    ckb_std::debug!(
        "buggy-lock: program_entry: first 4 bytes of witness: {:02x}{:02x}{:02x}{:02x}",
        witness[0],
        witness[1],
        witness[2],
        witness[3]
    );

    let compare_len = 20; // Should be BLAKE2B_HASH_LEN (32)
    ckb_std::debug!("buggy-lock: program_entry: compare_len: {}", compare_len);
    ckb_std::debug!(
        "buggy-lock: program_entry: BLAKE2B_HASH_LEN: {}",
        BLAKE2B_HASH_LEN
    );

    0
}
