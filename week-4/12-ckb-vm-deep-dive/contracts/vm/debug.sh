#!/bin/bash
CONTRACT=$(basename "$PWD")
make build
cargo test -- --nocapture
ckb-debugger --bin build/release/${CONTRACT}
