#![cfg_attr(not(any(feature = "library", test)), no_std)]
#![cfg_attr(not(test), no_main)]

use core::str::from_utf8;

use ckb_std::{
    ckb_constants::Source,
    high_level::{load_cell_data, load_script, load_witness},
};
use encoding::decode;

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

pub fn program_entry() -> i8 {
    let args = load_script().unwrap().args();
    let args_raw_data = args.raw_data();
    ckb_std::debug!("args_raw_data: {:?}", &args_raw_data[..]);

    let decoded = decode(&args_raw_data, &[0]);
    if let Some(decoded) = decoded {
        ckb_std::debug!("decoded: {:?}: {:?}", decoded, from_utf8(decoded));
    }

    let cell_data = load_cell_data(0, Source::GroupInput).unwrap();
    ckb_std::debug!("cell_data: {:?}", cell_data);

    let witness = load_witness(0, Source::GroupInput).unwrap();
    ckb_std::debug!("witness: {:?}", witness);

    0
}
