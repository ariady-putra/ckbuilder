#![cfg_attr(not(feature = "library"), no_std)]
#![allow(special_module_name)]
#![allow(unused_attributes)]
#[cfg(feature = "library")]
mod main;
use ckb_std::syscalls::current_cycles;
#[cfg(feature = "library")]
pub use main::program_entry;

extern crate alloc;

pub fn estimate_cycle_costs<Any>(f: &(dyn Fn() -> Any + 'static)) -> (u64, Any) {
    let before = current_cycles();
    let after = current_cycles();
    let compensation = after - before;

    let before = current_cycles();
    let result = f();
    let after = current_cycles();

    (after - before - compensation, result)
}
