# ckbuilder

A Builder Track repository documenting my weekly progress learning and developing on the [Nervos CKB](https://docs.nervos.org/) blockchain.

## About

This repository contains weekly reports, technical notes, proof of completed activities, troubleshooting records, and hands-on CKB contract projects. It focuses on the CKB Cell model, script development, local and testnet deployment, and dApp development with CCC.

## Weekly Reports

| Week | Report | Highlights |
| --- | --- | --- |
| 1 | [CKB fundamentals and first smart contract](./week-1/README.md) | DevNet setup, CKB concepts, JavaScript contracts, Lock and Type scripts |
| 2 | [Hash locks, dApps, and CCC](./week-2/README.md) | Hash locks, CKB exercises, xUDT/DOB tokens, Fiber, and CCC dApp development |
| 3 | [Script debugging and Spore NFTs](./week-3/README.md) | Debugging methodology, Spore full-cycle flows, Fiber node, and Perun |

## Repository Contents

- [`week-1/`](./week-1/) — CKB fundamentals, DevNet setup, and first contract experiments.
  - [`NOTES.md`](./week-1/NOTES.md) — Notes on the Cell model, CKByte, addresses, Nervos DAO, and core CKB concepts.
  - [`PROOF.md`](./week-1/PROOF.md) — Evidence of the CKB Academy transaction completed during Week 1.
  - [`hello-world/`](./week-1/hello-world/) — JavaScript contract project generated for CKB.
  - [`07-script-basics/`](./week-1/07-script-basics/) — Script Basics lesson covering Lock and Type scripts.
  - [`first-script/`](./week-1/first-script/) — First CKB script example.
  - [`blockers/`](./week-1/blockers/) — Development issues and troubleshooting notes.

- [`week-2/`](./week-2/) — Hash lock scripting, basic CKB exercises, and CCC applications.
  - [`08-hash-lock-script/`](./week-2/08-hash-lock-script/) — Hash lock contract and shell automation for project setup and debugging.
  - [`my-ccc-app/`](./week-2/my-ccc-app/) — CCC dApp covering CKB transfers, tokens, DOBs, and lock scripts.
  - [`blockers/`](./week-2/blockers/) — Screenshots and notes about Week 2 blockers.
  - [`assets/`](./week-2/assets/) — Screenshots, GIFs, and proof of completed exercises.

- [`week-3/`](./week-3/) — Script debugging, testing, and the Spore NFT protocol.
  - [`09-buggy-lock-script/`](./week-3/09-buggy-lock-script/) — Buggy lock script used to practice debugging and testing methodology.
  - [`assets/`](./week-3/assets/) — Screenshots and proof of completed exercises.
  - [`fiber-node/`](./week-3/fiber-node/) — Configuration for a local Fiber node.

## Hands-on Topics

- CKB Cell model and transaction structure
- Lock and Type scripts
- Hash lock and simple lock implementations
- CKB transfer, data storage, fungible tokens, and DOBs
- CCC addresses, transactions, and dApp development
- Rust and JavaScript contract development
- Script debugging, testing, and local DevNet deployment
- Spore NFT mint, view, transfer, and burn flows

## Technologies

- TypeScript
- JavaScript
- Rust
- CKB JavaScript VM
- CKB CLI / offCKB
- CKB CCC
- pnpm
- Jest
- esbuild
- Shell / Make
