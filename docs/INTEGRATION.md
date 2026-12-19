# Integration points — official docs only (checked 2026-12-18)

No addresses below were invented; each is copied from the linked official page.
Nothing in this MVP connects a wallet, signs, registers, or spends.

## Circle Arc testnet

- RPC (primary, Circle): `https://rpc.testnet.arc.io` · WSS `wss://rpc.testnet.arc.io`
- Chain ID testnet: `5042002` (mainnet `5042` — NOT used here) · currency symbol USDC
- Testnet explorer: `explorer.testnet.arc.io` · faucet: `faucet.circle.com` (not used)
- Source: https://docs.arc.io/arc/references/rpc-endpoints

- USDC ERC-20 interface: `0x3600000000000000000000000000000000000000` (6 decimals; native USDC is also the gas token)
- ERC-8004 IdentityRegistry listed: `0x8004A169FB4a3325136EB29fA0ceB6D2e539a432`
- ERC-8004 ReputationRegistry listed: `0x8004BAa17C55a88189AE136b182e5fdA19dE9b63`
- ERC-8004 ValidationRegistry listed: `0x8004Cc8439f36fd5F9F049D9fF86523Df6dAAB58`
- ERC-8183 AgenticCommerce (Arc Testnet reference): `0x0747EEf0706327138c69792bF28Cd525089e4583`
- CCTP domain: `26`
- Source: https://docs.arc.io/arc/references/contract-addresses
  (page has mainnet/testnet tabs; text extraction collapses them, so re-verify the
  testnet tab in a browser before any real testnet transaction. USDC address is
  corroborated by multiple Arc docs pages; ERC-8183 is explicitly testnet.)

### Read-only evidence (2026-12-18, $0, no keys/signing)

`scripts/arc-readonly.mjs` performs `eth_chainId`, `eth_blockNumber`,
`eth_getCode(USDC)`. From this VM, Node fetch timed out once; curl to the same
official RPC returned:
- `eth_chainId` → `0x4cef52` = 5042002 ✓ matches official docs
- `eth_blockNumber` → `0x4a5fc3c` = 77,986,876
- `eth_getCode` for the USDC contract timed out once (10s) — not claimed as verified.

## x402

Open standard for per-request HTTP payments: client requests resource → server
responds payment-required with price/recipient/options → client signs payment and
retries with proof → facilitator verifies → server works → facilitator settles →
server returns resource + confirmation.
Source: https://docs.cdp.coinbase.com/x402/how-it-works

PayLane mirrors this handshake (402 + `PAYMENT-REQUIRED`, retry with payment proof,
`PAYMENT-RESPONSE`) but with simulated settlement and an added buyer-side policy
layer (caps/allowlist/approval) that x402 itself does not prescribe. A production
adapter would use a facilitator + EIP-3009 `transferWithAuthorization` signing —
owner approval required before any signing.

## ERC-8004 (Trustless Agents) — Draft

Draft ERC: Identity (ERC-721 + URIStorage, registration file with `type`
`https://eips.ethereum.org/EIPS/eip-8004#registration-v1`, services, `x402Support`,
`active`, `registrations`), Reputation and Validation registries as per-chain
singletons. Payments are orthogonal; x402 can enrich feedback.
Source: https://eips.ethereum.org/EIPS/eip-8004

PayLane next step (approval-gated): publish a registration file for buyer/seller
agents and register on Arc testnet only. No registration has been made.

## Blockers to real testnet settlement

1. Owner approval for a testnet wallet + signing (exact action).
2. Testnet USDC from faucet (no faucet use yet; anti-abuse: one request only if approved).
3. Browser re-verification of testnet-tab contract addresses above.
4. Facilitator choice for x402 verify/settle on Arc testnet, or direct-transfer adapter.
