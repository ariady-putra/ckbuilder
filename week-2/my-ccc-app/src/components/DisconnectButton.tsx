import { ccc } from "@ckb-ccc/connector-react";

export default function DisconnectButton() {
  const { disconnect } = ccc.useCcc();

  return (
    <button type="button" className="btn btn-error btn-soft" onClick={disconnect}>
      Disconnect
    </button>
  );
}
