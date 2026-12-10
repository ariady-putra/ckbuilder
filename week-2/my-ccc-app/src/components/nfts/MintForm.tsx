import { ccc } from "@ckb-ccc/connector-react";
import { mint } from "../../utils/nft";
import { toast } from "react-toastify";
import { useRef, useState } from "react";

export default function MintForm() {
  const signer = ccc.useSigner();

  const nftName = useRef<HTMLInputElement>(null);
  const nftDescription = useRef<HTMLInputElement>(null);
  const nftImage = useRef<HTMLInputElement>(null);
  const nftImmortal = useRef<HTMLInputElement>(null);

  const [loading, setLoading] = useState(false);

  return (
    <form
      id="minter"
      className="fieldset gap-6"
      onSubmit={(e) => {
        e.preventDefault();
        setLoading(() => true);
        mint({
          signer: signer!,
          nft: {
            name: `${nftName.current?.value}`,
            description: `${nftDescription.current?.value}`,
            image: `${nftImage.current?.value}`,
            immortal: `${nftImmortal.current?.checked}` === "true",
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
            <span className="font-bold text-base-content px-3">NFT name:</span>

            <label className="input validator w-full font-mono not-dark:outline-success">
              <input
                id="nftName"
                type="text"
                className="grow text-base-content placeholder:text-base-content/75"
                placeholder="NFT Name"
                required
                ref={nftName}
                readOnly={loading}
              />
            </label>

            <p className="validator-hint hidden px-3 not-dark:invert">Required</p>
          </label>
        </fieldset>

        <fieldset className="fieldset w-full">
          <label className="flex flex-col items-start label w-full">
            <span className="font-bold text-base-content px-3">NFT description:</span>

            <label className="input validator w-full font-mono not-dark:outline-success">
              <input
                id="nftDescription"
                type="text"
                className="grow text-base-content placeholder:text-base-content/75"
                placeholder="NFT description."
                required
                ref={nftDescription}
                readOnly={loading}
              />
            </label>

            <p className="validator-hint hidden px-3 not-dark:invert">Required</p>
          </label>
        </fieldset>

        <fieldset className="fieldset w-full">
          <label className="flex flex-col items-start label w-full">
            <span className="font-bold text-base-content px-3">NFT image:</span>

            <label className="input validator w-full font-mono not-dark:outline-success">
              <input
                id="nftImage"
                type="text"
                className="grow text-base-content placeholder:text-base-content/75"
                placeholder="https://...jpg"
                defaultValue="https://i.ytimg.com/vi/2GfrHN-ed2Q/maxresdefault.jpg"
                required
                ref={nftImage}
                readOnly={loading}
              />
            </label>

            <p className="validator-hint hidden px-3 not-dark:invert">Required</p>
          </label>
        </fieldset>

        <label className="label mx-3">
          <span className="font-bold text-base-content">Immortal?</span>
          <input type="checkbox" className="checkbox border" defaultChecked ref={nftImmortal} />
        </label>
      </div>

      <div className="flex justify-end w-full gap-3 not-dark:invert not-dark:saturate-75">
        <button id="mint" className="btn btn-primary" type="submit" disabled={loading}>
          <span className="loading" hidden={!loading} />
          Mint
        </button>

        <button className="btn btn-error btn-soft" type="reset" disabled={loading}>
          Reset
        </button>
      </div>
    </form>
  );
}
