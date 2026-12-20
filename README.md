# ckbuilder

A Builder Track repository documenting my weekly progress learning and developing on [Nervos CKB](https://docs.nervos.org/).

## About

This repository contains weekly reports, technical notes, proof of completed activities, troubleshooting records, and hands-on CKB contract projects. It focuses on the CKB Cell model, script development, local and testnet deployment, and dApp development with CCC.

## Weekly Reports

- Week 1: [CKB fundamentals and first smart contract](./week-1/README.md)
- Week 2: [Hash locks, dApps, and CCC](./week-2/README.md)
- Week 3: [Script debugging and Spore NFTs](./week-3/README.md)
- Week 4: [Type scripts, Molecule, and CKB-VM optimization](./week-4/README.md)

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

- [`week-4/`](./week-4/) — Type scripts, Molecule serialization, and CKB-VM cycle analysis.
  - [`10-type-script-counter/`](./week-4/10-type-script-counter/) — Counter contract with secure arithmetic and improved error handling.
  - [`11-molecule-serialization/`](./week-4/11-molecule-serialization/) — Molecule and TypeScript serialization experiments.
  - [`12-ckb-vm-deep-dive/`](./week-4/12-ckb-vm-deep-dive/) — Rust compiler optimization and CKB-VM cycle-cost experiments.
  - [`data-encoding/`](./week-4/data-encoding/) — Compact coordinate-based data encoding experiments.
  - [`blockers/`](./week-4/blockers/) — Troubleshooting notes for transaction construction.

## Hands-on Topics

- CKB Cell model and transaction structure
- Lock and Type scripts
- Hash lock and simple lock implementations
- CKB transfer, data storage, fungible tokens, and DOBs
- CCC addresses, transactions, and dApp development
- Rust and JavaScript contract development
- Script debugging, testing, and local DevNet deployment
- Spore NFT mint, view, transfer, and burn flows
- Type script counter and creation/update/destruction lifecycle testing
- Molecule serialization and compact data encoding
- CKB-VM cycle-cost measurement and Rust optimization behavior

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
