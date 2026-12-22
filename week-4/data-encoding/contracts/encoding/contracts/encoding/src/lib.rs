#![cfg_attr(not(feature = "library"), no_std)]
#![allow(special_module_name)]
#![allow(unused_attributes)]
#[cfg(feature = "library")]
mod main;

use ckb_std::syscalls::current_cycles;
#[cfg(feature = "library")]
pub use main::program_entry;

extern crate alloc;

fn from_le_bytes(bytes: &[u8]) -> usize {
    let mut result = 0;

    for (i, &byte) in bytes.iter().enumerate() {
        result |= (byte as usize) << (i * 8);
    }

    result
}

fn get_bounds(byte_scheme: usize, encoded: &[u8], curr: &usize) -> Option<(usize, usize)> {
    Some({
        let b = 1 + byte_scheme * curr;
        let e = 1 + byte_scheme * (curr + 1);

        let b = encoded.get(b..b + byte_scheme)?;
        let e = encoded.get(e..e + byte_scheme)?;

        let b = from_le_bytes(b);
        let e = from_le_bytes(e);

        (b, e)
    })
}

fn get_bounds_with_byte_scheme_1(encoded: &[u8], curr: &usize) -> Option<(usize, usize)> {
    Some({
        let b = *encoded.get(1 + curr)? as usize;
        let e = *encoded.get(2 + curr)? as usize;

        (b, e)
    })
}

fn get_bounds_with_byte_scheme_2(encoded: &[u8], curr: &usize) -> Option<(usize, usize)> {
    Some({
        let b = 1 + 2 * curr;
        let e = 1 + 2 * (curr + 1);

        let b = encoded.get(b..b + 2)?.try_into().ok()?;
        let e = encoded.get(e..e + 2)?.try_into().ok()?;

        let b = u16::from_le_bytes(b) as usize;
        let e = u16::from_le_bytes(e) as usize;

        (b, e)
    })
}

fn get_bounds_with_byte_scheme_4(encoded: &[u8], curr: &usize) -> Option<(usize, usize)> {
    Some({
        let b = 1 + 4 * curr;
        let e = 1 + 4 * (curr + 1);

        let b = encoded.get(b..b + 4)?.try_into().ok()?;
        let e = encoded.get(e..e + 4)?.try_into().ok()?;

        let b = u32::from_le_bytes(b) as usize;
        let e = u32::from_le_bytes(e) as usize;

        (b, e)
    })
}

fn get_bounds_with_byte_scheme_8(encoded: &[u8], curr: &usize) -> Option<(usize, usize)> {
    Some({
        let b = 1 + 8 * curr;
        let e = 1 + 8 * (curr + 1);

        let b = encoded.get(b..b + 8)?.try_into().ok()?;
        let e = encoded.get(e..e + 8)?.try_into().ok()?;

        let b = u64::from_le_bytes(b) as usize;
        let e = u64::from_le_bytes(e) as usize;

        (b, e)
    })
}

// fn get_bounds_with_byte_scheme_16(encoded: &[u8], curr: &usize) -> Option<(usize, usize)> {
//     Some({
//         let b = 1 + 16 * curr;
//         let e = 1 + 16 * (curr + 1);
//
//         let b = encoded.get(b..b + 16)?.try_into().ok()?;
//         let e = encoded.get(e..e + 16)?.try_into().ok()?;
//
//         let b = u128::from_le_bytes(b) as usize;
//         let e = u128::from_le_bytes(e) as usize;
//
//         (b, e)
//     })
// }

pub fn decode<'a>(encoded: &'a [u8], field_index: &[usize]) -> Option<&'a [u8]> {
    let (curr, next) = field_index.split_first()?;

    let (begin, end) = match *encoded.get(0)? {
        1 => get_bounds_with_byte_scheme_1(encoded, curr)?,
        2 => get_bounds_with_byte_scheme_2(encoded, curr)?,
        4 => get_bounds_with_byte_scheme_4(encoded, curr)?,
        8 => get_bounds_with_byte_scheme_8(encoded, curr)?,
        // 16 => get_bounds_with_byte_scheme_16(encoded, curr)?, // exceeds riscv64imac-unknown-none-elf usize limit
        byte_scheme if byte_scheme < 8 => get_bounds(byte_scheme as usize, encoded, curr)?,
        _ => panic!("Too large to decode!"),
    };

    let decoded = encoded.get(begin..end)?;

    if next.is_empty() {
        Some(decoded)
    } else {
        decode(decoded, next)
    }
}

pub fn estimate_cycle_costs<Any>(f: &dyn Fn() -> Any) -> (u64, Any) {
    let before = current_cycles();
    let after = current_cycles();
    let compensation = after - before;

    let before = current_cycles();
    let result = f();
    let after = current_cycles();

    (after - before - compensation, result)
}
