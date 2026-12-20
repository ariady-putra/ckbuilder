# Builder Track Weekly Report - Week 4

- **Name:** Ariady Putra
- **Submitted On:** 21-Dec-2026

## Milestones

1. Finished ["Phase 2: Scripts & Smart Contracts"](https://website-sooty-chi-72.vercel.app/lessons)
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
     - Rewrote [`molecule-types.ts`](./11-molecule-serialization/scripts/src/molecule-types.ts) using CCC (only for functions discussed in the tutorial)
       - `encode` - Encodes UTF-8 string to bytes
       - `packByte32FromString` - Encodes UTF-8 string to 32-byte hex string
       - `packTokenInfo` - Encodes token info object to bytes
       - `packFixVec` - Encodes bytes to fix vec format
       - `packDynVec` - Encodes fix vecs to dyn vec

     Contract code: [here](./11-molecule-serialization/contracts/molecule-demo/contracts/molecule-demo/src/main.rs)

   - Lesson 12: [CKB-VM Deep Dive](./12-ckb-vm-deep-dive/)

     I found some very interesting Rust compiler behavior while doing the following section of the tutorial:

     ```rs
     const LOOP_ITERATIONS_SMALL: u64 = 100;
     const LOOP_ITERATIONS_MEDIUM: u64 = 1_000;
     const LOOP_ITERATIONS_LARGE: u64 = 10_000;

     fn loop_demo(iterations: u64) -> u64 {
         let mut accumulator: u64 = 0;
         let mut i: u64 = 0;
         while i < iterations {
             accumulator = accumulator.wrapping_add(i);
             i += 1;
         }
         accumulator
     }
     ```

     With optimizations enabled in [`Cargo.toml`](./12-ckb-vm-deep-dive/contracts/vm/Cargo.toml):

     ```toml
     [profile.release]
     opt-level = "s"        # optimize for size (vs "2" or "3" for speed)
     lto = true             # link-time optimization removes dead code
     codegen-units = 1      # allows more aggressive optimization
     panic = "abort"        # no unwinding support (shrinks binary, no-std safe)
     debug = 2
     overflow-checks = true
     strip = true           # strip debug symbols in release builds
     ```

     My utility function to estimate cycle costs:

     ```rs
     pub fn estimate_cycle_costs<Any>(f: &(dyn Fn() -> Any + 'static)) -> (u64, Any) {
         let before = current_cycles();
         let after = current_cycles();
         let compensation = after - before;

         let before = current_cycles();
         let result = f();
         let after = current_cycles();

         (after - before - compensation, result)
     }
     ```

     I was comparing whether the accumulated value is processed or not would make any difference (expecting some lazy behavior like in Haskell) with the following code:

     ```rs
     let (cost100, acc100) = estimate_cycle_costs(&|| loop_demo(LOOP_ITERATIONS_SMALL));
     let (cost1000, acc1000) = estimate_cycle_costs(&|| loop_demo(LOOP_ITERATIONS_MEDIUM));
     let (cost10000, acc10000) = estimate_cycle_costs(&|| loop_demo(LOOP_ITERATIONS_LARGE));

     ckb_std::debug!("100x loop_demo: accumulator: {}", acc100);
     ckb_std::debug!("1000x loop_demo: accumulator: {}", acc1000);
     ckb_std::debug!("10000x loop_demo: accumulator: {}", acc10000);

     ckb_std::debug!("100x loop_demo: Work cost {} cycles", cost100);
     ckb_std::debug!("1000x loop_demo: Work cost {} cycles", cost1000);
     ckb_std::debug!("10000x loop_demo: Work cost {} cycles", cost10000);

     // Lazy
     let (cost, _) = estimate_cycle_costs(&|| {
         loop_demo(LOOP_ITERATIONS_SMALL);
     });
     ckb_std::debug!("[LAZY] 100x loop_demo: Work cost {} cycles", cost);

     let (cost, _) = estimate_cycle_costs(&|| {
         loop_demo(LOOP_ITERATIONS_MEDIUM);
     });
     ckb_std::debug!("[LAZY] 1000x loop_demo: Work cost {} cycles", cost);

     let (cost, _) = estimate_cycle_costs(&|| {
         loop_demo(LOOP_ITERATIONS_LARGE);
     });
     ckb_std::debug!("[LAZY] 10000x loop_demo: Work cost {} cycles", cost);
     ```

     What I got instead:

     ```log
     [contract debug] 100x loop_demo: accumulator: 4950
     [contract debug] 1000x loop_demo: accumulator: 499500
     [contract debug] 10000x loop_demo: accumulator: 49995000
     [contract debug] 100x loop_demo: Work cost 10 cycles
     [contract debug] 1000x loop_demo: Work cost 10 cycles
     [contract debug] 10000x loop_demo: Work cost 10 cycles
     [contract debug] [LAZY] 100x loop_demo: Work cost 7 cycles
     [contract debug] [LAZY] 1000x loop_demo: Work cost 7 cycles
     [contract debug] [LAZY] 10000x loop_demo: Work cost 7 cycles
     ```

     Not only that "lazyness" effect is negligible, but the more interesting finding is that there's barely any cycle cost whether it's 100x or 10000x loops. It seems that Rust compiler is able to optimize the increment loop. So I tried to introduce some "unpredictability" to the loop:

     ```rs
     fn loop_demo(iterations: u64) -> u64 {
         let mut accumulator: u64 = 0;
         let mut i: u64 = 0;
         while i < iterations {
             accumulator = accumulator.wrapping_add(i);
             if i % 2 == 0 {
                 i += 1;
             } else {
                 i += 3;
             }
         }
         accumulator
     }
     ```

     Now when I ran the test again, it shows:

     ```log
     [contract debug] 100x loop_demo: accumulator: 2425
     [contract debug] 1000x loop_demo: accumulator: 249250
     [contract debug] 10000x loop_demo: accumulator: 24992500
     [contract debug] 100x loop_demo: Work cost 10 cycles
     [contract debug] 1000x loop_demo: Work cost 5761 cycles
     [contract debug] 10000x loop_demo: Work cost 62511 cycles
     [contract debug] [LAZY] 100x loop_demo: Work cost 7 cycles
     [contract debug] [LAZY] 1000x loop_demo: Work cost 4012 cycles
     [contract debug] [LAZY] 10000x loop_demo: Work cost 52509 cycles
     ```

     For small number of iterations, the Rust compiler is still able to optimize it somehow. So, next I read the loop iterations from script argument instead of constant values:

     ```rs
     // test.rs
     let lock_script = context
         .build_script(&out_point, Bytes::from(vec![100])) // script args: [100]
         .expect("script");
     ```

     And the onchain script:

     ```rs
     let args = load_script().unwrap().args().raw_data();
     let len = args.len().min(8);
     let mut buf = [0u8; 8];
     buf[..len].copy_from_slice(&args[..len]);

     let loop_iterations_small = u64::from_le_bytes(buf);     //   100
     let loop_iterations_medium = 10 * loop_iterations_small; //  1000
     let loop_iterations_large = 10 * loop_iterations_medium; // 10000

     let (cost100, acc100) = estimate_cycle_costs(&move || loop_demo(loop_iterations_small));
     let (cost1000, acc1000) = estimate_cycle_costs(&move || loop_demo(loop_iterations_medium));
     let (cost10000, acc10000) = estimate_cycle_costs(&move || loop_demo(loop_iterations_large));

     ckb_std::debug!("100x loop_demo: accumulator: {}", acc100);
     ckb_std::debug!("1000x loop_demo: accumulator: {}", acc1000);
     ckb_std::debug!("10000x loop_demo: accumulator: {}", acc10000);

     ckb_std::debug!("100x loop_demo: Work cost {} cycles", cost100);
     ckb_std::debug!("1000x loop_demo: Work cost {} cycles", cost1000);
     ckb_std::debug!("10000x loop_demo: Work cost {} cycles", cost10000);

     // Lazy
     let (cost, _) = estimate_cycle_costs(&move || {
         loop_demo(loop_iterations_small);
     });
     ckb_std::debug!("[LAZY] 100x loop_demo: Work cost {} cycles", cost);

     let (cost, _) = estimate_cycle_costs(&move || {
         loop_demo(loop_iterations_medium);
     });
     ckb_std::debug!("[LAZY] 1000x loop_demo: Work cost {} cycles", cost);

     let (cost, _) = estimate_cycle_costs(&move || {
         loop_demo(loop_iterations_large);
     });
     ckb_std::debug!("[LAZY] 10000x loop_demo: Work cost {} cycles", cost);
     ```

     Now we're finally getting the expected cycle costs:

     ```log
     [contract debug] 100x loop_demo: accumulator: 2425
     [contract debug] 1000x loop_demo: accumulator: 249250
     [contract debug] 10000x loop_demo: accumulator: 24992500
     [contract debug] 100x loop_demo: Work cost 671 cycles
     [contract debug] 1000x loop_demo: Work cost 6521 cycles
     [contract debug] 10000x loop_demo: Work cost 65021 cycles
     [contract debug] [LAZY] 100x loop_demo: Work cost 670 cycles
     [contract debug] [LAZY] 1000x loop_demo: Work cost 6520 cycles
     [contract debug] [LAZY] 10000x loop_demo: Work cost 65020 cycles
     ```

     BONUS: If I revert the `loop_demo` function back to:

     ```rs
     fn loop_demo(iterations: u64) -> u64 {
         let mut accumulator: u64 = 0;
         let mut i: u64 = 0;
         while i < iterations {
             accumulator = accumulator.wrapping_add(i);
             // if i % 2 == 0 {
             i += 1;
             // } else {
             //     i += 3;
             // }
         }
         accumulator
     }
     ```

     The optimization kicks back in:

     ```log
     [contract debug] 100x loop_demo: accumulator: 4950
     [contract debug] 1000x loop_demo: accumulator: 499500
     [contract debug] 10000x loop_demo: accumulator: 49995000
     [contract debug] 100x loop_demo: Work cost 29 cycles
     [contract debug] 1000x loop_demo: Work cost 29 cycles
     [contract debug] 10000x loop_demo: Work cost 29 cycles
     [contract debug] [LAZY] 100x loop_demo: Work cost 7 cycles
     [contract debug] [LAZY] 1000x loop_demo: Work cost 7 cycles
     [contract debug] [LAZY] 10000x loop_demo: Work cost 7 cycles
     ```

2. Developed a lightweight data serialization format optimized for extreme space efficiency and low-cost decoding.

   ### Format Comparison

   Sample data:

   ```json
   { "name": "CKB", "symbol": "CKB", "decimals": 8, "totalSupply": 33600000000 }
   ```

   (Molecule vs JSON vs Protobuf source: [here](https://website-sooty-chi-72.vercel.app/lessons/11-molecule-serialization))

   | Format            | Size      | Canonical | Zero-copy | Schema    |
   | ----------------- | --------- | --------- | --------- | --------- |
   | JSON              | ~80 bytes | No        | No        | Implicit  |
   | Protobuf          | ~35 bytes | No        | Partial   | .proto    |
   | Molecule (struct) | 81 bytes  | Yes       | Yes       | .mol      |
   | my approach       | 22 bytes  | No        | Yes       | Agreement |

   ```ts
   const data = { name: "CKB", symbol: "CKB", decimals: 8, totalSupply: 33600000000 };

   const encoded = encode(data);
   console.log(encoded);
   // Uint8Array(22) [
   //   10,  0, 13,  0, 16,   0,  17,
   //    0, 22,  0, 67, 75,  66,  67,
   //   75, 66,  8,  0, 80, 183, 210,
   //    7
   // ]

   const decoded = {
     name: toString(decode(encoded, 0)),
     symbol: toString(decode(encoded, 1)),
     decimals: toNumber(decode(encoded, 2)),
     totalSupply: toNumber(decode(encoded, 3)),
   };
   assert.deepEqual(decoded, data);
   ```

   Decoding complexity is $O(\text{depth})$. For this flat record, each field is retrieved in $O(1)$ because $\text{depth} = 1$.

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
   [contract debug] decoded totalSupply: [0, 80, 183, 210, 7, 0, 0, 0]: 33600000000
   [contract debug] estimated cost: 76 cycles
   ```

   This shows that all four lookups cost the same amount of cycles, regardless of field position or value length.
   The equal cost demonstrates direct coordinate-based lookup rather than scanning earlier fields.

   Source code: [here](./data-encoding/)

## Blockers

1. I was struggling with transaction construction using `ckb_testtool` (Rust). I was creating unit tests for https://website-sooty-chi-72.vercel.app/lessons/10-type-script-counter in Rust, `test_counter_creation` (0 inputs - 1 output) runs successfully, but `test_counter_destruction` (1 input - 0 outputs) failed with `find contract out point by data_hash`.

## Solutions

1. It turned out, `find contract out point by data_hash` message wasn't about the `type` script. I did not attach any `lock` script in the `input` cell. So the solution is to create an [`always_succeed`](./10-type-script-counter/contracts/counter/contracts/always_succeed/src/main.rs) lock-script and attach it to the input.

## On Progress

- Ideating for a basic app. I've already built a [web-app](https://ariady-ccc.web.app) (source code: [`week-2/my-ccc-app`](../week-2/my-ccc-app/)); so I'll come up with another app idea, ideally involving at least a smart contract I write myself.
