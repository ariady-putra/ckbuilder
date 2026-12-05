import { ccc } from "@ckb-ccc/connector-react";
import { sign, verify } from "../utils/signature";
import { toast } from "react-toastify";
import { useRef, useState } from "react";

export default function SignatureForm() {
  const signer = ccc.useSigner();

  const message = useRef<HTMLInputElement>(null);
  const signature = useRef<HTMLTextAreaElement>(null);

  const [signing, setSigning] = useState(false);
  const [verifying, setVerifying] = useState(false);

  return (
    <form className="fieldset gap-6">
      <div className="flex flex-col gap-3">
        <fieldset className="fieldset w-full">
          <label className="flex flex-col items-start label w-full">
            <span className="font-bold text-base-content px-3">Message:</span>

            <label className="input w-full font-mono not-dark:outline-success">
              <input
                id="message"
                type="text"
                className="grow text-base-content placeholder:text-base-content/75"
                placeholder="Hello, Nervos!"
                ref={message}
                readOnly={signing}
              />
            </label>
          </label>
        </fieldset>

        <fieldset className="fieldset w-full">
          <label className="flex flex-col items-start label w-full">
            <span className="font-bold text-base-content px-3">Signature:</span>
            <textarea id="signature" className="textarea font-mono text-base-content w-full" placeholder="0x..." ref={signature} readOnly={verifying} />
          </label>
        </fieldset>
      </div>

      <div className="flex justify-end w-full gap-3 not-dark:invert not-dark:saturate-75">
        <button
          className="btn btn-primary"
          type="button"
          disabled={signing}
          onClick={() => {
            setSigning(() => true);
            sign({ signer: signer!, message: `${message.current?.value}` })
              .then(({ signature }) => ((document.getElementById("signature") as HTMLTextAreaElement).value = signature))
              .catch((error) => toast(`${error.message ?? error}`, { type: "error" }))
              .finally(() => setSigning(() => false));
          }}
        >
          <span className="loading" hidden={!signing} />
          Sign
        </button>
        <button
          className="btn btn-secondary"
          type="button"
          disabled={verifying}
          onClick={() => {
            setVerifying(() => true);
            verify({ signer: signer!, message: `${message.current?.value}`, signature: `${signature.current?.value}` })
              .then((valid) => toast(`${valid}`, { type: valid ? "success" : "warning" }))
              .catch((error) => toast(`${error.message ?? error}`, { type: "error" }))
              .finally(() => setVerifying(() => false));
          }}
        >
          <span className="loading" hidden={!verifying} />
          Verify
        </button>

        <button className="btn btn-error btn-soft" type="reset" disabled={signing || verifying}>
          Reset
        </button>
      </div>
    </form>
  );
}
