import * as rpc from "./rpc";

//#region get_tip_header
console.log("get_tip_header");

const header = await rpc.call({ method: "get_tip_header" });

// Header fields:
// number          — block height (hex)
// hash            — block hash (0x + 64 hex chars)
// timestamp       — Unix timestamp in MILLISECONDS (hex)
// parent_hash     — previous block's hash
// transactions_root — Merkle root of all transactions
// proposals_hash  — hash of the proposal zone
// compact_target  — PoW difficulty target (hex)
// epoch           — epoch number/index/length packed into uint64 (hex)
// nonce           — PoW nonce (hex)
// dao             — DAO deposit/withdraw accounting data
// extra_hash      — hash of extension data

console.log("Block number:", BigInt(header.number));
console.log("Timestamp:", new Date(Number(BigInt(header.timestamp))));
console.log();
//#endregion

//#region get_block_by_number
// console.log("get_block_by_number");

// // verbosity=0: serialized binary (most compact, for relaying)
// // const serialized = await rpc.call({
// //   method: "get_block_by_number",
// //   params: ["0x100", "0x0"], // Error: RPC -32602: InvalidParams: invalid verbosity level
// // });

// // verbosity=1: JSON with only transaction hashes (lighter)
// // const withHashes = await rpc.call({
// //   method: "get_block_by_number",
// //   params: ["0x100", "0x1"], // Error: RPC -32602: InvalidParams: invalid verbosity level
// // });

// // verbosity=2: Full JSON with all transaction data (largest)
// // const full = await rpc.call({
// //   method: "get_block_by_number",
// //   params: ["0x100", "0x2"], // Error: RPC -32602: InvalidParams: invalid verbosity level
// // });

// // Block structure:
// // {
// //   header: Header,
// //   transactions: TransactionWithHash[],
// //   uncles: UncleBlock[],
// //   proposals: string[],
// //   extension: HexBytes | null
// // }

// // The first transaction is always the cellbase (block reward)
// // const cellbase = full.transactions[0];
// // const userTxs = full.transactions.slice(1);
// // console.log({ cellbase, userTxs });
// console.log();
//#endregion

//#region get_transaction
console.log("get_transaction");

let txHash = "0x4aac27c52ffa124ec42cb475e1795a42c49baa8afabdf5dd94da2bb3a1994550";
let result = await rpc.call({
  method: "get_transaction",
  params: [txHash],
});

// Result structure:
// {
//   transaction: Transaction | null,
//   cycles: HexUint64 | null,      // compute cycles used
//   time_added_to_pool: HexUint64 | null,
//   min_replace_fee: HexUint64 | null,
//   tx_status: {
//     block_hash: Hash | null,
//     block_number: HexUint64 | null,
//     status: "pending" | "proposed" | "committed" | "rejected" | "unknown",
//     reason: string | null,
//     time_added_to_pool: HexUint64 | null
//   }
// }

switch (result.tx_status.status) {
  case "committed":
    console.log("Confirmed in block:", result.tx_status.block_number);
    break;

  case "pending":
    console.log("Still in mempool");
    break;

  case "rejected":
    console.log("Rejected:", result.tx_status.reason);
    break;

  default:
    console.log(result.tx_status.reason);
    break;
}

console.log();
//#endregion

//#region get_live_cell
console.log("get_live_cell");

result = await rpc.call({
  method: "get_live_cell",
  params: [
    { tx_hash: txHash, index: "0x0" },
    true  // include data field
  ],
});

// Result:
// {
//   cell: LiveCell | null,  // null if not found
//   status: "live" | "dead" | "unknown"
// }

switch (result.status) {
  case "live": {
    const cell = result.cell;

    const capacity = Number(BigInt(cell.output.capacity) / 10n ** 8n);

    const data = `${cell.data?.content}`;
    const dataSize = (data.length - 2) / 2;

    console.log("Capacity:", capacity.toLocaleString(), "CKB");
    console.log("Lock hash type:", cell.output.lock.hash_type);
    console.log(
      "Data:",
      data.length > 100 ? data.substring(0, 100) + "..." : data, // hex-encoded bytes
      `[size: ${dataSize.toLocaleString()} bytes]`,
    );
    console.log("Type script:", cell.output.type); // null if no type script

    console.log("Capacity - DataSize =", (capacity - dataSize).toLocaleString(), "CKB");
    break;
  }

  case "dead":
    console.log("Cell has already been spent");
    break;

  default:
    console.log(result.status);
    break;
}

console.log();
//#endregion

//#region get_cells_capacity
console.log("get_cells_capacity");

const capacity = await rpc.call({
  method: "get_cells_capacity",
  params: [{
    script: {
      // secp256k1/blake160 lock script (standard address type)
      code_hash: "0x9bd7e06f3ecf4be0f2fcd2188b23f1b9fcc88e5d4b65a8637b17723bbda3cce8",
      hash_type: "type",
      // 20-byte blake160 hash of the user's public key
      args: "0x36c329ed630d6ce750712a477543672adab57f4c"
    },
    script_type: "lock"
  }],
});

// Result:
// {
//   capacity: HexUint64,    // total shannons
//   block_hash: Hash256,    // block at which snapshot was taken
//   block_number: HexUint64 // block height
// }

const ckb = Number(BigInt(capacity.capacity)) / 1e8;
console.log(`Balance: ${ckb.toLocaleString(undefined, {
  minimumFractionDigits: 8,
  maximumFractionDigits: 8,
})} CKB`);
console.log();
//#endregion

//#region send_transaction
// console.log("send_transaction");

// txHash = await rpc.call({
//   method: "send_transaction",
//   params: [
//     {
//       version: "0x0",
//       cell_deps: [
//         {
//           out_point: {
//             tx_hash: "0x71a7ba8fc96349fea0ed3a5c47992e3b4084b031a42264a018e0072e8172e46c",
//             index: "0x0"
//           },
//           dep_type: "dep_group"
//         }
//       ],
//       header_deps: [],
//       inputs: [
//         {
//           previous_output: {
//             tx_hash: "0xabc...",
//             index: "0x0"
//           },
//           since: "0x0"
//         }
//       ],
//       outputs: [
//         {
//           capacity: "0x174876e800",  // 100 CKB in shannons
//           lock: {
//             code_hash: "0x9bd7e...",
//             hash_type: "type",
//             args: "0x36c329..."
//           },
//           type: null
//         }
//       ],
//       outputs_data: ["0x"],
//       witnesses: [
//         "0x5500000010000000550000005500000041000000..."
//         // secp256k1 witness: WitnessArgs with lock_sig filled
//       ]
//     },
//     "passthrough"  // outputs_validator: "passthrough" or "well_known_scripts_only"
//   ],
// });

// console.log("Submitted transaction:", txHash);
// console.log();
//#endregion
