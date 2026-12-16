import "dotenv/config";
import { ccc } from "@ckb-ccc/core";
import { ckbBlake2b256, counterToHex, hexToCounter, submitTx } from "./utils";
import { readFileSync } from "fs";

const testnetRPC = new ccc.JsonRpcTransportHttp("https://testnet.ckb.dev/");
const client = ccc.ClientPublicTestnet.new({ transport: testnetRPC });

const signer = new ccc.SignerCkbPrivateKey(client, process.env.PRIVATE_KEY as ccc.HexLike);
const { script: senderLockScript } = await signer.getRecommendedAddressObj();

const binary = readFileSync("../contracts/counter/build/release/counter");
const binaryHex = "0x" + binary.toString("hex");

const counterTypeScript = ccc.Script.from({
  codeHash: ckbBlake2b256(binary),
  hashType: "data2",
  args: "0x",
});

export async function deploy() {
  return submitTx({
    signer,
    tx: ccc.Transaction.from({
      outputs: [{
        lock: senderLockScript, // The deployer owns the code cell
      }],
      outputsData: [binaryHex], // The binary goes in the cell's data
    }),
  });
}

export async function create({ deployedCounterTypeScriptTxHash }: {
  deployedCounterTypeScriptTxHash: ccc.HexLike,
}) {
  return submitTx({
    signer,
    tx: ccc.Transaction.from({
      cellDeps: [{
        depType: "code",
        outPoint: {
          txHash: deployedCounterTypeScriptTxHash,
          index: 0,
        },
      }],
      outputs: [{
        lock: senderLockScript,
        type: counterTypeScript,
      }],
      outputsData: [counterToHex(0)], // Must be 0 for creation
    }),
  });
}

export async function increment({ deployedCounterTypeScriptTxHash, counterCellTxHash }: {
  deployedCounterTypeScriptTxHash: ccc.HexLike,
  counterCellTxHash: ccc.HexLike,
}) {
  const counterCell = await client.getCellLive({
    txHash: counterCellTxHash,
    index: 0,
  }, true);
  if (!counterCell) throw `Invalid counterCellTxHash:${counterCellTxHash}#0`;

  return submitTx({
    signer,
    tx: ccc.Transaction.from({
      cellDeps: [{
        depType: "code",
        outPoint: {
          txHash: deployedCounterTypeScriptTxHash,
          index: 0,
        },
      }],
      inputs: [{
        previousOutput: counterCell.outPoint,
      }],
      outputs: [{
        ...counterCell.cellOutput,
      }],
      outputsData: [counterToHex(hexToCounter(counterCell.outputData) + 1)],
    }),
  });
}

export async function destroy({ deployedCounterTypeScriptTxHash, counterCellTxHash }: {
  deployedCounterTypeScriptTxHash: ccc.HexLike,
  counterCellTxHash: ccc.HexLike,
}) {
  const counterCell = await client.getCellLive({
    txHash: counterCellTxHash,
    index: 0,
  }, true);
  if (!counterCell) throw `Invalid counterCellTxHash:${counterCellTxHash}#0`;

  return submitTx({
    signer,
    tx: ccc.Transaction.from({
      cellDeps: [{
        depType: "code",
        outPoint: {
          txHash: deployedCounterTypeScriptTxHash,
          index: 0,
        },
      }],
      inputs: [{
        previousOutput: counterCell.outPoint,
      }],
    }),
  });
}

// deploy(); // 0x7bfdb6bb73a21f4b6113a8be7635d4714c5ce9fdb48642107bc2c055cfb10393

// create({
//   deployedCounterTypeScriptTxHash: "0x7bfdb6bb73a21f4b6113a8be7635d4714c5ce9fdb48642107bc2c055cfb10393",
// }); // 0x8c5cc96a8a58335dcfb023c191d174fda0bf8b3460159d41f4c83c8f080f7088

// increment({
//   deployedCounterTypeScriptTxHash: "0x7bfdb6bb73a21f4b6113a8be7635d4714c5ce9fdb48642107bc2c055cfb10393",
//   counterCellTxHash: "0x54c5a003e272dafaa63e8ee42312ab6b0b044a3715c36b1810ae644c1820ca93",
// }); // 0xcafb6e557c7a052e1de249b2e4e8253f812e81ddb4998fc70d9e2f5ff358423d

destroy({
  deployedCounterTypeScriptTxHash: "0x7bfdb6bb73a21f4b6113a8be7635d4714c5ce9fdb48642107bc2c055cfb10393",
  counterCellTxHash: "0xcafb6e557c7a052e1de249b2e4e8253f812e81ddb4998fc70d9e2f5ff358423d",
});
