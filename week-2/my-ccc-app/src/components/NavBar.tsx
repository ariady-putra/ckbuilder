import { ccc } from "@ckb-ccc/connector-react";
import { useEffect, useState } from "react";
import DisconnectButton from "./DisconnectButton";

export default function NavBar() {
  const { signerInfo, wallet } = ccc.useCcc();

  const [nativeAddress, setNativeAddress] = useState("");
  const [ckbAddress, setCkbAddress] = useState("");
  const [balance, setBalance] = useState(0n);

  useEffect(() => {
    signerInfo?.signer.getInternalAddress().then(setNativeAddress);
    signerInfo?.signer.getRecommendedAddress().then(setCkbAddress);
    signerInfo?.signer.getBalance().then(setBalance);
  }, [signerInfo]);

  return (
    <div className="flex justify-between items-center sticky top-0 p-4">
      {/* Wallet */}
      <div className="flex items-center gap-3">
        <p className="font-bold font-mono text-sm">Connected: {wallet?.name}</p>
        <img src={wallet?.icon} className="max-h-6" />
      </div>

      {/* Address */}
      <div className="flex">
        <span className="font-bold font-mono text-sm">
          {ckbAddress.slice(0, 10)}...{ckbAddress.slice(-6)}
        </span>

        <span className="font-bold font-mono text-sm">&nbsp;</span>

        {nativeAddress !== ckbAddress && (
          <span className="font-bold font-mono text-sm">
            ({nativeAddress.slice(0, 6)}...{nativeAddress.slice(-4)})
          </span>
        )}
      </div>

      {/* Balance */}
      <span className="font-bold font-mono text-sm">
        {`CKB ${Number(ccc.fixedPointToString(balance)).toLocaleString(undefined, {
          maximumFractionDigits: 8,
        })}`}
      </span>

      <DisconnectButton />
    </div>
  );
}
