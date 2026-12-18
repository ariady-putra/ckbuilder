#![cfg_attr(not(any(feature = "library", test)), no_std)]
#![cfg_attr(not(test), no_main)]

use core::str::from_utf8;

use ckb_std::{
    ckb_constants::Source,
    ckb_types::packed::Bytes,
    high_level::{load_cell_capacity, load_cell_data, load_script},
};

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

const OK: i8 = 0;
const MAX_DECIMALS: u8 = u8::MAX;
const TOKEN_INFO_SIZE: usize = 81;

#[repr(i8)]
enum Error {
    LoadScriptFailed = 10,
    InvalidDataLength,
    EmptyName,
    InvalidName,
    InvalidDecimals,
    InvalidCellData,
    ZeroTotalSupply,
    LoadDataFailed,
}

macro_rules! throw {
    ($err:expr) => {
        return $err as i8
    };
}

macro_rules! revert {
    ($err:expr) => {
        return Err($err)
    };
}

macro_rules! require {
    ($cond:expr, $err:expr) => {
        if !$cond {
            revert!($err)
        }
    };
}

struct TokenInfo<'a> {
    name: &'a str,
    decimals: u8,
    supply: u128,
}

/**
 * Since TokenInfo is a struct (fixed size), validation is just a length check followed by field reads.
 */
fn validate_cell_data_as_token_info(cell_data: &Vec<u8>) -> Result<TokenInfo<'_>, Error> {
    Ok({
        require!(cell_data.len() == TOKEN_INFO_SIZE, Error::InvalidDataLength);

        let name_bytes = &cell_data[0..32];
        require!(name_bytes.iter().any(|&b| b > 0), Error::EmptyName); // name cannot be all zeros

        let name = from_utf8(name_bytes).map_err(|_| Error::InvalidName)?;

        let decimals = cell_data[64];
        require!(decimals <= MAX_DECIMALS, Error::InvalidDecimals);

        let supply = u128::from_le_bytes(
            cell_data[65..81]
                .try_into()
                .map_err(|_| Error::InvalidCellData)?,
        );
        require!(supply > 0, Error::ZeroTotalSupply);

        TokenInfo {
            name,
            decimals,
            supply,
        }
    })
}

pub fn program_entry() -> i8 {
    // Step 1: Load the currently executing script to inspect its own args:
    let script = match load_script() {
        Ok(script) => script,
        _ => throw!(Error::LoadScriptFailed),
    };
    let args: Bytes = script.args();
    // args could specify the creator's address or other parameters
    ckb_std::debug!("args.length: {}", args.len());

    // Step 2: Iterate over all input cells in the script group and validate each one:
    let mut input_index: usize = 0;
    loop {
        let cell_data = match load_cell_data(input_index, Source::GroupInput) {
            Ok(data) => data,
            Err(_) => break, // no more inputs in group
        };

        // Step 3: Validate the TokenInfo layout using zero-copy field access:
        let TokenInfo {
            name,
            decimals,
            supply,
        } = match validate_cell_data_as_token_info(&cell_data) {
            Ok(info) => info,
            Err(err) => throw!(err),
        };
        ckb_std::debug!("token[{input_index}].name: {name}");
        ckb_std::debug!("token[{input_index}].decimals: {decimals}");
        ckb_std::debug!("token[{input_index}].supply: {supply}");

        // Step 4: Load the cell's capacity using the high-level API:
        let capacity = match load_cell_capacity(input_index, Source::GroupInput) {
            Ok(capacity) => capacity,
            _ => throw!(Error::LoadDataFailed),
        };
        ckb_std::debug!("cell[{input_index}].capacity: {capacity}");

        input_index += 1;
    }

    return OK;
}
