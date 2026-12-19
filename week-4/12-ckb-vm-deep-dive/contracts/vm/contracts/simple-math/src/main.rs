#![cfg_attr(not(any(feature = "library", test)), no_std)]
#![cfg_attr(not(test), no_main)]

use ckb_std::high_level::load_script;
use simple_math::estimate_cycle_costs;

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

// const LOOP_ITERATIONS_SMALL: u64 = 100;
// const LOOP_ITERATIONS_MEDIUM: u64 = 1_000;
// const LOOP_ITERATIONS_LARGE: u64 = 10_000;

fn loop_demo(iterations: u64) -> u64 {
    let mut accumulator: u64 = 0;
    let mut i: u64 = 0;
    while i < iterations {
        accumulator = accumulator.wrapping_add(i);
        // if i % 2 == 0 {
        i += 1;
        // } else {
        //     i += 3;
        // }
    }
    accumulator
}

pub fn program_entry() -> i8 {
    let args = load_script().unwrap().args().raw_data();
    let len = args.len().min(8);
    let mut buf = [0u8; 8];
    buf[..len].copy_from_slice(&args[..len]);

    let loop_iterations_small = u64::from_le_bytes(buf);
    let loop_iterations_medium = 10 * loop_iterations_small;
    let loop_iterations_large = 10 * loop_iterations_medium;

    let (cost100, acc100) = estimate_cycle_costs(&move || loop_demo(loop_iterations_small));
    let (cost1000, acc1000) = estimate_cycle_costs(&move || loop_demo(loop_iterations_medium));
    let (cost10000, acc10000) = estimate_cycle_costs(&move || loop_demo(loop_iterations_large));

    ckb_std::debug!("100x loop_demo: accumulator: {}", acc100);
    ckb_std::debug!("1000x loop_demo: accumulator: {}", acc1000);
    ckb_std::debug!("10000x loop_demo: accumulator: {}", acc10000);

    ckb_std::debug!("100x loop_demo: Work cost {} cycles", cost100);
    ckb_std::debug!("1000x loop_demo: Work cost {} cycles", cost1000);
    ckb_std::debug!("10000x loop_demo: Work cost {} cycles", cost10000);

    // Lazy
    let (cost, _) = estimate_cycle_costs(&move || {
        loop_demo(loop_iterations_small);
    });
    ckb_std::debug!("[LAZY] 100x loop_demo: Work cost {} cycles", cost);

    let (cost, _) = estimate_cycle_costs(&move || {
        loop_demo(loop_iterations_medium);
    });
    ckb_std::debug!("[LAZY] 1000x loop_demo: Work cost {} cycles", cost);

    let (cost, _) = estimate_cycle_costs(&move || {
        loop_demo(loop_iterations_large);
    });
    ckb_std::debug!("[LAZY] 10000x loop_demo: Work cost {} cycles", cost);

    0
}
