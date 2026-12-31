import { ccc } from "@ckb-ccc/core";
import { RPC_URL } from "./cfg";
import * as rpc from "./rpc";

const lightRPC = new ccc.JsonRpcTransportHttp(RPC_URL);
const client = ccc.ClientPublicTestnet.new({ transport: lightRPC });

const lockScript = ccc.Script.from({
  codeHash: "0xf329effd1c475a2978453c8600e1eaf0bc2087ee093c3ee64cc96ec6847752cb",
  hashType: "type",
  args: "0x125ddf56f5c3bac23b9527f42b420b5a73690a3d3700",
});

const setScriptResult = await rpc.call({
  method: "set_scripts",
  params: [
    [{
      script: {
        code_hash: lockScript.codeHash,
        hash_type: lockScript.hashType,
        args: lockScript.args,
      },
      script_type: "lock",
      // block_number: where to start looking
      // "0x0" = from genesis (slow, but finds all history)
      // current block = fast but misses old transactions
      block_number: "0x0",
    }],
  ],
});
console.log(setScriptResult); // null

const cells = client.findCells({
  script: lockScript,
  scriptType: "lock",
  scriptSearchMode: "exact",
});
for await (const cell of cells) {
  const ckb = ccc.fixedPointToString(cell.cellOutput.capacity);
  const outPoint = `${cell.outPoint.txHash}#${cell.outPoint.index}`;
  console.log(`Cell: ${Number(ckb).toLocaleString(undefined, { minimumFractionDigits: 8 })} CKB at ${outPoint}`);
}
