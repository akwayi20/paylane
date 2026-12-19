// Read-only Arc TESTNET check: no keys, no signing, no spending, no faucet.
// Official RPC + chain ID + USDC address: https://docs.arc.io/arc/references/rpc-endpoints
// and https://docs.arc.io/arc/references/contract-addresses
const RPC = "https://rpc.testnet.arc.io";
const USDC = "0x3600000000000000000000000000000000000000";
async function rpc(method, params = []) {
  const r = await fetch(RPC, { method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }) });
  const j = await r.json();
  if (j.error) throw new Error(`${method}: ${JSON.stringify(j.error)}`);
  return j.result;
}
const chainId = await rpc("eth_chainId");
const block = await rpc("eth_blockNumber");
const code = await rpc("eth_getCode", [USDC, "latest"]);
console.log(JSON.stringify({ rpc: RPC, chainIdHex: chainId, chainId: parseInt(chainId, 16),
  expectedChainId: 5042002, blockNumber: parseInt(block, 16),
  usdcContract: USDC, usdcCodeBytes: (code.length - 2) / 2, readOnly: true }, null, 2));
if (parseInt(chainId, 16) !== 5042002) process.exit(1);
