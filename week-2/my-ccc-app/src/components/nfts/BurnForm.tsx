import { burn } from "../../utils/nft";
import { ccc } from "@ckb-ccc/connector-react";
import { toast } from "react-toastify";
import { useRef, useState } from "react";

export default function BurnForm() {
  const signer = ccc.useSigner();

  const sporeId = useRef<HTMLInputElement>(null);

  const [loading, setLoading] = useState(false);

  return (
    <form
      className="fieldset gap-6"
      onSubmit={(e) => {
        e.preventDefault();
        setLoading(() => true);
        burn({
          signer: signer!,
          sporeId: `${sporeId.current?.value}`,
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
      <div className="flex flex-col gap-3">
        <fieldset className="fieldset w-full">
          <label className="flex flex-col items-start label w-full">
            <span className="font-bold text-base-content px-3">Spore ID:</span>

            <label className="input validator w-full font-mono not-dark:outline-success">
              <input
                id="sporeId"
                type="text"
                className="grow text-base-content placeholder:text-base-content/75"
                placeholder="0x..."
                required
                ref={sporeId}
                readOnly={loading}
              />
            </label>

            <p className="validator-hint hidden px-3 not-dark:invert">Required</p>
          </label>
        </fieldset>
      </div>

      <div className="flex justify-end w-full gap-3 not-dark:invert not-dark:saturate-75">
        <button className="btn btn-success" type="submit" disabled={loading}>
          <span className="loading" hidden={!loading} />
          Burn
        </button>

        <button className="btn btn-error btn-soft" type="reset" disabled={loading}>
          Reset
        </button>
      </div>
    </form>
  );
}
