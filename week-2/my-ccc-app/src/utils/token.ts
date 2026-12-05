import { ccc } from "@ckb-ccc/connector-react";

export async function mint({ signer, amount }: {
  signer: ccc.Signer;
  amount: ccc.NumLike;
}) {
  const { script: minterLockScript } = await signer.getRecommendedAddressObj();
  console.log({ minterLockScript });

  const mintTokenScript = await ccc.Script.fromKnownScript(
    signer.client,
    ccc.KnownScript.XUdt,
    minterLockScript.hash(),
  );
  console.log({ mintTokenScript });

  const baseTokenScript = await signer.client.getKnownScript(ccc.KnownScript.XUdt);
  const [baseTokenScriptCell] = await signer.client.getCellDeps(baseTokenScript.cellDeps);

  const token = new ccc.udt.Udt(baseTokenScriptCell.outPoint, mintTokenScript, {
    // TODO: executor: ccc.ssri.ExecutorJsonRpc.new({
    //   transport: new ccc.JsonRpcTransportHttp(""), // probably not this
    // }),
  });
  const { res: tx } = await token.mint(signer, [{ to: minterLockScript, amount }]);

  // CCC selects input cells to cover the outputs
  await tx.completeInputsByCapacity(signer);

  // CCC calculates the fee and adjusts the change output
  await tx.completeFeeBy(signer);

  // Sign and broadcast - returns the transaction hash
  const txHash = await signer.sendTransaction(tx);
  console.log("Token minted:", txHash);

  // Wait for the tx to be confirmed onchain
  const response = await signer.client.waitTransaction(txHash);
  console.log("Tx status:", response?.status);

  return txHash;
}
