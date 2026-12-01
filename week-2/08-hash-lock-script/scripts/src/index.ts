import { ccc } from "@ckb-ccc/core";
import { readFileSync } from "fs";
import "dotenv/config";

const testnetRPC = new ccc.JsonRpcTransportHttp("https://testnet.ckb.dev/");
const client = ccc.ClientPublicTestnet.new({ transport: testnetRPC });

const signer = new ccc.SignerCkbPrivateKey(client, process.env.PRIVATE_KEY as ccc.HexLike);
const { script: deployerLockScript } = await signer.getRecommendedAddressObj();

// Read the compiled binary
const binary = readFileSync("../contracts/hash-lock/build/release/hash-lock");
const binaryHex = "0x" + binary.toString("hex");

// Create a deployment transaction
export async function deploy() {
  const deployTx = ccc.Transaction.from({
    outputs: [{
      lock: deployerLockScript,  // The deployer owns the code cell
    }],
    outputsData: [binaryHex],   // The binary goes in the cell's data
  });

  // The cell needs enough capacity to store the binary
  // Capacity >= 8 (capacity) + lock_script_size + data_size bytes
  await deployTx.completeFeeBy(signer);
  await signer.signTransaction(deployTx);
  const deployTxHash = await client.sendTransaction(deployTx);
  console.log({ deployTxHash }); // 0xccff2c364b470959052abbf8e6834f84d5540270458340d7de474d0a5c4d8493
  return deployTxHash;
}

// This code_hash is used by other cells to reference our script
export function ckbBlake2b256(data: ccc.BytesLike) {
  const hash = new ccc.HasherCkb().update(data).digest();
  console.log({ hash });
  return hash;
}

// Creates a Hash-Locked Cell
export async function lock(codeHash: ccc.BytesLike) {
  // Choose a secret and compute its hash
  const preimage = "my-secret-value";
  const preimageBytes = new TextEncoder().encode(preimage);
  const preimageHash = ckbBlake2b256(preimageBytes); // 0xe52bc31c4e7a2a7649fbba8c76d295369d5bf11770ac0fc6491229a12f3fdef0

  // Construct the hash-lock script
  const hashLockScript = ccc.Script.from({
    codeHash,                 // Points to our deployed binary
    hashType: "data2",        // code_hash = hash of binary data
    args: preimageHash,       // The expected hash (32 bytes)
  });

  // Create a cell locked with the hash-lock
  const lockTx = ccc.Transaction.from({
    outputs: [{
      lock: hashLockScript, // Our custom lock!
    }],
    outputsData: ["0x"],
  });

  lockTx.outputs[0].capacity = 2_000_0000_0000n; // Lock 2000 CKB (2000*10^8 shannon)
  await lockTx.completeFeeBy(signer);
  await signer.signTransaction(lockTx);
  const lockTxHash = await client.sendTransaction(lockTx);
  console.log({ lockTxHash }); // 0xb3b17c997a97c813a985c384460283440d6988c5687591030c149fb73bb28429
  return lockTxHash;
}

// Unlocks the Cell
export async function unlock({ lockTxHash, recipientLockScript, deployTxHash, preimage }: {
  lockTxHash: ccc.BytesLike;
  recipientLockScript: ccc.ScriptLike;
  deployTxHash: ccc.BytesLike;
  preimage: string;
}) {
  // Build the unlock transaction
  const unlockTx = ccc.Transaction.from({
    inputs: [{
      previousOutput: {
        txHash: lockTxHash,
        index: 0,
      },
    }],
    outputs: [{
      lock: recipientLockScript,
    }],
    outputsData: ["0x"],
    cellDeps: [{
      outPoint: {
        txHash: deployTxHash, // Where the script binary is deployed
        index: 0,
      },
      depType: "code",
    }],
  });

  // Set the password to the witness
  const preimageBytes = new TextEncoder().encode(preimage);
  unlockTx.witnesses[0] = ckbBlake2b256(preimageBytes);

  // Set output capacity (locked amount minus fee)
  unlockTx.outputs[0].capacity = 1_999_9900_0000n; // ~2000 CKB minus fee

  // Send - no private key signature needed! The hash-lock only checks the preimage
  const unlockTxHash = await client.sendTransaction(unlockTx);
  console.log({ unlockTxHash }); // 0x0fa12aaebd7f5be99fcbccb4bf996ef44890405457c6c9d8144b9e7afebd204c
  return unlockTxHash;
}

// deploy();

// ckbBlake2b256(binary); // 0xb29bb4f0a863c9d4b0ad4a878a2c2852078b759108a288d925213d05075c51f9

// lock("0xb29bb4f0a863c9d4b0ad4a878a2c2852078b759108a288d925213d05075c51f9");

unlock({
  lockTxHash: "0xb3b17c997a97c813a985c384460283440d6988c5687591030c149fb73bb28429",
  recipientLockScript: deployerLockScript,
  deployTxHash: "0xccff2c364b470959052abbf8e6834f84d5540270458340d7de474d0a5c4d8493",
  preimage: "my-secret-value",
});
