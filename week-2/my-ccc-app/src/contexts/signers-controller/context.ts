import { ccc } from "@ckb-ccc/connector-react";
import { createContext, useContext } from "react";

export const controller = new ccc.SignersController();
export const SignersControllerContext = createContext<ccc.SignersController>(controller);
export const useSignersController = () => useContext(SignersControllerContext);
