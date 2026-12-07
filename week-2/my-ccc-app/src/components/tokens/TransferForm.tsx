import { ccc } from "@ckb-ccc/connector-react";
import { useEffect, useState } from "react";
import TokenForm from "./transfer/TokenForm";

type Args = string;
type Amount = bigint;
export type XUDTs = Record<Args, Amount>;

export default function TransferForm() {
  const signer = ccc.useSigner();

  const [xudts, setXudts] = useState<XUDTs>();

  useEffect(() => {
    (async () => {
      if (!signer) return;
      const xudtScript = await signer.client.getKnownScript(ccc.KnownScript.XUdt);

      const xudts: XUDTs = {};
      const cells = signer.findCells({});
      for await (const cell of cells) {
        if (cell.cellOutput.type?.codeHash === xudtScript.codeHash) {
          const { args } = cell.cellOutput.type;

          const outputData = ccc.bytesFrom(cell.outputData);
          const tokenAmount = ccc.numLeFromBytes(outputData);

          xudts[args] = (xudts[args] ?? 0n) + tokenAmount;
        }
      }

      setXudts(() => ({ ...xudts }));
    })();
  }, [signer]);

  if (!xudts) return <span>Loading...</span>;
  if (!Object.keys(xudts).length) return <span>You have no xUDT Tokens</span>;

  return (
    <div className="flex flex-col gap-6">
      {Object.keys(xudts).map((args) => (
        <TokenForm key={args} xudtArgs={args} xudtAmount={xudts[args]} />
      ))}
    </div>
  );
}
