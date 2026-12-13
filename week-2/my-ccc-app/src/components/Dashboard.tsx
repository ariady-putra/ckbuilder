import NavBar from "./NavBar";
import NftForm from "./NftForm";
import SignatureForm from "./SignatureForm";
import TokenForm from "./TokenForm";
import TransferForm from "./TransferForm";

export default function Dashboard() {
  return (
    <div className="w-full h-dvh">
      <NavBar />

      <div className="tabs tabs-box gap-1 m-2 p-4 not-dark:invert">
        <input
          type="radio"
          name="ariady-ccc"
          className="tab bg-info font-bold font-mono text-info-content text-sm not-checked:not-hover:brightness-67 not-checked:not-hover:grayscale-67 not-checked:not-hover:opacity-67"
          aria-label="Transfer"
          defaultChecked
        />
        <div className="tab-content">
          <TransferForm />
        </div>

        <input
          type="radio"
          name="ariady-ccc"
          className="tab bg-success font-bold font-mono text-success-content text-sm not-checked:not-hover:brightness-67 not-checked:not-hover:grayscale-67 not-checked:not-hover:opacity-67"
          aria-label="Sign/Verify"
        />
        <div className="tab-content">
          <SignatureForm />
        </div>

        <input
          type="radio"
          name="ariady-ccc"
          className="tab bg-warning font-bold font-mono text-warning-content text-sm not-checked:not-hover:brightness-67 not-checked:not-hover:grayscale-67 not-checked:not-hover:opacity-67"
          aria-label="Token"
        />
        <div className="tab-content">
          <TokenForm />
        </div>

        <input
          type="radio"
          name="ariady-ccc"
          className="tab bg-error font-bold font-mono text-error-content text-sm not-checked:not-hover:brightness-67 not-checked:not-hover:grayscale-67 not-checked:not-hover:opacity-67"
          aria-label="NFT"
        />
        <div className="tab-content">
          <NftForm />
        </div>
      </div>
    </div>
  );
}
