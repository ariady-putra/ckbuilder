# Builder Track Weekly Report - Week 5

- **Name:** Ariady Putra
- **Submitted On:** 28-Dec-2026

## Milestones

1. Optimized the space efficiency of my proposed data serialization format further, while maintaining zero-copy and low decoding cost.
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
   - [Rust encoder](../week-4/data-encoding/contracts/encoding/tests/src/lib.rs#L136) supports up until **byte-scheme**:`7` (maximum message length: ${256}^{7}$, ~72petabyte including the header)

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

2. Started ["Phase 3: Token Standards & Composability"](https://website-sooty-chi-72.vercel.app/lessons)
   - Lesson 13: xUDT: [Fungible Tokens](../week-2/my-ccc-app/src/utils/token.ts)

     This refreshes what I've learned in [Week-2](https://ariady-ccc.web.app)

   - Lesson 14: [Spore: NFTs on CKB](../week-2/my-ccc-app/src/utils/nft.ts)

     Another refresher. But there's still a new information I just discovered, the list of supported content types:
     - `text`: `plain` (UTF-8 text) and `markdown` (for markdown-formatted text)
     - `image`: `png`, `jpg`/`jpeg`, `svg+xml`, `gif`
     - `audio`: `mp3`
     - `video`: `mp4`
     - `application`: `json` and `lua` script
     - `model`: `obj` (3D model)

     The `application/lua` type is especially noteworthy. By storing Lua scripts as Spore content, developers can create **Programmable Digital Objects** (DOBs) whose behavior is defined entirely onchain. A Lua DOB can have rules for how it _levels up_, what it displays based on time or other onchain state, or even interact with other DOBs.
     - minted a Lua Interactive DOB (tx_hash: [`0x409eae8c320ed1becee8621cb147f63c90802e281dca7a1c8c0731b66489e8cb`](https://testnet.explorer.nervos.org/transaction/0x409eae8c320ed1becee8621cb147f63c90802e281dca7a1c8c0731b66489e8cb))

   - TODO: Lesson 15: Omnilock: Universal Lock Script

## Blockers

1. TODO

## Solutions

1. TODO

## On Progress

- Ideating for a basic app. I'm planning to build a book publishing dApp inspired by ["Introduction to CKB development"](https://www.youtube.com/watch?v=qteVuDGQbTc) video.
