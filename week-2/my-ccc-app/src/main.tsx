import "./index.css";
import { ccc } from "@ckb-ccc/connector-react";
import { createRoot } from "react-dom/client";
import { StrictMode } from "react";
import { ToastContainer } from "react-toastify";
import App from "./App.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ccc.Provider name="Ariady CCC App" icon="/favicon.svg">
      <App />
    </ccc.Provider>

    <ToastContainer position="bottom-right" theme="colored" />
  </StrictMode>,
);
