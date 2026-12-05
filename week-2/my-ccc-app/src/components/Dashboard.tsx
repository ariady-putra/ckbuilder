import NavBar from "./NavBar";
import SignatureForm from "./SignatureForm";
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
      </div>
    </div>
  );
}
