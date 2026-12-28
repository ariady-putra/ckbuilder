# CKBuilder

[![Builder Track](https://img.shields.io/badge/Builder%20Track-Nervos%20CKB-ff4f00)](https://docs.nervos.org/)
[![Benchmarks](https://github.com/ariady-putra/ckbuilder/actions/workflows/bench-w5.yml/badge.svg)](https://github.com/ariady-putra/ckbuilder/actions/workflows/bench-w5.yml)
[![Rust](https://img.shields.io/badge/Rust-000000?logo=rust&logoColor=white)](https://www.rust-lang.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

A hands-on Builder Track documenting the journey from CKB fundamentals to smart contracts, dApps, token standards, and low-cost data serialization.

## Featured Work

| Project | Highlights |
| --- | --- |
| [CCC dApp](./week-2/my-ccc-app/) | React wallet integration, CKB transfers, fungible tokens, Spore NFTs, and lock-script flows |
| [Type Script counter](./week-4/10-type-script-counter/) | Secure Rust counter contract with creation, update, and destruction lifecycle tests |
| [Molecule examples](./week-4/11-molecule-serialization/) | Molecule encoding experiments and reusable TypeScript helpers |
| [CKB-VM deep dive](./week-4/12-ckb-vm-deep-dive/) | Rust optimization and cycle-cost experiments |
| [Compact serialization](./week-4/data-encoding/) | Coordinate-based encoding with zero-copy, direct field lookup, and adaptive offsets |
| [Omnilock research](./week-5/15-omnilock-wallet/) | Address construction experiments and Omnilock wallet investigation |

[View the CCC dApp](https://ariady-ccc.web.app)

<a href="https://ariady-ccc.web.app">
  <img src="./week-2/my-ccc-app/src/assets/hero.png" alt="Preview of the CCC dApp" width="720">
</a>

## Learning Journey

| Week | Focus | Report |
| --- | --- | --- |
| 1 | CKB fundamentals, DevNet setup, and the first smart contract | [Week 1](./week-1/README.md) |
| 2 | Hash locks, CCC transfers, tokens, DOBs, and dApps | [Week 2](./week-2/README.md) |
| 3 | Script debugging, testing, and Spore NFTs | [Week 3](./week-3/README.md) |
| 4 | Type scripts, Molecule serialization, and CKB-VM optimization | [Week 4](./week-4/README.md) |
| 5 | Omnilock, token composability, Molecule implementations, and compact serialization | [Week 5](./week-5/README.md) |

## Repository Structure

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

- [`week-5/`](./week-5/) — Omnilock, composability, and serialization benchmarks.
  - [`15-omnilock-wallet/`](./week-5/15-omnilock-wallet/) — Omnilock address and wallet experiments.
  - [`ccc-mol/`](./week-5/ccc-mol/) — CCC Molecule benchmarks and advanced examples.
  - [`core-mol/`](./week-5/core-mol/) — CKB JavaScript standard library Molecule experiments.
  - [`blockers/`](./week-5/blockers/) — Research notes and known issues.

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
- Omnilock universal lock-script research
- Token standards and composability patterns
- Benchmarks for JavaScript and Rust serialization implementations

## Run a Project

Each directory is an independent experiment. Use the project's local README and package configuration for exact dependencies and commands. For example:

```bash
# Run the CCC Molecule benchmarks
cd week-5/ccc-mol
pnpm install --frozen-lockfile
pnpm dev:advanced

# Run the CCC dApp locally
cd ../../week-2/my-ccc-app
pnpm install
pnpm dev
```

Requirements vary by project, but the environment typically uses Node.js, pnpm, Rust, Cargo, CKB CLI/offCKB, and Docker.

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
