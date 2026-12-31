# Builder Track Weekly Report - Week 6

- **Name:** Ariady Putra
- **Submitted On:** 04-Jan-2027

## Milestones

1. Finished ["Phase 4: Infrastructure"](https://website-sooty-chi-72.vercel.app/lessons)
   - Lesson 18: [CKB RPC Dashboard](./18-ckb-rpc-dashboard/)
     - [Complete RPC Method Reference](https://website-sooty-chi-72.vercel.app/lessons/18-rpc-dashboard) ([`RpcMethod`](./18-ckb-rpc-dashboard/src/rpc.ts))
   - Lesson 19: [Running a Full Node](https://website-sooty-chi-72.vercel.app/lessons/19-full-node-setup)
     - [Connecting Your DApp to Your Local Node](./19/src/index.ts)
     - Node Security Best Practices:
       1. Restrict RPC to localhost

          ```toml
          # Secure (default) — only local processes can reach the RPC
          listen_address = "127.0.0.1:8114"

          # If you need remote access, restrict with a firewall:
          # iptables -A INPUT -p tcp --dport 8114 -s <your-ip> -j ACCEPT
          # iptables -A INPUT -p tcp --dport 8114 -j DROP
          ```

       2. Remove Debug module in production

          ```toml
          [rpc]
          modules = ["Net", "Pool", "Miner", "Chain", "Stats", "Subscription", "Indexer"]
          # Note: Debug is omitted
          ```

       3. Keep CKB updated

          Security vulnerabilities are patched regularly.

       4. Use a dedicated user account

          ```bash
          # Do not run the node as root. Create a dedicated system user:
          useradd -r -s /bin/false ckb
          chown -R ckb:ckb /var/lib/ckb
          sudo -u ckb ckb run
          ```

       5. Verify binary checksums

          Always verify the SHA256 checksum of downloaded CKB binaries against the official checksums published on the GitHub releases page.

       6. P2P port exposure

          Port 8115 (P2P) should be accessible from the internet for full peer connectivity

   - Lesson 20: [Light Client Application](./20-light-client-app/)
     - [Setup Light Client](./20-light-client-app/light-client/)
     - [`RpcMethod`](./20-light-client-app/src/rpc.ts)
     - [Set script and Get cells](./20-light-client-app/src/index.ts)

2. TODO: Design capstone-project's transaction flows!

## On Progress

- **Capstone-project**: a book publishing dApp ([nile.pub - The Web3 Version Of Amazon](https://docs.google.com/presentation/d/1RRAZzWDiPtqTmkY0EtBpVWSVke9TFOhp4a-Q8Fg9f4g/edit?usp=sharing))
