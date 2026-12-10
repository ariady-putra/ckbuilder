import { ccc } from "@ckb-ccc/connector-react";
import { toast } from "react-toastify";
import { useRef, useState } from "react";
import { view } from "../../utils/nft";

export default function ViewForm() {
  const { client } = ccc.useCcc();

  const clusterId = useRef<HTMLInputElement>(null);
  const sporeId = useRef<HTMLInputElement>(null);

  const [name, setName] = useState<string>();
  const [description, setDescription] = useState<string>();
  const [image, setImage] = useState<any>();
  const [immortal, setImmortal] = useState<boolean>();

  const [loading, setLoading] = useState(false);

  return (
    <>
      <form
        id="viewer"
        className="fieldset gap-6"
        onSubmit={(e) => {
          e.preventDefault();
          setLoading(() => true);
          view({
            client,
            clusterId: `${clusterId.current?.value}`,
            sporeId: `${sporeId.current?.value}`,
          })
            .then(({ name, description, image, immortal }) => {
              setName(() => name);
              setDescription(() => description);
              setImage(() => image);
              setImmortal(() => immortal);
              (document.getElementById("viewerDialog") as HTMLDialogElement).showModal();
            })
            .catch((error) => toast(`${error.message ?? error}`, { type: "error" }))
            .finally(() => setLoading(() => false));
        }}
      >
        <div className="flex flex-col gap-3">
          <fieldset className="fieldset w-full">
            <label className="flex flex-col items-start label w-full">
              <span className="font-bold text-base-content px-3">Cluster ID:</span>

              <label className="input validator w-full font-mono not-dark:outline-success">
                <input
                  id="clusterId"
                  type="text"
                  className="grow text-base-content placeholder:text-base-content/75"
                  placeholder="0x..."
                  required
                  ref={clusterId}
                  readOnly={loading}
                />
              </label>

              <p className="validator-hint hidden px-3 not-dark:invert">Required</p>
            </label>
          </fieldset>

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
          <button id="view" className="btn btn-primary" type="submit" disabled={loading}>
            <span className="loading" hidden={!loading} />
            Query
          </button>

          <button className="btn btn-error btn-soft" type="reset" disabled={loading}>
            Reset
          </button>
        </div>
      </form>

      <dialog id="viewerDialog" className="modal not-dark:invert">
        <div className="modal-box">
          <div className="flex justify-center items-center gap-1">
            <h3 className="font-bold text-base-content text-lg">{name}</h3>
            {immortal && (
              <span className="font-bold badge badge-primary badge-xs my-auto px-1" title="This NFT cannot be burned.">
                Immortal
              </span>
            )}
          </div>

          <p className="text-base-content py-4">{description}</p>

          <img src={image} className="rounded-box shadow-xl not-dark:invert" />

          <div className="modal-action">
            <form method="dialog">
              {/* if there is a button in form, it will close the modal */}
              <button className="btn btn-neutral">Close</button>
            </form>
          </div>
        </div>
      </dialog>
    </>
  );
}
