use ckb_testtool::ckb_types::{bytes::Bytes, core::TransactionBuilder, packed::*, prelude::*};
use ckb_testtool::context::Context;

use crate::encode;

// Include your tests here
// See https://github.com/xxuejie/ckb-native-build-sample/blob/main/tests/src/tests.rs for more examples
// generated unit test for contract encoding
#[test]
fn test_encoding() {
    // JSON:
    // {
    //   a: "Melissa",
    //   b: 1234567890n,
    //   c: {
    //     d: [],
    //     e: {},
    //     f: ['A', 'B', 'C'],
    //     g: {
    //       h: 1,
    //       i: 'z',
    //     },
    //     j: [
    //       {
    //         k: 333,
    //         l: "",
    //       },
    //       {
    //         m: 4444,
    //         n: "N/A",
    //       },
    //     ],
    //   },
    // }
    let encoded = encode(&[
        "Melissa".as_bytes(),         // field 0
        &1234567890u32.to_le_bytes(), // field 1
        &encode(&[
            &encode(&[]),                                               // field 2.0
            &encode(&[]),                                               // field 2.1
            &encode(&["A".as_bytes(), "B".as_bytes(), "C".as_bytes()]), // field 2.2
            &encode(&[&1u8.to_le_bytes(), "z".as_bytes()]),             // field 2.3
            &encode(&[
                &encode(&[
                    &333u16.to_le_bytes(), // field 2.4.0.0
                    "".as_bytes(),         // field 2.4.0.1
                ]), // field 2.4.0
                &encode(&[
                    &4444u16.to_le_bytes(), // field 2.4.1.0
                    "N/A".as_bytes(),       // field 2.4.1.1
                ]), // field 2.4.1
            ]), // field 2.4
        ]), // field 2
    ]);
    println!("script_args: {:?}", encoded);
    assert_eq!(
        encoded,
        vec![
            8, 0, 15, 0, 19, 0, 79, 0, 77, 101, 108, 105, 115, 115, 97, 210, 2, 150, 73, 12, 0, 14,
            0, 16, 0, 27, 0, 35, 0, 60, 0, 2, 0, 2, 0, 8, 0, 9, 0, 10, 0, 11, 0, 65, 66, 67, 6, 0,
            7, 0, 8, 0, 1, 122, 6, 0, 14, 0, 25, 0, 6, 0, 8, 0, 8, 0, 77, 1, 6, 0, 8, 0, 11, 0, 92,
            17, 78, 47, 65,
        ] // from TypeScript encoder
    );

    // deploy contract
    let mut context = Context::default();
    let out_point = context.deploy_cell_by_name("encoding");

    // prepare scripts
    let lock_script = context
        .build_script(&out_point, Bytes::from(encoded))
        .expect("script");

    // prepare cells
    let input_data = Vec::<u8>::from("cell_data");
    let input_out_point = context.create_cell(
        CellOutput::new_builder()
            .capacity(1000)
            .lock(lock_script.clone())
            .build(),
        Bytes::from(input_data),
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
    let witness = Vec::<u8>::from("witness");
    let tx = TransactionBuilder::default()
        .input(input)
        .outputs(outputs)
        .outputs_data(outputs_data.pack())
        .witness(Bytes::from(witness))
        .build();
    let tx = context.complete_tx(tx);

    // run
    let cycles = context
        .verify_tx(&tx, 10_000_000)
        .expect("pass verification");
    println!("consume cycles: {}", cycles);
}
