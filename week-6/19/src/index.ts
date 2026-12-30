import { ccc } from "@ckb-ccc/core";
import * as assert from "node:assert";

const devnetRPC = new ccc.JsonRpcTransportHttp("http://127.0.0.1:8114");
const client = ccc.ClientPublicTestnet.new({ transport: devnetRPC });

const lock = ccc.Script.from({
  codeHash: "0x9bd7e06f3ecf4be0f2fcd2188b23f1b9fcc88e5d4b65a8637b17723bbda3cce8",
  hashType: "type",
  args: "0x8e42b1999f265a0078503c4acec4d5e134534297",
});

const address = ccc.Address.fromScript(lock, client);
assert.equal(address, "ckt1qzda0cr08m85hc8jlnfp3zer7xulejywt49kt2rr0vthywaa50xwsqvwg2cen8extgq8s5puft8vf40px3f599cytcyd8");

const balance = await client.getBalanceSingle(lock);
console.log({
  [`${address}`]: balance,
  ckb: Number(ccc.fixedPointToString(balance)).toLocaleString(undefined, { minimumFractionDigits: 8 }),
});
