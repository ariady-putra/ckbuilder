import { RPC_URL } from "./cfg";

export type RpcMethod
  = "get_tip_header"   // Current chain tip header
  | "get_header"       // Block header by hash
  | "get_transaction"  // Transaction by hash
  | "send_transaction" // Submit a transaction
  | "get_cells"        // Paginated cell query
  | LightClientMethod
  ;

/**
 * Light-Client-Only Methods
 */
export type LightClientMethod
  = "set_scripts" // Register lock/type scripts to watch
  | "get_scripts" // List registered scripts and sync status"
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
