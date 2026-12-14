# Builder Track Weekly Report - Week 3

- **Name:** Ariady Putra
- **Submitted On:** 14-Dec-2026

## Milestones

1. Continued ["Phase 2: Scripts & Smart Contracts"](https://website-sooty-chi-72.vercel.app/lessons)
   - Lesson 9: [Script Debugging and Testing](./09-buggy-lock-script/).
     Key takeaways:
     - **Debugging methodology**:
       1. Read the Error
       2. Reproduce Locally
       3. Add Debug Prints
       4. Isolate the Bug
       5. Fix and Verify

     - **Common mistakes**:
       1. Off-by-One in Args Reading
       2. Wrong Witness Index
       3. Incorrect Hash Comparison Length
       4. Missing Error Return After Hash Mismatch

     - **Testing layers**:
       1. Positive Tests (Happy Path)
       2. Negative Tests (Error Paths)
       3. Boundary Tests
       4. Index Tests
       5. Mock Transaction Tests
       6. Unit Tests in Rust
       7. Integration Tests on Devnet

2. Read about **Spore protocol** - https://docs.ckbccc.com/en/docs/guides/spore-protocol
   - implemented NFT full-cycle (mint-view-transfer-burn), deployed at https://ariady-ccc.web.app
     <img src="./assets/images/proofs/spore/live.png" />

3. Dove deeper into **Spore Protocol** - https://docs.spore.pro
   - Learned about `immortal` (unburnable NFT) Spores: [implementation](../week-2/my-ccc-app/src/utils/nft.ts#L34)

4. Learned about **Fiber Network** - https://www.fiber.world/docs
   - Ran a Native Node ([Docker](./fiber-node/)): [proof](./assets/text/proofs/fiber/info.txt)
     - [backup](./fiber-node.backup-before-v0.10.1/) (`key` file is intentionally gitignored, even when it's encrypted)

5. Learned about **Perun** - https://hyperledger-labs.github.io/perun-doc/index.html

   Key takeaways:
   - Perun is a framework for building blockchain-agnostic payment and state channel apps.
   - payment/state channel increases blockchain transaction throughput by moving much of the activities offchain and only submitting/settling a handful of transactions to the main chain.
   - it works by locking user assets onchain, update the balance between users offchain, and only submit the aggregated result to settle on the main chain.

6. Polished the [app](https://ariady-ccc.web.app) I built showcasing several CCC functionalities such as CKB Transfer, Signature Verification, Token and NFT minting (issuance), querying, transferring, and burning (melting).
   | https://ariady-ccc.web.app |
   |:--------------------------:|
   | <img src="./assets/images/ccc/live.png" /> |

7. Experimented with tools mentioned at [CKB AI](https://ckb-ai.ckbdev.com) page, but the [repo](./ckb-ai/) is intentionally [gitignored](../.gitignore#L3) at the moment because I'm still hesitant paying big AI companies subscription fees.
   - researched Claude Code vs Codex, found out a tip to use Claude Code for planning and Codex for execution as described here: https://www.datacamp.com/blog/codex-vs-claude-code, because Claude Code burns tokens faster but has more depth for planning while Codex is more efficient to execute tasks.

## Next Step

- Ideating for a basic app. I've already built a [web-app](https://ariady-ccc.web.app) mentioned [above](#L51) (source code: [here](../week-2/my-ccc-app/)); so I'll come up with another app idea, ideally involving at least a smart contract I write myself.
