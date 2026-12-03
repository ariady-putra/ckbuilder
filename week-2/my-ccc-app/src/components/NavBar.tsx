import { ccc } from "@ckb-ccc/connector-react";
import { useEffect, useState } from "react";
import DisconnectButton from "./DisconnectButton";

export default function NavBar() {
  const { signerInfo, wallet } = ccc.useCcc();

  const [internalAddress, setInternalAddress] = useState("");
  const [recommendedAddress, setRecommendedAddress] = useState("");
  const [balance, setBalance] = useState(0n);

  useEffect(() => {
    signerInfo?.signer.getInternalAddress().then(setInternalAddress);
    signerInfo?.signer.getRecommendedAddress().then(setRecommendedAddress);
    signerInfo?.signer.getBalance().then(setBalance);
  }, [signerInfo]);

  return (
    <div className="flex justify-between items-center sticky top-0 p-4">
      {/* Wallet Info */}
      <div className="flex items-center gap-3">
        <p className="font-bold font-mono text-sm">Connected: {wallet?.name}</p>
        <img src={wallet?.icon} className="max-h-6" />
      </div>

      {/* Address */}
      <div className="flex">
        {/* CKB Address */}
        <span className="font-bold font-mono text-sm">
          {recommendedAddress.slice(0, 10)}...{recommendedAddress.slice(-6)}
        </span>

        <span className="font-bold font-mono text-sm">&nbsp;</span>

        {/* ETH Address */}
        {internalAddress !== recommendedAddress && (
          <span className="font-bold font-mono text-sm">
            ({internalAddress.slice(0, 6)}...{internalAddress.slice(-4)})
          </span>
        )}
      </div>

      {/* Available Balance */}
      <span className="font-bold font-mono text-sm">CKB {Number(ccc.fixedPointToString(balance)).toLocaleString(undefined, { maximumFractionDigits: 8 })}</span>

      <DisconnectButton />
    </div>
  );
}
