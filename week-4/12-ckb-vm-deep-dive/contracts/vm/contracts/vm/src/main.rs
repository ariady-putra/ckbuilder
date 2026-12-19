#![cfg_attr(not(any(feature = "library", test)), no_std)]
#![cfg_attr(not(test), no_main)]

use ckb_std::{ckb_constants::Source, high_level::load_cell_data, syscalls};
use vm::estimate_cycle_costs;

#[cfg(any(feature = "library", test))]
extern crate alloc;
use alloc::vec::Vec;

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

#[repr(i8)]
enum Error {
    InvalidLength = 10,
    FailedLoadingCellData,
}

macro_rules! throw {
    ($err:expr) => {
        return $err as i8
    };
}

fn do_expensive_work() {}

pub fn program_entry() -> i8 {
    // Estimating Cycle Costs
    estimate_cycle_costs(&|| {
        do_expensive_work();
    });

    // Bad: calls the syscall twice
    if load_cell_data(0, Source::GroupInput).unwrap().len() != 8 {
        throw!(Error::InvalidLength);
    }
    let value = u64::from_le_bytes(
        load_cell_data(0, Source::GroupInput)
            .unwrap()
            .try_into()
            .unwrap(),
    );
    ckb_std::debug!("value: {value}");

    // Good: calls the syscall once
    let data = load_cell_data(0, Source::GroupInput).unwrap();
    if data.len() != 8 {
        throw!(Error::InvalidLength);
    }
    let value = u64::from_le_bytes(data.try_into().unwrap());
    ckb_std::debug!("value: {value}");

    // Load only the first 16 bytes of cell data (a Uint128 token balance)
    // The syscall with CKBSyscallPartialFields support:
    let mut balance_bytes = [0u8; 16];
    if let Err(_) = syscalls::load_cell_data(&mut balance_bytes, 0, 0, Source::GroupInput) {
        throw!(Error::FailedLoadingCellData);
    };
    let balance = u128::from_le_bytes(balance_bytes);
    ckb_std::debug!("balance: {balance}");

    // Bad: heap allocation for a small fixed-size buffer
    let data: Vec<u8> = match load_cell_data(0, Source::GroupInput) {
        Ok(data) => data,
        _ => throw!(Error::FailedLoadingCellData),
    };
    ckb_std::debug!("data: {:?}", data);

    // Better: stack-allocated when size is known and small
    let mut buf = [0u8; 8];
    if let Err(_) = syscalls::load_cell_data(&mut buf, 0, 0, Source::GroupInput) {
        throw!(Error::FailedLoadingCellData);
    }
    let balance = u64::from_le_bytes(buf);
    ckb_std::debug!("balance: {balance}");

    0
}
