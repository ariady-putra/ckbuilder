import { ccc } from "@ckb-ccc/connector-react";
import { useEffect, useState } from "react";
import { useSignersController } from "../contexts/signers-controller/context";

export default function CustomConnectButton() {
  const { client } = ccc.useCcc();
  const controller = useSignersController();
  const [wallets, setWallets] = useState<ccc.WalletWithSigners[]>();
  const [signers, setSigners] = useState<ccc.SignerInfo[]>();

  useEffect(() => {
    controller.refresh(client, setWallets);
  }, [controller, client]);

  if (wallets === undefined)
    return (
      <p className="font-bold text-sm">
        <span className="loading mx-1 px-1" />
        Loading wallets...
      </p>
    );

  if (!wallets.length) return <p className="font-bold text-error text-sm">No wallets discovered!</p>;

  if (signers?.length)
    return (
      <div className="flex flex-col gap-2">
        <p className="font-bold text-sm">Select Signer</p>

        <div className="join join-vertical aura aura-holo">
          {signers.map(({ signer, name }) => (
            <button key={name} className="btn btn-accent btn-soft" onClick={signer.connect}>
              {name}
            </button>
          ))}

          <button className="btn btn-error btn-soft" onClick={() => setSigners(() => undefined)}>
            Cancel
          </button>
        </div>
      </div>
    );

  return (
    <div className="flex flex-col gap-2">
      <p className="font-bold text-sm">Connect Wallet</p>

      <div className="join join-vertical aura aura-holo">
        {wallets.map((wallet) => (
          <button
            key={wallet.name}
            className="btn btn-accent btn-soft join-item"
            onClick={() => {
              const { signers } = wallet;
              if (signers.length === 1) {
                const [{ signer }] = signers;
                signer.connect();
              } else {
                setSigners(() => signers);
              }
            }}
          >
            <img src={wallet.icon} className="h-4" /> {wallet.name}
          </button>
        ))}
      </div>
    </div>
  );
}
