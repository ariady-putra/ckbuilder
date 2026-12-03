import "./App.css";
import { ccc } from "@ckb-ccc/connector-react";
import ConnectButton from "./components/ConnectButton";
import Dashboard from "./components/Dashboard";

function App() {
  const { signerInfo } = ccc.useCcc();

  return <section id="center">{signerInfo ? <Dashboard /> : <ConnectButton />}</section>;
}

export default App;
