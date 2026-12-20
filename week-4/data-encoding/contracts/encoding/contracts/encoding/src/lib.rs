#![cfg_attr(not(feature = "library"), no_std)]
#![allow(special_module_name)]
#![allow(unused_attributes)]
#[cfg(feature = "library")]
mod main;

use ckb_std::syscalls::current_cycles;
#[cfg(feature = "library")]
pub use main::program_entry;

extern crate alloc;

pub fn estimate_cycle_costs<Any>(f: &dyn Fn() -> Any) -> (u64, Any) {
    let before = current_cycles();
    let after = current_cycles();
    let compensation = after - before;

    let before = current_cycles();
    let result = f();
    let after = current_cycles();

    (after - before - compensation, result)
}

pub fn decode<'a>(encoded: &'a [u8], field_index: &[usize]) -> Option<&'a [u8]> {
    let (curr, next) = field_index.split_first()?;

    let b = curr * 2;
    let e = (curr + 1) * 2;

    let b = encoded.get(b..b + 2)?.try_into().ok()?;
    let e = encoded.get(e..e + 2)?.try_into().ok()?;

    let begin = u16::from_le_bytes(b) as usize;
    let end = u16::from_le_bytes(e) as usize;

    let decoded = encoded.get(begin..end)?;

    if next.is_empty() {
        Some(decoded)
    } else {
        decode(decoded, next)
    }
}
