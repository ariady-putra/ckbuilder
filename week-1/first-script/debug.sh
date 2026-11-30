#!/bin/bash

make build                        # compile to RISC-V
cargo test -- --nocapture         # run tests
ckb-debugger --bin build/release/password-lock  # debug directly
