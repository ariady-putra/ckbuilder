import { ccc } from "@ckb-ccc/core";
import * as assert from "node:assert";

export async function submitTx({ signer, tx }: {
  signer: ccc.Signer,
  tx: ccc.Transaction,
}) {
  await tx.completeFeeBy(signer);
  await signer.signTransaction(tx);

  console.log("Sending transaction...");
  const txHash = await signer.client.sendTransaction(tx);
  console.log({ txHash });

  console.log("Awaiting confirmations...");
  const response = await signer.client.waitTransaction(txHash);
  console.log({ status: response?.status });

  return txHash;
}

export function ckbBlake2b256(data: ccc.BytesLike) {
  const hash = new ccc.HasherCkb().update(data).digest();
  console.log({ hash });
  return hash;
}

export function counterToHex(value: number): string {
  const buffer = new ArrayBuffer(8);
  const view = new DataView(buffer);
  view.setBigUint64(0, BigInt(value), true); // true = little-endian

  const bytes = new Uint8Array(buffer);

  return "0x" + Array.from(bytes).map(
    b =>
      b.toString(16).padStart(2, "0")
  ).join("");
}

assert.equal(counterToHex(0), "0x0000000000000000");
assert.equal(counterToHex(1), "0x0100000000000000");
assert.equal(counterToHex(256), "0x0001000000000000");

export function hexToCounter(value: string): number {
  const num = ccc.numLeFromBytes(value);
  return Number(num);
}

[0, 1, 256].forEach(
  (val) =>
    assert.equal(
      hexToCounter(counterToHex(val)), // Convert val to hex and back
      val,                             // Expected
    )
);
