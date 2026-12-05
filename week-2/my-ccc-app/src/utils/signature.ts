import type { ccc } from "@ckb-ccc/connector-react";

export const sign = ({ signer, message }: {
  signer: ccc.Signer;
  message: string | ccc.BytesLike;
}) => signer.signMessage(message);

export const verify = ({ signer, message, signature }: {
  signer: ccc.Signer;
  message: string | ccc.BytesLike;
  signature: string | ccc.Signature;
}) => signer.verifyMessage(message, signature);
