# CKB

CKB is a public and permissionless **layer-1 blockchain**. It is also referred to as Nervos. It prioritizes [security and decentralization](https://docs.nervos.org/docs/ckb-fundamentals/nervos-blockchain#multi-layer-architecture). [Multiple instances of CKB-VM can execute different smart contracts concurrently](https://docs.nervos.org/docs/ckb-fundamentals/nervos-blockchain#programming-on-nervos), which enables substantial scaling improvements. [Nervos uses NC-MAX (a PoW-based consensus algorithm)](https://docs.nervos.org/docs/ckb-fundamentals/nervos-blockchain#consensus), it splits transactions confirmation process into 2 steps: **propose** & **commit** ([thereby allowing transactions to be fully propagated before being committed](https://docs.nervos.org/docs/ckb-fundamentals/consensus#improved-block-propagation)). The hashing function used by Nervos is [Eaglesong](https://docs.nervos.org/docs/ckb-fundamentals/consensus#eaglesong-hash-function) (it's [32-byte BLAKE2b](https://docs.nervos.org/docs/ckb-fundamentals/ckbhash)).

## Cell Model

The CKB blockchain adopts the **Cell Model**. If you're familiar with Bitcoin, it's essentially the UTxO Model but with extended features to store data and some scripts. An Unspent Output is called a **Live Cell**, and a Spent Output is called a **Dead Cell**. A [Cell](https://docs.nervos.org/docs/tech-explanation/cell) is the smallest and fundamental unit in Nervos CKB, used for storing states. Its structure is as follows:

```
Cell: {
  capacity: HexString; // shannon
  lock: Script; // validates who can spend the UTxO
  type: Script; // validates how the UTxO can be spent (optional)
  data: HexString; // bytes
}
```

CKB does not run scripts one by one. It first groups the inputs or outputs by script and runs the same script only once (source: [Role of the type script](https://academy.ckb.dev/courses/basic-theory)).

## CKByte

The term "CKB" may also refer to **CKByte**, it is the native token of Nervos.

- 1 CKB = 1 byte data storage on Nervos
- 100-million shannons = 1 CKB

CKByte is used as the fee currency for:

- **Cycles** (computation)
- **Tx Fees** (security)
- **State Rent** (storage - min CKB per UTxO)

**Cycles** compensate miners based on the computational resources used to verify a transaction as measured by CKB-VM.

There is no limit on the cycles for an individual transaction or script, BUT [it is limited by `max_block_cycles`](https://docs.nervos.org/docs/getting-started/how-ckb-works#cycles) (on CKB Mainnet `MIRANA`, it's `3,500,000,000`).

**Tx Fees** are paid to miners for providing the computing power.

**State Rent** compensates miners for providing storage space.

There must be at least 61 CKB per Cell, recommended: at least 62 CKB (sources: https://docs.nervos.org/docs/getting-started/how-ckb-works#how-transaction-works, https://docs.nervos.org/docs/tech-explanation/capacity#capacity-mini).

## CKB Address

A [CKB address](https://docs.ckbccc.com/en/docs/concepts/cell-model#addresses) is a `bech32m` encoding of a lock script. It combines the script's `codeHash`, `hashType`, and `args`, with a network prefix `ckb` for mainnet, or `ckt` for testnet. An example of a CKB address:

```
ckb1qzda0cr08m85hc8jlnfp3zer7xulejywt49kt2rr0vthywaa50xwsqdnnw7qkdnnclfkg59uzn8umtfd2kwxceqxwquc4
```

Components:

- Human-readable part: `ckb` for mainnet, `ckt` for testnet
- Separator: always `1`
- Data part: base32 encoded
- Checksum: the last 6 characters

(source: https://docs.nervos.org/docs/ckb-fundamentals/ckb-address)

## Consensus

As mentioned earlier, Nervos uses NC-MAX (a PoW-based consensus algorithm). Every node can participate in the consensus process either [by mining to produce new blocks, or by verifying new blocks are valid](https://github.com/nervosnetwork/rfcs/blob/master/rfcs/0002-ckb/0002-ckb.md#3-consensus).

Differences between NC-MAX and Bitcoin's Nakamoto Consensus:

- NC-MAX decouples transactions confirmation into 2 steps (**propose** & **commit**) to eliminate bottleneck in block propagation
- NC-MAX dynamically adjusts the block interval, increasing throughput when network latency improves
- NC-MAX makes selfish mining unprofitable regardless of how the attacker divides its mining power among honest mining, selfish mining and idle, and how many epochs the attack involves

(source: https://github.com/nirenzang/rfcs/blob/master/rfcs/0020-ckb-consensus-protocol/0020-ckb-consensus-protocol.md#technical-overview)

## Nervos DAO

CKB holders may stake their tokens in [Nervos DAO](https://docs.nervos.org/docs/assets-token-standards/economics#nervos-dao). CKB locked in Cells (state rent) [cannot be placed in Nervos DAO](https://docs.nervos.org/docs/assets-token-standards/economics#state-rent).

Nervos DAO's lock period is 180 epochs (about 30 days), it is consistent regardless of network conditions because an epoch in Nervos CKB is set about 4 hours of real time, regardless of hash rate changes (source: https://github.com/truthixify/learn-ckb-in-45-minutes/blob/main/notes/08-since-field.md#why-the-dao-uses-epoch-based-locks).

## Script

A script in Nervos CKB is a binary executable on the CKB-VM. CKB-VM is a crypto agnostic virtual machine, a RISC-V instruction set based VM for executing both onchain and offchain code.

If the program returns a code of 0, we consider the Script successful; any non-zero return codes will be considered Script failures. If any Script in a transaction fails, the transaction will not be included onchain (all or nothing).

The structure of a Script:

```
Script: {
  code_hash: H256; // identifies which onchain program to run
  hash_type: ScriptHashType; // data | data1 | data2 | type
  args: JsonBytes; // parameters passed to the Script, used to customize behavior
}
```

The combination of `code_hash` and `hash_type` tells CKB how to locate the Script code.

Some common built-in scripts:

- **SECP256K1-BLAKE160** (Lock Script)
  The default ownership script. Verifies a SECP256K1 signature against a Blake-160 hash of the signer's public key. Used by virtually all standard CKB addresses. The `args` field contains the 20-byte pubkey hash.

- **SECP256K1-BLAKE160-MULTISIG** (Lock Script)
  An M-of-N multisignature lock script. Requires M signatures from a set of N authorized public keys to spend a cell. The `args` field encodes the multisig configuration: a reserved byte, require_first_n count, threshold (M), total pubkey count (N), followed by the Blake-160 hashes of all N pubkeys. Also supports time-locked spending via the transaction's `since` field.

- **Nervos DAO** (Type Script)
  CKB's built-in savings mechanism. Users deposit CKB into cells with the Nervos DAO type script and earn interest from CKB's secondary issuance. The type script validates the deposit and withdrawal state machine: deposits must have specific data, withdrawals must wait a minimum lock period, and interest calculations must be correct.

- **xUDT** (Type Script)
  The extensible User Defined Token standard. Validates that token amounts are conserved across transactions (inputs >= outputs, unless the minter is involved). The `args` field identifies the token issuer, and extension scripts can add custom logic like whitelists, blacklists, or transfer restrictions.
