import { ccc } from "@ckb-ccc/connector-react";
import { toast } from "react-toastify";
import { useRef, useState } from "react";
import { view } from "../../utils/token";

export default function ViewForm() {
  const { client } = ccc.useCcc();

  const uniqueScriptArgs = useRef<HTMLInputElement>(null);

  const [loading, setLoading] = useState(false);

  return (
    <form
      id="viewer"
      className="fieldset gap-6"
      onSubmit={(e) => {
        e.preventDefault();
        setLoading(() => true);
        view({ client, uniqueScriptArgs: `${uniqueScriptArgs.current?.value}` })
          .then(({ name, symbol, decimals }) =>
            toast(
              <table className="text-start">
                <tbody>
                  <tr>
                    <td>Token name</td>
                    <td>:</td>
                    <td>
                      <span className="font-bold font-mono mx-1">{name}</span>
                    </td>
                  </tr>
                  <tr>
                    <td>Token symbol</td>
                    <td>:</td>
                    <td>
                      <span className="font-bold font-mono mx-1">{symbol}</span>
                    </td>
                  </tr>
                  <tr>
                    <td>Token decimals</td>
                    <td>:</td>
                    <td>
                      <span className="font-bold font-mono mx-1">{decimals}</span>
                    </td>
                  </tr>
                </tbody>
              </table>,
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
            <span className="font-bold text-base-content px-3">Unique script args:</span>

            <label className="input validator w-full font-mono not-dark:outline-success">
              <input
                id="uniqueScriptArgs"
                type="text"
                className="grow text-base-content placeholder:text-base-content/75"
                placeholder="0x..."
                required
                ref={uniqueScriptArgs}
                readOnly={loading}
              />
            </label>

            <p className="validator-hint hidden px-3 not-dark:invert">Required</p>
          </label>
        </fieldset>
      </div>

      <div className="flex justify-end w-full gap-3 not-dark:invert not-dark:saturate-75">
        <button id="view" className="btn btn-primary" type="submit" disabled={loading}>
          <span className="loading" hidden={!loading} />
          Query
        </button>

        <button className="btn btn-error btn-soft" type="reset" disabled={loading}>
          Reset
        </button>
      </div>
    </form>
  );
}
