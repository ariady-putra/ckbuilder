import { RPC_URL } from "./cfg";

export type RpcMethod
  = ChainMethod
  | PoolMethod
  | MinerMethod
  | StatsMethod
  | NetMethod
  | IndexerMethod
  ;

/**
 * These methods query the blockchain's committed state — blocks, headers, and transactions that are already finalized.
 */
export type ChainMethod
  = "get_tip_header"       // Current chain tip header
  | "get_tip_block_number" // Current block height
  | "get_block"            // Block by hash
  | "get_block_by_number"  // Block by height
  | "get_header"           // Block header by hash
  | "get_header_by_number" // Block header by height
  | "get_transaction"      // Transaction by hash
  | "get_live_cell"        // Cell status and data
  | "get_blockchain_info"  // Chain name, epoch, difficulty
  | "get_consensus"        // Chain consensus parameters
  | "get_deployments_info" // Soft fork activation status
  ;

/**
 * The transaction pool holds pending and proposed transactions awaiting block inclusion.
 */
export type PoolMethod
  = "send_transaction"        // Submit a transaction
  | "get_raw_tx_pool"         // Mempool stats or full contents
  | "get_pool_tx_detail_info" // Detailed info on one mempool tx
  | "remove_transaction"      // Remove tx from pool (local only)
  | "clear_tx_pool"           // Clear all mempool txs (local only)
  ;

/**
 * Used by mining software to create and submit blocks.
 */
export type MinerMethod
  = "get_block_template" // Template for mining a new block
  | "submit_block"       // Submit a mined block
  ;

/**
 * Network-level statistics and consensus parameters.
 */
export type StatsMethod
  = "get_blockchain_info"  // Chain info, sync status
  | "get_deployments_info" // Soft fork deployment states
  ;

/**
 * Peer-to-peer network information. These typically require a local node — public endpoints disable them for privacy.
 */
export type NetMethod
  = "local_node_info"      // This node's info and addresses
  | "get_peers"            // Currently connected peers
  | "get_banned_addresses" // Banned peer addresses
  | "set_ban"              // Ban/unban a peer
  | "sync_state"           // Sync progress (headers, blocks)
  | "set_network_active"   // Enable/disable networking
  | "add_node"             // Manually connect to a peer
  | "remove_node"          // Disconnect from a peer
  | "ping_peers"           // Ping all peers
  | "get_peers_state"      // Detailed per-peer sync state
  ;

/**
 * The embedded CKB indexer provides efficient cell queries by script. Requires `[indexer]` to be enabled in `ckb.toml`.
 */
export type IndexerMethod
  = "get_indexer_tip"    // Current indexer sync tip
  | "get_cells"          // Paginated cell query
  | "get_transactions"   // Paginated transaction query
  | "get_cells_capacity" // Total capacity sum
  ;

export async function call({ url, method, params }: {
  url?: string,
  method: RpcMethod,
  params?: unknown[],
}) {
  const response = await fetch(url ?? RPC_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: Date.now(),
      method,
      params: params ?? [],
    }),
  });

  const json = await response.json();

  if (json.error) {
    throw new Error(`RPC ${json.error.code}: ${json.error.message}`);
  }

  return json.result;
}
