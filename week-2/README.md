# Builder Track Weekly Report - Week 2

- **Name:** Ariady Putra
- **Submitted On:** 07-Dec-2026

## Milestones

1. Continued ["Phase 2: Scripts & Smart Contracts"](https://website-sooty-chi-72.vercel.app/lessons)
   - Lesson 8: Writing a Hash Lock Script: created a [Shell script](./08-hash-lock-script/contracts/init.sh) to automate scaffolding a new Nervos contract project and configuring Rust environment

     | `./init.sh project-name`            |
     | ----------------------------------- |
     | <img src="./assets/images/i.gif" /> |

     | `./debug.sh`                         |
     | ------------------------------------ |
     | <img src="./assets/images/ii.gif" /> |

2. Basic exercises:
   - [Transfer CKB](https://docs.nervos.org/docs/dapp/transfer-ckb)
     - Screenshots: [here](./assets/images/proofs/exercises/1%20-%20Transfer%20CKB/)
     - TxHash: `0x01b6009c656d3ee31ccfb9fc5febcf108784556a2da152169662f2ccbf4bbe29`
   - [Store Data on Cell](https://docs.nervos.org/docs/dapp/store-data-on-cell)
     - Screenshots: [here](./assets/images/proofs/exercises/2%20-%20Store%20Data/)
     - TxHash: `0x6fe0778d63d0f1455b1da9f7a1c129f6127edc24d25063d02161010c939dbad5`
   - [Create Fungible Token](https://docs.nervos.org/docs/dapp/create-token)
     - Screenshots: [here](./assets/images/proofs/exercises/3%20-%20Mint%20Token/)
     - xUDT Args: `0x70e5da47f61443dd3c36a6479afb9ede28bdce71e191c125551c12678b16f0b300000000`
   - [Create DOB](https://docs.nervos.org/docs/dapp/create-dob)
     - Screenshots: [here](./assets/images/proofs/exercises/4%20-%20Mint%20DOB/)
     - Spore ID: `0x0ea6663c4e422016e623659a4b38d6b32296ecde47c34b7d020c9251e13b6a6e`
   - [Build a Simple Lock](https://docs.nervos.org/docs/dapp/simple-lock)
     - Screenshots: [here](./assets/images/proofs/exercises/5%20-%20Build%20Lock%20Script/)
     - Contract ScriptHash: `0xcd262cb39d9e83f63e5415a56a23982fb6ae79b993e3cf371c12fad71dd23519`
     - Contract Deployment TxHash: `0x2e42bac44626e32f8b8f24f602ee5aa58bc334b3c1f7de6d4ad96bd8ac5e933f`
     - Contract OutPoint: `0x2e42bac44626e32f8b8f24f602ee5aa58bc334b3c1f7de6d4ad96bd8ac5e933f:0`
     - ckb-js-vm OutPoint: `0x756fdaf0d1ba1d2e03dc13c71c967b24021bc054893a766ccee6879c468892d2:0`
     - HashLock Address: `ckt1qqlfk6l2mynmaa30edt0p3ulf773kuulxtwjy2l2cyxngmefrzldwqgqqrxjvt9nnk0g8a372s26263rnqhmdtnehxf78nehrsf044ca6g63jpqsdyg7f7p70y8pavhnn00ly0qaksldttujr8mk8et38zd0yyjeegqu7mhl`
     - Unlock TxHash: `0x5757fcd1d52696e9a1ca76c88225d03e35ccba9b1f652a17437e26389a7a5cf7`

3. Played with [CCC](https://docs.ckbccc.com/en)
   - project: [my-ccc-app](./my-ccc-app/)
   - deployed: https://ariady-ccc.web.app/
     <img src="./assets/images/proofs/ccc/live.png">

4. Learned more [technical details](https://docs.ckbccc.com/en/docs/concepts/cell-model#addresses) about CKB Address:

   > A CKB address is a `bech32m` encoding of a lock script. It combines the script's `codeHash`, `hashType`, and `args`, with a network prefix `ckb` for mainnet, or `ckt` for testnet.

5. Read ["CCC Core Concepts"](https://docs.ckbccc.com/en/docs/concepts).
   Interesting topics:
   - when you need to control over how change-capacity is handled: [custom change logic](https://docs.ckbccc.com/en/docs/concepts/transaction#advanced-custom-change-logic)
   - when you need to explicitly attach some scripts to the transaction: [adding cell dependencies](https://docs.ckbccc.com/en/docs/concepts/transaction#advanced-adding-cell-dependencies)
   - resolve custom address format: [`AddressResolver`](https://docs.ckbccc.com/en/docs/concepts/address) (could be used for your custom name-service)

6. Read ["CCC Guides"](https://docs.ckbccc.com/en/docs/guides)
   - playground: [proofs](./assets/images/proofs/ccc/playground/)

7. Learned and implemented Single-Use-Seal (SUS) xUDT pattern.

   If you're familiar with Cardano's CIP-68, the concept is very similar. On the outputs-side, there are at least 2 cells, 1 cell stores the token metadata (`Reference token` - Cardano terminology), and the remaining cells hold the _"physical"_ tokens (`User token` - Cardano terminology).

## Blockers

1. I haven't figured out how to hash some value onchain (with Rust). In the code example, they use `ckb_std::blake2b::new_blake2b()` to create a hasher, but `ckb_std::blake2b` isn't available for me.

2. When creating a DOB, if the image is too big, it might exceed transaction size limit.
   - the error looks like [this](./blockers/2.png)

3. When creating a DOB, if the image size is greater than the available capacity (CKB), the transaction will fail to be submitted.
   - the error looks like [this](./blockers/3.png)

4. The basic tutorial doesn't issue xUDT **with metadata**. It looks _broken_ on the explorer, no token name, and the amount is flagged as "unknown", likely because there's no `decimals` information.

5. Tokens minted with Single-Use-Seal (SUS) pattern based on the code [here](https://github.com/ckb-devrel/ccc/blob/edcfc8b44af964a94823de9ae4cd1e5e059179d2/packages/examples/src/issueUdtSus.ts) lacks token image (icon).

## Solutions

1. Unresolved yet.

2. Resize image.

3. Top-up funds.

4. Use [Single-Use-Seal (SUS) pattern](https://github.com/ckb-devrel/ccc/blob/edcfc8b44af964a94823de9ae4cd1e5e059179d2/packages/examples/src/issueUdtSus.ts), my implementation: [here](./my-ccc-app/src/utils/token.ts#L14) (with assumptions: the issuer must have multiple cells, and the remaining cells must be sufficient to cover the transaction fees). Token issuance TxHash: [`0xf7abb791249beb20bda870e75c583f6d857550b901ed440cb9b605fb74b78afe`](https://testnet.explorer.nervos.org/xudt/0xf7abb791249beb20bda870e75c583f6d857550b901ed440cb9b605fb74b78afe) (token name: `Week-2`, symbol: `W2`, amount: `100.00`, decimals: `2`).

5. Unresolved yet.

## Additional Resources

- Watched ["Introduction to CKB development"](https://www.youtube.com/watch?v=qteVuDGQbTc) (~20s mins.)

  The video discusses about a high-level overview of Nervos CKB development workflow: from unit testing -> local devnet deployment -> live testnet environment. The video also discusses about a usecase example: a book publishing dApp where the buyers could mint the book NFTs and the author gets paid, as well as other potential additional features such as upgrading the access rights and integration with other services in the ecosystem.

- Watched ["Introduction to Fiber Network and Hosted LSP"](https://www.youtube.com/watch?v=e_rr0K62XxY) (~9 mins.)

  The video discusses about a payment channel protocol available on Nervos CKB blockchain, Fiber Network. Where 2 parties can perform multiple payment transactions between eachother securely offchain and only settles once onchain at the end, thereby increasing the speed and scalability of the blockchain. Example usecases given are AI agents paying multiple API requests in crypto, and video game players exchanging game items.

- Watched ["What Makes a Startup Investable? An Investor's Perspective"](https://www.youtube.com/watch?v=UeVrk3Q4Zg0) (~20s mins.)

  While the video isn't technical, it's valuable to figure out what kind of project worth building on Nervos CKB. Key questions to ask before deciding on what to build:
  - What is the problem? Is the _pain_ real, and is the market big? What evidence shows people _want_ the solution?
  - Can we really execute and learn fast?
  - How would the business make money, and scale? Can it potentially grow efficiently and stay defensible? How would it endure?

  Interesting [checklist](./assets/images/Investment-Ready%20Checklist.png) (in-case you need some VC funding).
