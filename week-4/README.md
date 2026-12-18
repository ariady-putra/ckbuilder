# Builder Track Weekly Report - Week 4

- **Name:** Ariady Putra
- **Submitted On:** 21-Dec-2026

## Milestones

1. Continued ["Phase 2: Scripts & Smart Contracts"](https://website-sooty-chi-72.vercel.app/lessons)
   - Lesson 10: Type Script: [On-Chain Counter](./10-type-script-counter/)

     While implementing the counter contract, I identified several areas for improvement over the tutorial code to move it closer to production standards:
     - **Performance**: Optimized cell data loading process into a single pass.
     - **Security**: Replaced raw arithmetic with `checked_sub` to explicitly prevent underflow vulnerability.
     - **Maintainability**:
       - Replaced error number constants with `#[repr(i8)] enum Error` for type-safe error handling
       - Implemented `throw!` macro, improving ergonomics when writing smart contracts
     - **Robustness**: Refined the `match` logic for **Creation**/**Update**/**Destruction** flows

     Source code: [here](./10-type-script-counter/contracts/counter/contracts/counter/src/main.rs)

   - Lesson 11: [Molecule Serialization](./11-molecule-serialization/)
     - installed `moleculec` via `cargo` as described [here](https://github.com/nervosnetwork/moleculec-es#usage)
       - `npm install -g moleculec-es` as instructed on the tutorial page is no longer working with the following [error message](./blockers/mol.md)
       - `molecule-es` executable is no longer available; available executable are: `moleculec`, `moleculec-c`, `moleculec-rust`, `moleculec-rust-lazy-reader`
         <img src="./assets/images/proofs/mol.png" />
     - Implemented `revert!` and `require!` macros, improving ergonomics when writing smart contracts.
     - Rewrote [`molecule-types.ts`](./11-molecule-serialization/scripts/src/molecule-types.ts) using CCC (only for functions discusssed in the tutorial)
       - `encode` - Encodes UTF-8 string to bytes
       - `packByte32FromString` - Encodes UTF-8 string to 32-byte hex string
       - `packTokenInfo` - Encodes token info object to bytes
       - `packFixVec` - Encodes bytes to fix vec format
       - `packDynVec` - Encodes fix vecs to dyn vec

     Contract code: [here](./11-molecule-serialization/contracts/molecule-demo/contracts/molecule-demo/src/main.rs)

## Blockers

1. I was struggling with transaction construction using `ckb_testtool` (Rust). I was creating unit tests for https://website-sooty-chi-72.vercel.app/lessons/10-type-script-counter in Rust, `test_counter_creation` (0 inputs - 1 output) runs successfully, but `test_counter_destruction` (1 input - 0 outputs) failed with `find contract out point by data_hash`.

## Solutions

1. It turned out, `find contract out point by data_hash` message wasn't about the `type` script. I did not attach any `lock` script in the `input` cell. So the solution is to create an [`always_succeed`](./10-type-script-counter/contracts/counter/contracts/always_succeed/src/main.rs) lock-script and attach it to the input.

## On Progress

- Ideating for a basic app. I've already built a [web-app](https://ariady-ccc.web.app) (source code: [`week-2/my-ccc-app`](../week-2/my-ccc-app/)); so I'll come up with another app idea, ideally involving at least a smart contract I write myself.
