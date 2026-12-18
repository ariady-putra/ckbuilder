use ckb_testtool::ckb_types::{bytes::Bytes, core::TransactionBuilder, packed::*, prelude::*};
use ckb_testtool::context::Context;

use crate::{to_bytes_left_padded, to_bytes_right_padded};

// Include your tests here
// See https://github.com/xxuejie/ckb-native-build-sample/blob/main/tests/src/tests.rs for more examples
// generated unit test for contract molecule-demo
#[test]
fn test_molecule_demo() {
    // deploy contract
    let mut context = Context::default();
    let out_point = context.deploy_cell_by_name("molecule-demo");

    // prepare scripts
    let lock_script = context
        .build_script(&out_point, Bytes::from(vec![42]))
        .expect("script");

    // prepare token
    let token_name = to_bytes_right_padded("ABC Token", 32, 0);
    let token_symbol = to_bytes_left_padded("ABC", 32, 0);
    println!("token.symbol: {}", token_symbol.pack());
    let token_decimals = [0];
    let token_supply = u128::to_le_bytes(1);
    let token_info = [
        &token_name[..],
        &token_symbol[..],
        &token_decimals,
        &token_supply[..],
    ];

    // prepare cells
    let input_out_point = context.create_cell(
        CellOutput::new_builder()
            .capacity(1000)
            .lock(lock_script.clone())
            .build(),
        Bytes::from(token_info.concat()),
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
    println!("consume cycles: {}", cycles);
}
