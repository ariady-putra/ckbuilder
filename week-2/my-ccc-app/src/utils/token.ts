import { ccc } from "@ckb-ccc/connector-react";

export type Token = {
  name: string;
  symbol: string;
  // image: string;
  amount: string | number | bigint;
  decimals: number;
};

/**
 * Original code: https://github.com/ckb-devrel/ccc/blob/edcfc8b44af964a94823de9ae4cd1e5e059179d2/packages/examples/src/issueUdtSus.ts
 */
export async function issue({ signer, token }: {
  signer: ccc.Signer;
  token: Token;
}) {
  const issuer = await signer.getRecommendedAddressObj();

  // Reserve a `seal` cell with the assumption that the issuer has multiple cells
  // and the remaining cells are sufficient to pay for the tx fees
  const seal = await signer.findCells({
    outputData: null, // if outputData != null, the cell might hold some script
    script: null, // if script != null, the cell might have some spending logic
  }).next();
  const sealCell = seal.value as ccc.Cell;
  await signer.client.cache.markUnusable(sealCell.outPoint);

  // Lock a cell to be consumed during token issuance as a part of the requirements
  const singleUseLockScript = await ccc.Script.fromKnownScript(
    signer.client,
    ccc.KnownScript.SingleUseLock,
    sealCell.outPoint.toBytes(),
  );
  async function getIssuerTxHash({ signer, singleUseLockScript }: {
    signer: ccc.Signer;
    singleUseLockScript: ccc.Script;
  }) {
    const tx = ccc.Transaction.from({
      outputs: [{ lock: singleUseLockScript }],
    });

    await tx.completeInputsByCapacity(signer);
    await tx.completeFeeBy(signer);

    const txHash = await signer.sendTransaction(tx);
    const response = await signer.client.waitTransaction(txHash);
    console.log("getIssuerTxHash status:", response?.status);

    return txHash;
  }

  // Prepare `type` scripts
  const xudtScript = await ccc.Script.fromKnownScript(
    signer.client,
    ccc.KnownScript.XUdt,
    singleUseLockScript.hash(),
  );
  const uniqueScript = await ccc.Script.fromKnownScript(
    signer.client,
    ccc.KnownScript.UniqueType,
    "00".repeat(32), // placeholder - will be replaced below with the real TypeId once inputs are known
  );

  // Calculate `issueAmount`
  const tokenAmount = ccc.fixedPointFrom(token.amount, token.decimals);
  const issueAmount = ccc.numLeToBytes(tokenAmount, 16);

  // Construct `tokenMetadata`
  const tokenName = ccc.bytesFrom(token.name.slice(0, 255), "utf8");
  const tokenSymbol = ccc.bytesFrom(token.symbol.slice(0, 255), "utf8");
  // const tokenImage = ccc.bytesFrom(token.image.slice(0, 255), "utf8");
  const tokenMetadata = ccc.bytesConcat(
    ccc.numToBytes(token.decimals, 1),
    ccc.numToBytes(tokenName.length, 1),
    tokenName,
    ccc.numToBytes(tokenSymbol.length, 1),
    tokenSymbol,
    // ccc.numToBytes(tokenImage.length, 1),
    // tokenImage,
  );

  // Build tx
  const tx = ccc.Transaction.from({
    inputs: [
      { previousOutput: sealCell.outPoint },
      {
        previousOutput: {
          txHash: await getIssuerTxHash({ signer, singleUseLockScript }),
          index: 0,
        },
      },
    ],
    outputs: [
      { lock: issuer.script, type: xudtScript },
      { lock: issuer.script, type: uniqueScript },
    ],
    outputsData: [issueAmount, tokenMetadata],
  });

  // Attach scripts
  await tx.addCellDepsOfKnownScripts(signer.client, [
    ccc.KnownScript.SingleUseLock,
    ccc.KnownScript.XUdt,
    ccc.KnownScript.UniqueType,
  ]);

  // CCC selects input cells to cover the outputs
  await tx.completeInputsByCapacity(signer);

  // uniqueScript args must be a TypeId derived from the first input and output index
  // which is only known once inputs are finalized above
  const typeIdHash = ccc.hashTypeId(tx.inputs[0], 1);
  const typeIdBytes = ccc.bytesFrom(typeIdHash).subarray(0, 20);
  tx.outputs[1].type!.args = ccc.hexFrom(typeIdBytes);
  console.log("Unique script args:", tx.outputs[1].type?.args);

  // CCC calculates the fee and adjusts the change output
  await tx.completeFeeBy(signer);

  // Sign and broadcast - returns the transaction hash
  const txHash = await signer.sendTransaction(tx);
  console.log("Token issued:", txHash);

  // Wait for the tx to be confirmed onchain
  const response = await signer.client.waitTransaction(txHash);
  console.log("Tx status:", response?.status);

  return txHash;
}

export async function view({ client, uniqueScriptArgs }: {
  client: ccc.Client;
  uniqueScriptArgs: string;
}) {
  const uniqueScript = await ccc.Script.fromKnownScript(
    client,
    ccc.KnownScript.UniqueType,
    uniqueScriptArgs,
  );

  const unique = await client.findCellsByType(uniqueScript).next();
  const uniqueCell = unique.value as ccc.Cell;

  const bz = ccc.bytesFrom(uniqueCell.outputData);
  const tokenDecimals = bz[0];

  let b = 2;
  let l = bz[b - 1];
  const tokenName = ccc.bytesTo(bz.subarray(b, b + l), "utf8");

  b = 3 + l;
  l = bz[b - 1];
  const tokenSymbol = ccc.bytesTo(bz.subarray(b, b + l), "utf8");

  return {
    name: tokenName,
    symbol: tokenSymbol,
    decimals: tokenDecimals,
  };
}

export async function transfer({ signer, xudtArgs, toAddress, amount }: {
  signer: ccc.Signer;
  xudtArgs: string;
  toAddress: string;
  amount: bigint;
}) {
  const xudtScript = await ccc.Script.fromKnownScript(
    signer.client,
    ccc.KnownScript.XUdt,
    xudtArgs,
  );

  const baseTokenScript = await signer.client.getKnownScript(ccc.KnownScript.XUdt);
  const [baseTokenScriptCell] = await signer.client.getCellDeps(baseTokenScript.cellDeps);

  const token = new ccc.udt.Udt(baseTokenScriptCell.outPoint, xudtScript);

  const { script: toLock } = await ccc.Address.fromString(toAddress, signer.client);

  let { res: tx } = await token.transfer(signer, [
    { to: toLock, amount },
  ]);

  tx = await token.completeBy(tx, signer);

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
