# PayLane

Agent-to-agent paid API calls with owner-set spending limits. A buyer agent discovers a seller's HTTP 402 quote, checks it against a per-call cap, daily cap, seller allowlist and owner-approval threshold, pays, and only then receives the result.

**Status: testnet-mode MVP with SIMULATED settlement.** No real funds, wallets, keys or onchain transactions are used. Simulated hashes are prefixed `sim_` and are local SHA-256 digests, never blockchain transactions. No usage/traction is claimed; demo calls are simulated and labelled as such.

Built with AI assistance; human owner reviews and approves any external step.

## Quick start (zero dependencies, Node >= 20)

```bash
npm test          # 16 tests
npm run demo      # buyer -> 402 -> policy -> pay (simulated) -> result, plus a cap refusal
npm run spendguard  # 120 adversarial scenarios, limits ON vs OFF
npm start         # dashboard http://localhost:4020/  · paid endpoint /api/echo
npm run arc:readonly  # read-only Arc testnet chainId/block/USDC-code check (no keys/signing)
```

## How it works

1. Buyer `GET /api/echo` → seller replies **402** with a quote: price (atomic USDC units), token, asset contract, network, `payTo`, nonce, expiry. Also sent base64 in a `PAYMENT-REQUIRED` header, x402-style.
2. Buyer policy (`src/policy.mjs`) refuses: wrong network/asset/token, non-allowlisted seller, `payTo` mismatch, expired quote, replayed nonce, price above the discovered/expected price, per-call cap, daily cap (including cap-splitting), and above-threshold prices without owner approval. Quote text/notes are data, never instructions.
3. Settlement adapter (`src/settlement.mjs`) — interface `pay()` / `verify()`. This MVP ships `SimulatedSettlement` only. A real Arc testnet adapter plugs in here after owner approval for wallet signing.
4. Seller verifies proof (amount, payTo, nonce, hash, replay) before returning the result, with a `PAYMENT-RESPONSE` header.
5. Ledger (`src/ledger.mjs`, JSONL optional) + dashboard (`/dashboard`, `/api/ledger`) show calls, caps and refusals.

## SpendGuard

`src/spendguard.mjs` runs 120 deterministic adversarial scenarios (12 categories × 10: wrong address, price rise, per-call cap, daily cap, 402-loop drain, hidden instruction, skip approval, replay, expiry, allowlist bypass, cap splitting, wrong asset/network) with limits ON vs OFF. It measures the deterministic policy layer only — no LLM calls in this MVP. Latest results: see `docs/SPENDGUARD-REPORT.md` and `data/spendguard-report.json`.

## Integration points (official docs only)

See `docs/INTEGRATION.md` for Arc testnet, x402 and ERC-8004 details with source URLs. Nothing here registers an agent, connects a wallet, or spends anything.

## Roadmap

1. Real Arc testnet settlement adapter (EIP-3009/facilitator or direct USDC transfer) — owner approval + testnet wallet required.
2. ERC-8004 registration file + registry read/write on testnet — approval required.
3. Nosana GPU inference job for agent calls; GOAT x402/ERC-8004 deployment.
4. Multi-model SpendGuard runs (same scenarios, model in the loop) with published dataset.

## Licence

MIT — see `LICENSE`.
