use ckb_testtool::ckb_types::{bytes::Bytes, core::TransactionBuilder, packed::*, prelude::*};
use ckb_testtool::context::Context;

// Include your tests here
// See https://github.com/xxuejie/ckb-native-build-sample/blob/main/tests/src/tests.rs for more examples
// generated unit test for contract always_succeed
#[test]
fn test_always_succeed() {
    // deploy contract
    let mut context = Context::default();
    let out_point = context.deploy_cell_by_name("always_succeed");

    // prepare scripts
    let lock_script = context
        .build_script(&out_point, Bytes::from(vec![]))
        .expect("script");

    // prepare cells
    let input_out_point = context.create_cell(
        CellOutput::new_builder()
            .capacity(1000)
            .lock(lock_script.clone())
            .build(),
        Bytes::new(),
    );
    let input = CellInput::new_builder()
        .previous_output(input_out_point)
        .build();
    let outputs = vec![
        CellOutput::new_builder()
            .capacity(500)
            .lock(lock_script.clone())
            .build(),
        CellOutput::new_builder()
            .capacity(500)
            .lock(lock_script)
            .build(),
    ];

    let outputs_data = vec![Bytes::new(); 2];

    // build transaction
    let tx = TransactionBuilder::default()
        .input(input)
        .outputs(outputs)
        .outputs_data(outputs_data.pack())
        .build();
    let tx = context.complete_tx(tx);

    // run
    let cycles = context
        .verify_tx(&tx, 10_000_000)
        .expect("pass verification");
    println!("test_always_succeed::consume_cycles: {}", cycles);
}

#[test]
fn test_counter_creation() {
    // deploy contract
    let mut context = Context::default();
    let out_point = context.deploy_cell_by_name("counter");

    // prepare scripts
    let type_script = context
        .build_script(&out_point, Bytes::new())
        .expect("script");

    let counter = u64::to_le_bytes(0).to_vec();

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
    let cycles = context
        .verify_tx(&tx, 10_000_000)
        .expect("pass verification");
    println!("test_counter_creation::consume_cycles: {}", cycles);
}

#[test]
fn test_counter_destruction() {
    // deploy contracts
    let mut context = Context::default();
    let lock_out_point = context.deploy_cell_by_name("always_succeed");
    let type_out_point = context.deploy_cell_by_name("counter");

    // prepare scripts
    let lock_script = context
        .build_script(
            &lock_out_point,
            Bytes::from("Called from test_counter_destruction"),
        )
        .expect("script");
    let type_script = context
        .build_script(&type_out_point, Bytes::new())
        .expect("script");

    let counter = u64::to_le_bytes(42).to_vec();

    // prepare cells
    let input_out_point = context.create_cell(
        CellOutput::new_builder()
            .capacity(1000)
            .lock(lock_script.clone())
            .type_(type_script.clone())
            .build(),
        Bytes::from(counter),
    );
    let input = CellInput::new_builder()
        .previous_output(input_out_point)
        .build();

    // build transaction
    let tx = TransactionBuilder::default().input(input).build();
    let tx = context.complete_tx(tx);

    // run
    let cycles = context
        .verify_tx(&tx, 10_000_000)
        .expect("pass verification");
    println!("test_counter_destruction::consume_cycles: {}", cycles);
}

#[test]
fn test_counter_update() {
    // deploy contracts
    let mut context = Context::default();
    let lock_out_point = context.deploy_cell_by_name("always_succeed");
    let type_out_point = context.deploy_cell_by_name("counter");

    // prepare scripts
    let lock_script = context
        .build_script(
            &lock_out_point,
            Bytes::from("Called from test_counter_update"),
        )
        .expect("script");
    let type_script = context
        .build_script(&type_out_point, Bytes::new())
        .expect("script");

    let input_counter = u64::to_le_bytes(1).to_vec();
    let output_counter = u64::to_le_bytes(2).to_vec();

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
    let cycles = context
        .verify_tx(&tx, 10_000_000)
        .expect("pass verification");
    println!("test_counter_update::consume_cycles: {}", cycles);
}
