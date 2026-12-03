import { ccc } from "@ckb-ccc/connector-react";

export default function ConnectButton() {
  const { open } = ccc.useCcc();

  return (
    <div className="aura aura-glow">
      <button type="button" className="btn btn-accent btn-soft" onClick={open}>
        Connect Wallet
      </button>
    </div>
  );
}
