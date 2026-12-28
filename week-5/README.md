# Builder Track Weekly Report - Week 5

- **Name:** Ariady Putra
- **Submitted On:** 28-Dec-2026

## Milestones

1. Optimized the space efficiency of my proposed data serialization format further, while maintaining zero-copy and near-instant decoding.
   The reduction in the encoded data size is achieved by introducing **adaptive offset byte size**.

   ### Adaptive Offset Byte Size

   Adaptive offset byte size allows different parts of the object to use the smallest possible _byte-scheme_ to determine the size of each offset-byte.
   The header structure becomes as follows:

   ```
   Header: [byte-scheme][offset-0][offset-1]..repeat..[offset-last]
   ```

   Concrete example:

   ```
   Header: [1, 6, 9, 12, 13, 18]
   ```

   This means:
   - `[1]`: byte-scheme 1 (offset byte size for this group is 1-byte)
   - `[6, 9, ..]`: the boundary offsets/indices of each item in the group
   - `[.., 18]`: `[18]` is the last item end-bound, which also serves as the total message length of this group

   Another example:

   ```
   Header: [2, 0, 5, 0, 12, .., ..]
   ```

   This means:
   - `[2]`: byte-scheme 2 (offset byte size for this group is 2-byte)
   - `[0, 5]`: the start index of the first item is $\text{numLeFromBytes}([0,5]) = {1280}$ and the total message length of this group is **located** at `[1278..1280]`

   The implication is that the root object might use a larger byte-scheme while nested objects with short length use a smaller byte-scheme.
   For example:

   ```json
   { // Header with byte-scheme:2 [2, c1, c1, c2, c2, .., ..]
     "parent": "Large root object",
     "children": [
       { // Header with byte-scheme:1 [1, n, t, l]
         "name": "Child 1", // [n..t]
         "ticker": "CLD1",  // [t..l]
       },
       ...,
       { // Header with byte-scheme:1 [1, n, t, l]
         "name": "Child Z", // [n..t]
         "ticker": "CLDZ",  // [t..l]
       },
     ],
     ...,
   }
   ```

   **NOTES**:
   - [TypeScript encoder](../week-4/data-encoding/scripts/src/s11n.ts#L78) supports up until **byte-scheme**:`255` (maximum message length: ${256}^{255}$, ~until the memory blows)
   - [Rust encoder](../week-4/data-encoding/contracts/encoding/tests/src/lib.rs#L136) supports up until **byte-scheme**:`7` (maximum message length: ${256}^{7}$, ~72petabytes including the header)

   ### Format Comparison

   Sample data:

   ```json
   { "name": "CKB", "symbol": "CKB", "decimals": 8, "totalSupply": 33600000000 }
   ```

   (Molecule vs JSON vs Protobuf comparison source: [here](https://website-sooty-chi-72.vercel.app/lessons/11-molecule-serialization))

   | Format            | Size      | Canonical | Zero-copy | Schema    |
   | ----------------- | --------- | --------- | --------- | --------- |
   | JSON              | ~80 bytes | No        | No        | Implicit  |
   | Protobuf          | ~35 bytes | No        | Partial   | .proto    |
   | Molecule (struct) | 81 bytes  | Yes       | Yes       | .mol      |
   | before            | 22 bytes  | No        | Yes       | Agreement |
   | after             | 18 bytes  | No        | Yes       | Agreement |

   ```ts
   const data = { name: "CKB", symbol: "CKB", decimals: 8, totalSupply: 33600000000 };

   const encoded = encode(data);
   console.log(encoded);
   // before:
   // Uint8Array(22) [
   //   10,  0, 13,  0, 16,   0,  17,
   //    0, 22,  0, 67, 75,  66,  67,
   //   75, 66,  8,  0, 80, 183, 210,
   //    7
   // ]

   // after:
   // Uint8Array(18) [
   //    1,   6,   9, 12, 13, 18, 67,
   //   75,  66,  67, 75, 66,  8,  0,
   //   80, 183, 210,  7
   // ]

   const decoded = {
     name: toString(decode(encoded, 0)),
     symbol: toString(decode(encoded, 1)),
     decimals: toNumber(decode(encoded, 2)),
     totalSupply: toNumber(decode(encoded, 3)),
   };
   assert.deepEqual(decoded, data);
   ```

   #### Before

   ```log
   [contract debug] decoded name: [67, 75, 66]: Ok("CKB")
   [contract debug] estimated cost: 76 cycles
   [contract debug]
   [contract debug] decoded symbol: [67, 75, 66]: Ok("CKB")
   [contract debug] estimated cost: 76 cycles
   [contract debug]
   [contract debug] decoded decimals: [8]: 8
   [contract debug] estimated cost: 76 cycles
   [contract debug]
   [contract debug] decoded totalSupply: [0, 80, 183, 210, 7]: 33600000000
   [contract debug] estimated cost: 76 cycles
   ```

   #### After

   ```log
   [contract debug] decoded name: [67, 75, 66]: Ok("CKB")
   [contract debug] estimated cost: 78 cycles
   [contract debug]
   [contract debug] decoded symbol: [67, 75, 66]: Ok("CKB")
   [contract debug] estimated cost: 78 cycles
   [contract debug]
   [contract debug] decoded decimals: [8]: 8
   [contract debug] estimated cost: 78 cycles
   [contract debug]
   [contract debug] decoded totalSupply: [0, 80, 183, 210, 7]: 33600000000
   [contract debug] estimated cost: 78 cycles
   ```

   Decoding complexity remains $O(\text{depth})$. For this flat record, each field is retrieved in $O(1)$ because $\text{depth} = 1$.

   Source code: [here](../week-4/data-encoding/)

2. Finished ["Phase 3: Token Standards & Composability"](https://website-sooty-chi-72.vercel.app/lessons)
   - Lesson 13: xUDT: [Fungible Tokens](../week-2/my-ccc-app/src/utils/token.ts)

     This refreshes what I've learned in [Week-2](https://ariady-ccc.web.app)

   - Lesson 14: [Spore: NFTs on CKB](../week-2/my-ccc-app/src/utils/nft.ts)

     Another refresher. But there's still some new information I just discovered, the list of supported content types:
     - `text`: `plain` (UTF-8 text) and `markdown` (for markdown-formatted text)
     - `image`: `png`, `jpg`/`jpeg`, `svg+xml`, `gif`
     - `audio`: `mp3`
     - `video`: `mp4`
     - `application`: `json` and `lua` script
     - `model`: `obj` (3D model)

     The `application/lua` type is especially noteworthy. By storing Lua scripts as Spore content, developers can create **Programmable Digital Objects** (DOBs) whose behavior is defined entirely onchain. A Lua DOB can have rules for how it _levels up_, what it displays based on time or other onchain state, or even interact with other DOBs.
     - minted a Lua Interactive DOB (tx_hash: [`0x409eae8c320ed1becee8621cb147f63c90802e281dca7a1c8c0731b66489e8cb`](https://testnet.explorer.nervos.org/transaction/0x409eae8c320ed1becee8621cb147f63c90802e281dca7a1c8c0731b66489e8cb))

   - Lesson 15: Omnilock: [Universal Lock Script](./15-omnilock-wallet)

     Nervos CKB's Omnilock Universal Script is very interesting to me because for each user address on blockchains with supported verification logic, there's already a CKB Address _reserved_ for them.

   - Lesson 16: [Composability Patterns](https://website-sooty-chi-72.vercel.app/lessons/16-composability-patterns)

     Other than the key considerations mentioned in the article, probably I just want to share about the importance of designing your dApp around ["UTxO Contention"](https://web.archive.org/web/20250907123528/https://www.mlabs.city/blog/common-plutus-security-vulnerabilities#9.utxocontention).
     Very relevant for any UTxO Model blockchains.
     Based on my experience, it's worth it to spend enough time designing the transaction flows before writing a single contract.

   - Lesson 17: [Cell Management Strategies](https://website-sooty-chi-72.vercel.app/lessons/17-cell-management)

     Discovered that, "_CKB transactions have a maximum serialized size (~512 KB)_". This explains the ~500 KB limit when I experimented with [NFTs](../week-2/my-ccc-app/src/utils/nft.ts).

3. Revisited Molecule Serialization
   - [`@ckb-js-std/core::mol`](https://docs-new.nervos.org/docs/script/js/js-api-molecule#using-coremol)
   - [CCC's Molecule](https://docs.nervos.org/docs/serialization/ccc-molecule)
     - [benchmark result](./ccc-mol/benchmark.txt)

## Blockers

1. This is probably not really a blocker, but the tutorial's **Building Omnilock Addresses** from Ethereum addresses section gives a different CKB Address compared to `@ckb-ccc/connector-react`'s Recommended Address.
   1. My Ethereum Address: `0x5ddF56f5C3BAc23B9527F42b420B5A73690A3D37`
   2. As per tutorial:
      ```ts
      // Mode 0x01: Ethereum user
      const lockScript = {
        codeHash: "0xf329effd1c475a2978453c8600e1eaf0bc2087ee093c3ee64cc96ec6847752cb",
        hashType: "type",
        args: "0x01" + "5ddF56f5C3BAc23B9527F42b420B5A73690A3D37",
        //    ^^^^^ flag: Ethereum mode
        //         ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^ ETH address (20 bytes)
      };
      ```
   3. `ccc.Address.fromScript.toString` gives me `ckt1qrejnmlar3r452tcg57gvq8patctcgy8acync0hxfnyka35ywafvkqqpth04dawrhtprh9f87s45yz66wd5s50fhqvxd8f` (98 characters)
   4. `@ckb-ccc/connector-react`'s Recommended Address is `ckt1qrejnmlar3r452tcg57gvq8patctcgy8acync0hxfnyka35ywafvkqgjth04dawrhtprh9f87s45yz66wd5s50fhqqhvzz3f` (100 characters)
   5. Deprecated address format from [testnet.explorer.nervos.org](https://testnet.explorer.nervos.org/address/ckt1qnejnmlar3r452tcg57gvq8patctcgy8acync0hxfnyka35ywafvkyjamat0tsa6cgae2fl59dpqkknndy9r6dcqcwxghf) is `ckt1qnejnmlar3r452tcg57gvq8patctcgy8acync0hxfnyka35ywafvkyjamat0tsa6cgae2fl59dpqkknndy9r6dcqcwxghf` (98 characters, same length as the tutorial's method but still a different address)
   6. If I extract the `args` of the Recommended Address in point #4,
      ```ts
      // @ckb-ccc/connector-react.signer.getRecommendedAddress()
      ccc.Address.fromString("ckt1qrejnmlar3r452tcg57gvq8patctcgy8acync0hxfnyka35ywafvkqgjth04dawrhtprh9f87s45yz66wd5s50fhqqhvzz3f", client).then(console.log);
      // e {
      //   script: B {
      //     codeHash: '0xf329effd1c475a2978453c8600e1eaf0bc2087ee093c3ee64cc96ec6847752cb',
      //     hashType: 'type',
      //     args: '0x125ddf56f5c3bac23b9527f42b420b5a73690a3d3700'
      //   },
      //   prefix: 'ckt'
      // }
      ```
      it's `0x125ddf56f5c3bac23b9527f42b420b5a73690a3d3700` (46 characters) vs tutorial's `0x015ddF56f5C3BAc23B9527F42b420B5A73690A3D37` (44 characters). There are 2 differences:
      - the prefix (`0x12` vs tutorial's Ethereum Auth Mode: `0x01`)
      - the postfix (`00` vs tutorial's no postfix)
   7. However, if I put the `args` value from `ccc.Address.fromString(RecommendedAddress)`:
      ```ts
      const lockScript = {
        codeHash: "0xf329effd1c475a2978453c8600e1eaf0bc2087ee093c3ee64cc96ec6847752cb",
        hashType: "type",
        args: "0x125ddf56f5c3bac23b9527f42b420b5a73690a3d3700",
      };
      const address = ccc.Address.fromScript(lockScript, client);
      console.log(`${address}`);
      ```
      I get `ckt1qrejnmlar3r452tcg57gvq8patctcgy8acync0hxfnyka35ywafvkqqjth04dawrhtprh9f87s45yz66wd5s50fhqqxg9920` (100 characters, same length as the "new" address format but it's still not the same address as the recommended address)
   8. `args` combinations I've tried:
      - `0x01` + `eth_address` (44 characters, same as tutorial's method):

        `ckt1qrejnmlar3r452tcg57gvq8patctcgy8acync0hxfnyka35ywafvkqqpth04dawrhtprh9f87s45yz66wd5s50fhqvxd8f` (98 characters)

      - `0x12` + `eth_address` + `00` (46 characters, the `args` from `ccc.Address.fromString(RecommendedAddress)`):

        `ckt1qrejnmlar3r452tcg57gvq8patctcgy8acync0hxfnyka35ywafvkqqjth04dawrhtprh9f87s45yz66wd5s50fhqqxg9920` (100 characters)

      - `0x01` + `eth_address` + `00` (46 characters):

        `ckt1qrejnmlar3r452tcg57gvq8patctcgy8acync0hxfnyka35ywafvkqqpth04dawrhtprh9f87s45yz66wd5s50fhqq2mxf24` (100 characters)

      - `0x12` + `eth_address` (44 characters):

        `ckt1qrejnmlar3r452tcg57gvq8patctcgy8acync0hxfnyka35ywafvkqqjth04dawrhtprh9f87s45yz66wd5s50fhft8ylq` (98 characters)

      None gives me `ckt1qrejnmlar3r452tcg57gvq8patctcgy8acync0hxfnyka35ywafvkqgjth04dawrhtprh9f87s45yz66wd5s50fhqqhvzz3f` (`@ckb-ccc/connector-react`'s Recommended Address). However, I notice the following pattern from those addresses, `ckt1qrejnmlar3r452tcg57gvq8patctcgy8acync0hxfnyka35ywafvkq--th04dawrhtprh9f87s45yz66wd5s50fhqq------`:
      - they all start with `ckt1qrejnmlar3r452tcg57gvq8patctcgy8acync0hxfnyka35ywafvkq` (except the deprecated address format from the explorer)
      - there's 2 varying _separator_ characters, and then all 100-character addresses continue with `th04dawrhtprh9f87s45yz66wd5s50fhqq` (including `@ckb-ccc/connector-react`'s Recommended Address)
      - and they all end with 6 characters checksum

   Source code: [here](./15-omnilock-wallet/scripts/src/index.ts)

2. I'm having difficulties with [`@ckb-js-std/core::mol`](https://docs-new.nervos.org/docs/script/js/js-api-molecule#using-coremol):
   1. The correct package name is [`@ckb-js-std/core`](https://www.npmjs.com/package/@ckb-js-std/core), not `@ckb-js-std/core::mol`
   2. The code from the [docs](https://docs-new.nervos.org/docs/script/js/js-api-molecule#using-coremol):

      ```ts
      @mol.codec(
        mol.table({ ... }),
      )
      export class AccountBookData extends mol.Entity.Base<AccountBookDataLike, AccountBookData>() {
        constructor(...) { super(); }

        static from(op: AccountBookDataLike): AccountBookData {
          if (op instanceof AccountBookData) return op;

          return new AccountBookData(
            op.proof,
            BigInt(op.totalIncomeUdt),
            optionToNum(op.withdrawnUdt), // Error: Cannot find name 'optionToNum'.
          );
        }
      }
      ```

      - `optionToNum`, Error: Cannot find name `optionToNum`.

      I have searched GitHub for `AccountBookDataLike` and only found: [Nervos docs website `.mdx` file](https://github.com/search?q=AccountBookDataLike&type=code). The same page as the tutorial.

   3. I replaced `optionToNum(op.withdrawnUdt)` with `null` to pass the type-checker, and I tried to run [`index.ts`](./core-mol/src/index.ts):

      ```ts
      const data = AccountBookData.from({ proof: ArrayBuffer.prototype, totalIncomeUdt: 0 });
      const encoded = AccountBookData.encode(data);
      console.log({ data, encoded });
      ```

      both with `pnpm` and `yarn`, got Error: Cannot find package `@ckb-js-std/bindings`.

      I have then installed `@ckb-js-std/bindings`, but the `ERR_MODULE_NOT_FOUND` persists.

      The full error message is: [here](./blockers/core-mol.md)

## Solutions

1. I'm not sure how to properly calculate CKB address from script from Ethereum's address, maybe the tutorial is outdated? In any case, `@ckb-ccc/connector-react`'s Recommended Address works as demonstrated by the [ccc-app](https://ariady-ccc.web.app) demo from [Week-2](../week-2/my-ccc-app/).

   The 2 uniform parts regardless of slight bech-32 differences between those addresses (`ckt1qrejnmlar3r452tcg57gvq8patctcgy8acync0hxfnyka35ywafvkq`--`th04dawrhtprh9f87s45yz66wd5s50fhqq`) reminds me of Cardano's payment-part and staking-part of an address, but I don't think this is the case for Nervos because there's no staking-part component in a CKB Address. It's just an interesting pattern I noticed.

2. Use `@ckb-ccc/core`'s `mol`, it works: [demo](./ccc-mol/src/index.ts)

## On Progress

- Ideating for a basic app. I'm planning to build a book publishing dApp inspired by ["Introduction to CKB development"](https://www.youtube.com/watch?v=qteVuDGQbTc) video.
