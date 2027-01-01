#![cfg_attr(not(any(feature = "library", test)), no_std)]
#![cfg_attr(not(test), no_main)]

use core::str::from_utf8;

use ckb_std::high_level::load_script;
use encoding::{decode, estimate_cycle_costs};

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

    ckb_std::debug!("");
    let (cost_0, field_0) = estimate_cycle_costs(&|| decode(&args_raw_data, &[0]));
    if let Some(decoded_field_0) = field_0 {
        ckb_std::debug!(
            "decoded_field_0: {:?}: {:?}",
            decoded_field_0,
            from_utf8(decoded_field_0)
        );
    }
    ckb_std::debug!("estimated_cycles_cost: {cost_0}");

    ckb_std::debug!("");
    let (cost_1, field_1) = estimate_cycle_costs(&|| decode(&args_raw_data, &[1]));
    if let Some(decoded_field_1) = field_1 {
        let (inflating_u128_cost, field_1_val) = estimate_cycle_costs(&|| {
            let len = decoded_field_1.len().min(16);
            let mut buf = [0u8; 16];
            buf[..len].copy_from_slice(&decoded_field_1[..len]);

            u128::from_le_bytes(buf)
        });
        ckb_std::debug!("decoded_field_1: {:?}: {:?}", decoded_field_1, field_1_val);
        ckb_std::debug!("inflating_u128_cost: {:?}", inflating_u128_cost);
    }
    ckb_std::debug!("estimated_cycles_cost: {cost_1}");

    ckb_std::debug!("");
    let (cost_2400, field_2400) = estimate_cycle_costs(&|| decode(&args_raw_data, &[2, 4, 0, 0]));
    if let Some(decoded_field_2400) = field_2400 {
        let len = decoded_field_2400.len().min(8);
        let mut buf = [0u8; 8];
        buf[..len].copy_from_slice(&decoded_field_2400[..len]);

        ckb_std::debug!(
            "decoded_field_2400: {:?}: {:?}",
            decoded_field_2400,
            u64::from_le_bytes(buf)
        );
    }
    ckb_std::debug!("estimated_cycles_cost: {cost_2400}");

    ckb_std::debug!("");
    let (cost_2411, field_2411) = estimate_cycle_costs(&|| decode(&args_raw_data, &[2, 4, 1, 1]));
    if let Some(decoded_field_2411) = field_2411 {
        ckb_std::debug!(
            "decoded_field_2411: {:?}: {:?}",
            decoded_field_2411,
            from_utf8(decoded_field_2411)
        );
    }
    ckb_std::debug!("estimated_cycles_cost: {cost_2411}");

    // let cell_data = load_cell_data(0, Source::GroupInput).unwrap();
    // ckb_std::debug!("cell_data: {:?}", cell_data);

    // let witness = load_witness(0, Source::GroupInput).unwrap();
    // ckb_std::debug!("witness: {:?}", witness);

    0
}
