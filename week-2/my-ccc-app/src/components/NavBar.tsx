import { ccc } from "@ckb-ccc/connector-react";
import { useEffect, useState } from "react";
import CopyButton from "./CopyButton";
import DisconnectButton from "./DisconnectButton";

export default function NavBar() {
  const { wallet } = ccc.useCcc();
  const signer = ccc.useSigner();

  const [nativeAddress, setNativeAddress] = useState("");
  const [ckbAddress, setCkbAddress] = useState("");
  const [balance, setBalance] = useState(0n);

  useEffect(() => {
    signer?.getInternalAddress().then(setNativeAddress);
    signer?.getRecommendedAddress().then(setCkbAddress);
    signer?.getBalance().then(setBalance);
  }, [signer]);

  return (
    <div className="flex justify-between items-center backdrop-blur-xl sticky top-0 p-4 z-50">
      {/* Wallet */}
      <div className="flex items-center gap-3">
        <p className="font-bold font-mono text-sm">Connected: {wallet?.name}</p>
        <img src={wallet?.icon} className="max-h-6" />
      </div>

      {/* Address */}
      <div className="flex">
        <div className="space-x-1">
          <span className="font-bold font-mono text-sm">
            {ckbAddress.slice(0, 10)}...{ckbAddress.slice(-6)}
          </span>
          <CopyButton data={ckbAddress} />
        </div>

        <span className="font-bold font-mono text-sm">&nbsp;</span>

        {nativeAddress !== ckbAddress && (
          <div className="space-x-1">
            <span className="font-bold font-mono text-sm">
              ({nativeAddress.slice(0, 6)}...{nativeAddress.slice(-4)})
            </span>
            <CopyButton data={nativeAddress} />
          </div>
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
