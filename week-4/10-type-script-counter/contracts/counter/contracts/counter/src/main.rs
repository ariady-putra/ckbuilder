#![cfg_attr(not(any(feature = "library", test)), no_std)]
#![cfg_attr(not(test), no_main)]

use ckb_std::{ckb_constants::Source, error::SysError, high_level::load_cell_data};

#[cfg(any(feature = "library", test))]
extern crate alloc;
use alloc::vec;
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

const OK: i8 = 0;
const ERROR_INVALID_DATA_LENGTH: i8 = 5;
const ERROR_COUNTER_NOT_ZERO_ON_CREATION: i8 = 6;
const ERROR_INVALID_CELL_COUNT: i8 = 7;
const ERROR_COUNTER_NOT_INCREMENTED: i8 = 8;
// const ERROR_PROBABLY_NOT_WHAT_YOU_WANT: i8 = 9;
const ERROR_UNEXPECTED: i8 = 99;

fn parse_cells_counter(source: Source) -> Result<Vec<u64>, i8> {
    // match source {
    //     Source::GroupInput | Source::GroupOutput => {}
    //     _ => return Err(ERROR_PROBABLY_NOT_WHAT_YOU_WANT),
    // }

    let mut index = 0;
    let mut counters: Vec<u64> = vec![];

    loop {
        match load_cell_data(index, source) {
            Ok(data) => {
                if data.len() != 8 {
                    return Err(ERROR_INVALID_DATA_LENGTH);
                }

                let bytes: [u8; 8] = data.try_into().map_err(|_| ERROR_INVALID_DATA_LENGTH)?;
                let counter = u64::from_le_bytes(bytes);

                counters.push(counter);
                index += 1;
            }

            Err(SysError::IndexOutOfBound) => break,
            Err(_) => return Err(ERROR_UNEXPECTED),
        }
    }

    Ok(counters)
}

pub fn program_entry() -> i8 {
    let input_data = match parse_cells_counter(Source::GroupInput) {
        Ok(data) => data,
        Err(err) => return err,
    };

    let output_data = match parse_cells_counter(Source::GroupOutput) {
        Ok(data) => data,
        Err(err) => return err,
    };

    match (input_data.len(), output_data.len()) {
        // CREATION: no inputs, outputs exist
        (0, output_count) if output_count > 0 => {
            if output_data.iter().all(|&counter| counter == 0) {
                OK
            } else {
                ERROR_COUNTER_NOT_ZERO_ON_CREATION
            }
        }

        // DESTRUCTION: inputs exist, no outputs
        (input_count, 0) if input_count > 0 => OK,

        // UPDATE: both inputs and outputs exist
        (1, 1) => {
            let input_counter = input_data[0];
            let output_counter = output_data[0];

            if let Some(1) = output_counter.checked_sub(input_counter) {
                OK
            } else {
                ERROR_COUNTER_NOT_INCREMENTED
            }
        }

        _ => ERROR_INVALID_CELL_COUNT,
    }
}
