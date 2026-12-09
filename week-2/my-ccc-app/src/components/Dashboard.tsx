import NavBar from "./NavBar";
import NftForm from "./NftForm";
import SignatureForm from "./SignatureForm";
import TokenForm from "./TokenForm";
import TransferForm from "./TransferForm";

export default function Dashboard() {
  return (
    <div className="w-full h-dvh">
      <NavBar />

      <div className="tabs tabs-box m-2 p-4 not-dark:invert">
        <input type="radio" name="ariady-ccc" className="tab font-bold font-mono text-base-content text-sm" aria-label="Transfer" defaultChecked />
        <div className="tab-content">
          <TransferForm />
        </div>

        <input type="radio" name="ariady-ccc" className="tab font-bold font-mono text-base-content text-sm" aria-label="Sign/Verify" />
        <div className="tab-content">
          <SignatureForm />
        </div>

        <input type="radio" name="ariady-ccc" className="tab font-bold font-mono text-base-content text-sm" aria-label="Token" />
        <div className="tab-content">
          <TokenForm />
        </div>

        <input type="radio" name="ariady-ccc" className="tab font-bold font-mono text-base-content text-sm" aria-label="NFT" />
        <div className="tab-content">
          <NftForm />
        </div>
      </div>
    </div>
  );
}
