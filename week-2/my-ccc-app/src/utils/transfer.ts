import { ccc } from "@ckb-ccc/connector-react";
import { completeAndSend } from "./transaction";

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

  return completeAndSend({ signer, tx });
}
