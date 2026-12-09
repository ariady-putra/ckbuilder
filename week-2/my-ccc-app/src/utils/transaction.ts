import type { ccc } from "@ckb-ccc/connector-react";

export async function completeAndSend({ signer, tx }: {
  signer: ccc.Signer;
  tx: ccc.Transaction;
}) {
  // CCC selects input cells to cover the outputs
  await tx.completeInputsByCapacity(signer);

  // CCC calculates the fee and adjusts the change output
  await tx.completeFeeBy(signer);

  // Sign and broadcast - returns the transaction hash
  const txHash = await signer.sendTransaction(tx);
  console.log("Tx hash:", txHash);

  // Wait for the tx to be confirmed onchain
  const response = await signer.client.waitTransaction(txHash);
  console.log("Tx status:", response?.status);

  return txHash;
}
