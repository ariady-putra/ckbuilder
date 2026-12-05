import { ccc } from "@ckb-ccc/connector-react";
import { SignersControllerContext } from "./context";
import { useState, type ReactNode } from "react";

export default function CccProvider(props: { name?: string; icon?: string; children: ReactNode }) {
  const Children = () => <>{props.children}</>;

  const [controller] = useState(new ccc.SignersController());

  return (
    <SignersControllerContext.Provider value={controller}>
      <ccc.Provider name={props.name} icon={props.icon} signersController={controller}>
        <Children />
      </ccc.Provider>
    </SignersControllerContext.Provider>
  );
}
