import "./App.css";
import { ccc } from "@ckb-ccc/connector-react";
import ConnectButton from "./components/ConnectButton";
import Dashboard from "./components/Dashboard";

function App() {
  const signer = ccc.useSigner();

  return (
    <section id="center">
      {signer ? ( // isConnected?
        <Dashboard />
      ) : (
        <ConnectButton />
      )}
    </section>
  );
}

export default App;
