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
   - implemented NFT full-cycle (mint-view-transfer-burn), deployed at https://ariady-ccc.web.app/
     <img src="./assets/images/proofs/spore/live.png" />

3. Dove deeper into **Spore Protocol** - https://docs.spore.pro
   - learned about `immortal` (unburnable NFT) Spores: [implementation](../week-2/my-ccc-app/src/utils/nft.ts#L34)

4. Learned about **Fiber Network** - https://www.fiber.world/docs
   - Ran a Native Node ([Docker](./fiber-node/)): [proof](./assets/text/proofs/fiber/info.txt)
     - [backup](./fiber-node.backup-before-v0.10.1/) (`key` file is intentionally gitignored, even when it's encrypted)

5. TODO: Learn about **Perun** - https://github.com/perun-network/perun-ckb-contract#perun-ckb-contracts-

## Blockers

1. TODO

## Solutions

1. TODO

## Additional Resources
