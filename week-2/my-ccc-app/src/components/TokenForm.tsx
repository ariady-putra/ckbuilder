import { ccc } from "@ckb-ccc/connector-react";
import { mint } from "../utils/token";
import { toast } from "react-toastify";
import { useRef, useState } from "react";

export default function TokenForm() {
  const signer = ccc.useSigner();

  const mintAmount = useRef<HTMLInputElement>(null);

  const [minting, setMinting] = useState(false);

  return (
    <form
      id="minter"
      className="fieldset gap-6"
      onSubmit={(e) => {
        e.preventDefault();
        setMinting(() => true);
        mint({ signer: signer!, amount: `${mintAmount.current?.value}` })
          .then((txHash) =>
            toast(
              <a href={`https://testnet.explorer.nervos.org/transaction/${txHash}`} target="_blank" rel="noreferrer" className="hover:underline">
                {txHash}
              </a>,
              { type: "success" },
            ),
          )
          .catch((error) => toast(`${error.message ?? error}`, { type: "error" }))
          .finally(() => setMinting(() => false));
      }}
    >
      <div className="flex flex-col gap-3">
        <fieldset className="fieldset w-full">
          <label className="flex flex-col items-start label w-full">
            <span className="font-bold text-base-content px-3">Mint amount:</span>

            <label className="input validator w-full font-mono not-dark:outline-success">
              <input
                id="mint-amount"
                type="number"
                min={1}
                step={1}
                className="grow text-base-content placeholder:text-base-content/75"
                placeholder="1234"
                required
                ref={mintAmount}
                readOnly={minting}
              />
            </label>
          </label>
        </fieldset>
      </div>

      <div className="flex justify-end w-full gap-3 not-dark:invert not-dark:saturate-75">
        <button id="mint" className="btn btn-primary" type="submit" disabled={minting}>
          <span className="loading" hidden={!minting} />
          Mint
        </button>

        <button className="btn btn-error btn-soft" type="reset" disabled={minting}>
          Reset
        </button>
      </div>
    </form>
  );
}
