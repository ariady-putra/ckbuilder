#![cfg_attr(not(feature = "library"), no_std)]
#![allow(special_module_name)]
#![allow(unused_attributes)]
#[cfg(feature = "library")]
mod main;
use ckb_std::syscalls::current_cycles;
#[cfg(feature = "library")]
pub use main::program_entry;

extern crate alloc;

pub fn estimate_cycle_costs(f: &(dyn Fn() + 'static)) -> u64 {
    let before = current_cycles();
    let after = current_cycles();
    let compensation = after - before;

    let before = current_cycles();
    f();
    let after = current_cycles();

    let cost = after - before - compensation;
    ckb_std::debug!("Work cost {} cycles", cost);

    cost
}
