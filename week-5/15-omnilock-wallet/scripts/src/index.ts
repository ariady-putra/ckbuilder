import { ccc } from "@ckb-ccc/core";

const testnetRPC = new ccc.JsonRpcTransportHttp("https://testnet.ckb.dev/");
const client = ccc.ClientPublicTestnet.new({ transport: testnetRPC });

const lockScript: ccc.Script = ccc.Script.from({
  codeHash: "0xf329effd1c475a2978453c8600e1eaf0bc2087ee093c3ee64cc96ec6847752cb",
  hashType: "data",

  // args: `0x01${"5ddF56f5C3BAc23B9527F42b420B5A73690A3D37"}`, // https://website-sooty-chi-72.vercel.app/lessons/15-omnilock-wallet
  // ckt1qrejnmlar3r452tcg57gvq8patctcgy8acync0hxfnyka35ywafvkqqpth04dawrhtprh9f87s45yz66wd5s50fhqvxd8f // ccc.Address.fromScript.toString()
  // ckt1qnejnmlar3r452tcg57gvq8patctcgy8acync0hxfnyka35ywafvkyjamat0tsa6cgae2fl59dpqkknndy9r6dcqcwxghf // deprecated address from testnet.explorer.nervos.org

  args: "0x125ddf56f5c3bac23b9527f42b420b5a73690a3d3700", // ccc.Address.fromString args
  // ckt1qrejnmlar3r452tcg57gvq8patctcgy8acync0hxfnyka35ywafvkqqjth04dawrhtprh9f87s45yz66wd5s50fhqqxg9920 // ccc.Address.fromScript.toString()
  // ckt1qrejnmlar3r452tcg57gvq8patctcgy8acync0hxfnyka35ywafvkqgjth04dawrhtprh9f87s45yz66wd5s50fhqqhvzz3f // "new" address format

  // args: `0x01${"5ddF56f5C3BAc23B9527F42b420B5A73690A3D37"}00`, // 0x01 prefix as per tutorial, 00 postfix as per ccc.Address.fromString args
  // ckt1qrejnmlar3r452tcg57gvq8patctcgy8acync0hxfnyka35ywafvkqqpth04dawrhtprh9f87s45yz66wd5s50fhqq2mxf24 // ccc.Address.fromScript.toString()

  // args: `0x12${"5ddf56f5c3bac23b9527f42b420b5a73690a3d37"}`, // just 0x12 prefix as per ccc.Address.fromString args, but without the 00 postfix
  // ckt1qrejnmlar3r452tcg57gvq8patctcgy8acync0hxfnyka35ywafvkqqjth04dawrhtprh9f87s45yz66wd5s50fhft8ylq // ccc.Address.fromScript.toString()
});
const address = ccc.Address.fromScript(lockScript, client);
console.log(`${address}`);

// ckt1qrejnmlar3r452tcg57gvq8patctcgy8acync0hxfnyka35ywafvkq--th04dawrhtprh9f87s45yz66wd5s50fhqq------

// @ckb-ccc/connector-react.signer.getRecommendedAddress()
ccc.Address
  .fromString("ckt1qrejnmlar3r452tcg57gvq8patctcgy8acync0hxfnyka35ywafvkqgjth04dawrhtprh9f87s45yz66wd5s50fhqqhvzz3f", client)
  .then(console.log);
// e {
//   script: B {
//     codeHash: '0xf329effd1c475a2978453c8600e1eaf0bc2087ee093c3ee64cc96ec6847752cb',
//     hashType: 'type',
//     args: '0x125ddf56f5c3bac23b9527f42b420b5a73690a3d3700'
//   },
//   prefix: 'ckt'
// }

// deprecated address from testnet.explorer.nervos.org
ccc.Address
  .fromString("ckt1qnejnmlar3r452tcg57gvq8patctcgy8acync0hxfnyka35ywafvkyjamat0tsa6cgae2fl59dpqkknndy9r6dcqcwxghf", client)
  .then(console.log);
// e {
//   script: B {
//     codeHash: '0xf329effd1c475a2978453c8600e1eaf0bc2087ee093c3ee64cc96ec6847752cb',
//     hashType: 'type',
//     args: '0x125ddf56f5c3bac23b9527f42b420b5a73690a3d3700'
//   },
//   prefix: 'ckt'
// }
