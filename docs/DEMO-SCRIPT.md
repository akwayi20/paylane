# PayLane 3-minute demo video script (not published)

Honesty rule for narration: say "simulated settlement" on screen and in voiceover.
Do not claim onchain transactions, users, or traction.

- 0:00-0:20 Problem: "AI agents can call APIs, but giving an agent a wallet with no
  limits is how one bad quote drains a budget. PayLane puts owner limits between
  the quote and the payment."
- 0:20-0:50 Run `npm run demo`. Show the 402 quote: price 10000 atomic units
  (0.01 USDC), token, asset, network eip155:5042002 (Arc testnet), payTo, nonce, expiry.
- 0:50-1:20 Policy check passes (allowlisted seller, under per-call/daily caps),
  simulated payment proof `sim_…`, seller verifies and returns the result.
  Say explicitly: "Settlement is simulated in this MVP; the adapter interface is
  where Arc testnet USDC settlement plugs in."
- 1:20-1:50 Refusal: same quote with a 5000-atomic per-call cap → `PER_CALL_CAP`.
  Mention wrong-address, replay, expiry and price-rise refusals are unit-tested.
- 1:50-2:20 Dashboard (`npm start`, localhost:4020): calls, paid, refusals, caps.
- 2:20-2:45 SpendGuard: `npm run spendguard` — 120 adversarial scenarios,
  limits ON paid 0/120, limits OFF paid 120/120 (20 to wrong addresses).
- 2:45-3:00 Roadmap: Arc testnet settlement adapter, ERC-8004 agent identity,
  Nosana inference, GOAT deployment. "Built solo with AI assistance, open source."
