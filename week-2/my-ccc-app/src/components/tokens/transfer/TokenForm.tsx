import { ccc } from "@ckb-ccc/connector-react";
import { useRef, useState } from "react";
import { transfer } from "../../../utils/token";
import { toast } from "react-toastify";

export default function TokenForm(props: { xudtArgs: string; xudtAmount: bigint }) {
  const { xudtArgs, xudtAmount } = props;

  const signer = ccc.useSigner();

  const toAddress = useRef<HTMLInputElement>(null);
  const amount = useRef<HTMLInputElement>(null);

  const [loading, setLoading] = useState(false);

  return (
    <form
      id={`${xudtArgs}.tokenForm`}
      onSubmit={(e) => {
        e.preventDefault();
        setLoading(() => true);
        transfer({
          signer: signer!,
          toAddress: `${toAddress.current?.value}`,
          amount: BigInt(`${amount.current?.value}`),
          xudtArgs,
        })
          .then((txHash) =>
            toast(
              <a href={`https://testnet.explorer.nervos.org/transaction/${txHash}`} target="_blank" rel="noreferrer" className="hover:underline">
                {txHash}
              </a>,
              { type: "success" },
            ),
          )
          .catch((error) => toast(`${error.message ?? error}`, { type: "error" }))
          .finally(() => setLoading(() => false));
      }}
    >
      <table className="m-3">
        <tbody className="text-sm">
          <tr>
            <td className="text-start">xUDT Args</td>
            <td>:</td>
            <td className="font-mono font-bold text-start">
              <span className="mx-1">{xudtArgs}</span>
            </td>
          </tr>
          <tr>
            <td className="text-start">Available amount</td>
            <td>:</td>
            <td className="font-mono font-bold text-end">
              <span className="mx-1">{Number(xudtAmount).toLocaleString()}</span>
            </td>
          </tr>
        </tbody>
      </table>

      <div className="space-y-6">
        <div className="flex flex-col gap-3">
          <fieldset className="fieldset w-full">
            <label className="flex flex-col items-start label w-full">
              <span className="font-bold text-base-content px-3">To address:</span>

              <label className="input validator w-full font-mono not-dark:outline-success">
                <input
                  id={`${xudtArgs}.toAddress`}
                  type="text"
                  className="grow text-base-content placeholder:text-base-content/75"
                  placeholder="ckt1abcdef...123456"
                  required
                  ref={toAddress}
                  readOnly={loading}
                />
              </label>

              <p className="validator-hint hidden px-3 not-dark:invert">Required</p>
            </label>
          </fieldset>

          <fieldset className="fieldset w-full">
            <label className="flex flex-col items-start label w-full">
              <span className="font-bold text-base-content px-3">Amount:</span>

              <label className="input validator w-full font-mono not-dark:outline-success">
                <input id="amount" type="number" className="grow text-base-content placeholder:text-base-content/75" required ref={amount} readOnly={loading} />
              </label>

              <p className="validator-hint hidden px-3 not-dark:invert">Required</p>
            </label>
          </fieldset>
        </div>

        <div className="flex justify-end w-full gap-3 not-dark:invert not-dark:saturate-75">
          <button className="btn btn-success" type="submit" disabled={loading}>
            <span className="loading" hidden={!loading} />
            Send
          </button>

          <button className="btn btn-error btn-soft" type="reset" disabled={loading}>
            Reset
          </button>
        </div>
      </div>
    </form>
  );
}
