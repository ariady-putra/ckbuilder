import { ccc } from "@ckb-ccc/connector-react";
import { issue } from "../../utils/token";
import { toast } from "react-toastify";
import { useRef, useState } from "react";

export default function IssueForm() {
  const signer = ccc.useSigner();

  const tokenName = useRef<HTMLInputElement>(null);
  const tokenSymbol = useRef<HTMLInputElement>(null);
  // const tokenImage = useRef<HTMLInputElement>(null);
  const tokenDecimals = useRef<HTMLInputElement>(null);

  const issueAmount = useRef<HTMLInputElement>(null);

  const [loading, setLoading] = useState(false);

  return (
    <form
      id="issuer"
      className="fieldset gap-6"
      onSubmit={(e) => {
        e.preventDefault();
        setLoading(() => true);
        issue({
          signer: signer!,
          token: {
            name: `${tokenName.current?.value}`,
            symbol: `${tokenSymbol.current?.value}`,
            // image: `${tokenImage.current?.value}`,
            decimals: parseInt(`${tokenDecimals.current?.value}`),
            amount: `${issueAmount.current?.value}`,
          },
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
            <span className="font-bold text-base-content px-3">Token name:</span>

            <label className="input validator w-full font-mono not-dark:outline-success">
              <input
                id="tokenName"
                type="text"
                className="grow text-base-content placeholder:text-base-content/75"
                placeholder="Token Name"
                required
                ref={tokenName}
                readOnly={loading}
              />
            </label>

            <p className="validator-hint hidden px-3 not-dark:invert">Required</p>
          </label>
        </fieldset>

        <fieldset className="fieldset w-full">
          <label className="flex flex-col items-start label w-full">
            <span className="font-bold text-base-content px-3">Token symbol:</span>

            <label className="input validator w-full font-mono not-dark:outline-success">
              <input
                id="tokenSymbol"
                type="text"
                className="grow text-base-content placeholder:text-base-content/75"
                placeholder="SMBL"
                required
                ref={tokenSymbol}
                readOnly={loading}
              />
            </label>

            <p className="validator-hint hidden px-3 not-dark:invert">Required</p>
          </label>
        </fieldset>

        {/* <fieldset className="fieldset w-full">
          <label className="flex flex-col items-start label w-full">
            <span className="font-bold text-base-content px-3">Token image:</span>

            <label className="input validator w-full font-mono not-dark:outline-success">
              <input
                id="tokenImage"
                type="text"
                className="grow text-base-content placeholder:text-base-content/75"
                placeholder="https://... | ipfs://..."
                required
                ref={tokenImage}
                readOnly={loading}
              />
            </label>

            <p className="validator-hint hidden px-3 not-dark:invert">Required</p>
          </label>
        </fieldset> */}

        <fieldset className="fieldset w-full">
          <label className="flex flex-col items-start label w-full">
            <span className="font-bold text-base-content px-3">Token decimals:</span>

            <label className="input validator w-full font-mono not-dark:outline-success">
              <input
                id="tokenDecimals"
                type="number"
                min={0}
                max={255}
                step={1}
                className="grow text-base-content placeholder:text-base-content/75"
                placeholder="8"
                required
                ref={tokenDecimals}
                readOnly={loading}
              />
            </label>

            <p className="validator-hint hidden px-3 not-dark:invert">Required</p>
          </label>
        </fieldset>

        <fieldset className="fieldset w-full">
          <label className="flex flex-col items-start label w-full">
            <span className="font-bold text-base-content px-3">Issue amount:</span>

            <label className="input validator w-full font-mono not-dark:outline-success">
              <input
                id="issueAmount"
                type="number"
                min={tokenDecimals.current?.value ? 10 ^ -tokenDecimals.current.value : undefined}
                step={tokenDecimals.current?.value ? 10 ^ -tokenDecimals.current.value : undefined}
                className="grow text-base-content placeholder:text-base-content/75"
                required
                ref={issueAmount}
                readOnly={loading}
              />
            </label>

            <p className="validator-hint hidden px-3 not-dark:invert">Required</p>
          </label>
        </fieldset>
      </div>

      <div className="flex justify-end w-full gap-3 not-dark:invert not-dark:saturate-75">
        <button id="issue" className="btn btn-primary" type="submit" disabled={loading}>
          <span className="loading" hidden={!loading} />
          Issue
        </button>

        <button className="btn btn-error btn-soft" type="reset" disabled={loading}>
          Reset
        </button>
      </div>
    </form>
  );
}
