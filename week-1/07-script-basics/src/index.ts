import { ccc, ClientPublicTestnet, JsonRpcTransportHttp, KnownScript } from "@ckb-ccc/core";
import { newLine } from "./util";

//#region Connect to the Testnet
const client = ClientPublicTestnet.new({
  transport: new JsonRpcTransportHttp("https://testnet.ckb.dev/"),
});

const tip = await client.getTip();

console.log(`Connected! Current block: ${tip}`);
newLine();
//#endregion

//#region Decode an Address to See Its Lock Script
const { script: lockScript } = await ccc.Address.fromString(
  "ckt1qrejnmlar3r452tcg57gvq8patctcgy8acync0hxfnyka35ywafvkqgjth04dawrhtprh9f87s45yz66wd5s50fhqqhvzz3f",
  client,
);

// lockScript now contains:
// {
//   code_hash: "0x9bd7e06f...",   <- SECP256K1-BLAKE160 identifier
//   hash_type: "type",            <- upgradeable reference
//   args: "0x4b1c..."             <- 20-byte pubkey hash
// }
console.log("Address.LockScript:", lockScript);
newLine();
//#endregion

//#region Fetch a Cell and Examine Its Scripts
let txHash = "0x"; // to be used later for: Explore Script Groups in a Transaction
const utxos = client.findCellsByLock(lockScript, undefined, true, "desc", 5);
for await (const { outPoint, cellOutput } of utxos) {
  console.log("Cell:", {
    OutPoint: outPoint,
    LockScript: cellOutput.lock,
    TypeScript: cellOutput.type ?? "(none)",
    Capacity: cellOutput.capacity,
  });
  newLine();

  txHash = outPoint.txHash;
}
//#endregion

//#region Look Up Known Script Deployments
const knownScripts: [string, KnownScript][] = [
  ["Secp256k1Blake160", ccc.KnownScript.Secp256k1Blake160],
  ["NervosDao", ccc.KnownScript.NervosDao],
];

for (const [name, script] of knownScripts) {
  const { cellDeps, ...info } = await client.getKnownScript(script);
  console.log(`${name}:`, info);
  newLine();
}
//#endregion

//#region Explore Script Groups in a Transaction
const txWithStatus = await client.getTransaction(txHash);
const tx = txWithStatus?.transaction;
const txJSON = JSON.stringify(tx, (_, v) => typeof v === "bigint" ? `${v}` : v, 2);
console.log("Transaction:", txJSON);
newLine();

// TODO:
// Count unique lock scripts across inputs
// Count unique type scripts across inputs and outputs
// Each unique script = one script group = one execution
//#endregion
