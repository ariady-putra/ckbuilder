import { ccc } from "@ckb-ccc/connector-react";

export async function transfer({ signer, toAddress, amount }: {
  signer: ccc.Signer;
  toAddress: string;
  amount: string;
}) {
  // Resolve the recipient's lock script from their address
  const { script: toLock } = await ccc.Address.fromString(toAddress, signer.client);

  // Declare what the transaction should produce
  const tx = ccc.Transaction.from({
    outputs: [{
      lock: toLock,
      capacity: ccc.fixedPointFrom(amount),
    }],
  });

  // CCC selects input cells to cover the outputs
  await tx.completeInputsByCapacity(signer);

  // CCC calculates the fee and adjusts the change output
  await tx.completeFeeBy(signer);

  // Sign and broadcast - returns the transaction hash
  const txHash = await signer.sendTransaction(tx);
  console.log("Transaction sent:", txHash);

  // Wait for the tx to be confirmed onchain
  const response = await signer.client.waitTransaction(txHash);
  console.log("Tx status:", response?.status);

  return txHash;
}
