#!/bin/bash
CONTRACT=$(basename "$PWD")
offckb deploy \
  --target build/release/${CONTRACT} \
  --network devnet \
  --privkey 0x6109170b275a09ad54877b82f7d9930f88cab5717d484fb4741ae9d1dd078cd6 \
  -o deployment
