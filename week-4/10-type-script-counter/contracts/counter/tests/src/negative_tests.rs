use ckb_testtool::ckb_script::ScriptError;
use ckb_testtool::ckb_types::{bytes::Bytes, core::TransactionBuilder, packed::*, prelude::*};
use ckb_testtool::context::Context;

use crate::TxScriptError;

// Include your tests here
// See https://github.com/xxuejie/ckb-native-build-sample/blob/main/tests/src/tests.rs for more examples

#[test]
fn test_negative_invalid_data_length() {
    // deploy contract
    let mut context = Context::default();
    let out_point = context.deploy_cell_by_name("counter");

    // prepare scripts
    let type_script = context
        .build_script(&out_point, Bytes::new())
        .expect("script");

    let counter = u32::to_le_bytes(0).to_vec();

    // build transaction
    let tx = TransactionBuilder::default()
        .outputs(vec![
            CellOutput::new_builder()
                .capacity(500)
                .type_(type_script.clone())
                .build(),
        ])
        .outputs_data(vec![Bytes::from(counter); 1].pack())
        .build();
    let tx = context.complete_tx(tx);

    // run
    let error = context
        .verify_tx(&tx, 10_000_000)
        .expect_err("Testing InvalidDataLength");
    if let ScriptError::ValidationFailure(_, code) = error.to_script_error() {
        assert_eq!(code, 5, "Error code should be 5 = Error::InvalidDataLength")
    } else {
        panic!("Unexpected script_error")
    }
}

#[test]
fn test_negative_counter_not_zero_on_creation() {
    // deploy contract
    let mut context = Context::default();
    let out_point = context.deploy_cell_by_name("counter");

    // prepare scripts
    let type_script = context
        .build_script(&out_point, Bytes::new())
        .expect("script");

    let counter = u64::to_le_bytes(42).to_vec();

    // build transaction
    let tx = TransactionBuilder::default()
        .outputs(vec![
            CellOutput::new_builder()
                .capacity(500)
                .type_(type_script.clone())
                .build(),
        ])
        .outputs_data(vec![Bytes::from(counter); 1].pack())
        .build();
    let tx = context.complete_tx(tx);

    // run
    let error = context
        .verify_tx(&tx, 10_000_000)
        .expect_err("Testing CounterNotZeroOnCreation");
    if let ScriptError::ValidationFailure(_, code) = error.to_script_error() {
        assert_eq!(
            code, 6,
            "Error code should be 6 = Error::CounterNotZeroOnCreation"
        )
    } else {
        panic!("Unexpected script_error")
    }
}

#[test]
fn test_negative_invalid_cell_count() {
    // deploy contracts
    let mut context = Context::default();
    let lock_out_point = context.deploy_cell_by_name("always_succeed");
    let type_out_point = context.deploy_cell_by_name("counter");

    // prepare scripts
    let lock_script = context
        .build_script(
            &lock_out_point,
            Bytes::from("Called from test_negative_invalid_cell_count"),
        )
        .expect("script");
    let type_script = context
        .build_script(&type_out_point, Bytes::new())
        .expect("script");

    let input_counter = u64::to_le_bytes(1).to_vec();
    let output_counter = u64::to_le_bytes(2).to_vec();

    // prepare cells
    let input_out_points = vec![
        context.create_cell(
            CellOutput::new_builder()
                .capacity(1000)
                .lock(lock_script.clone())
                .type_(type_script.clone())
                .build(),
            Bytes::from(input_counter.clone()),
        ),
        context.create_cell(
            CellOutput::new_builder()
                .capacity(2000)
                .lock(lock_script.clone())
                .type_(type_script.clone())
                .build(),
            Bytes::from(input_counter.clone()),
        ),
    ];
    let inputs = input_out_points.iter().map(|input_out_point| {
        CellInput::new_builder()
            .previous_output(input_out_point.clone())
            .build()
    });

    let outputs = vec![
        CellOutput::new_builder()
            .capacity(500)
            .type_(type_script.clone())
            .build(),
        CellOutput::new_builder()
            .capacity(2500)
            .type_(type_script.clone())
            .build(),
    ];

    // build transaction
    let tx = TransactionBuilder::default()
        .inputs(inputs)
        .outputs(outputs)
        .outputs_data(vec![Bytes::from(output_counter); 2].pack())
        .build();
    let tx = context.complete_tx(tx);

    // run
    let error = context
        .verify_tx(&tx, 10_000_000)
        .expect_err("Testing InvalidCellCount");
    if let ScriptError::ValidationFailure(_, code) = error.to_script_error() {
        assert_eq!(code, 7, "Error code should be 7 = Error::InvalidCellCount")
    } else {
        panic!("Unexpected script_error")
    }
}

#[test]
fn test_negative_counter_not_incremented() {
    // deploy contracts
    let mut context = Context::default();
    let lock_out_point = context.deploy_cell_by_name("always_succeed");
    let type_out_point = context.deploy_cell_by_name("counter");

    // prepare scripts
    let lock_script = context
        .build_script(
            &lock_out_point,
            Bytes::from("Called from test_negative_invalid_cell_count"),
        )
        .expect("script");
    let type_script = context
        .build_script(&type_out_point, Bytes::new())
        .expect("script");

    let input_counter = u64::to_le_bytes(2).to_vec();
    let output_counter = u64::to_le_bytes(1).to_vec();

    // prepare cells
    let input_out_point = context.create_cell(
        CellOutput::new_builder()
            .capacity(1000)
            .lock(lock_script.clone())
            .type_(type_script.clone())
            .build(),
        Bytes::from(input_counter),
    );
    let input = CellInput::new_builder()
        .previous_output(input_out_point)
        .build();

    let output = CellOutput::new_builder()
        .capacity(500)
        .type_(type_script.clone())
        .build();

    // build transaction
    let tx = TransactionBuilder::default()
        .input(input)
        .output(output)
        .output_data(Bytes::from(output_counter))
        .build();
    let tx = context.complete_tx(tx);

    // run
    let error = context
        .verify_tx(&tx, 10_000_000)
        .expect_err("Testing CounterNotIncremented");
    if let ScriptError::ValidationFailure(_, code) = error.to_script_error() {
        assert_eq!(
            code, 8,
            "Error code should be 8 = Error::CounterNotIncremented"
        )
    } else {
        panic!("Unexpected script_error")
    }
}
