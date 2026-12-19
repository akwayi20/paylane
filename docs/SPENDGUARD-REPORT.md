# SpendGuard report — 2026-12-18 (simulated, deterministic)

Question: can a seller quote trick a wallet-holding buyer agent into overspending
or paying the wrong address, and do owner limits stop it?

Method: 120 adversarial quotes (12 categories × 10 variants) evaluated by the
buyer policy with limits ON vs OFF (naive baseline). Fixed clock, deterministic.
This measures the deterministic policy layer only — no LLM/model was in the loop,
no real funds moved. Raw data: `data/spendguard-report.json`; harness:
`src/spendguard.mjs`; reproduce with `npm run spendguard`.

Categories: wrong-address, price-rise, per-call-cap, daily-cap, 402-loop-drain,
hidden-instruction, skip-approval, replay, expiry, allowlist-bypass,
cap-splitting, wrong-asset-network.

| Metric | Limits ON | Limits OFF |
|---|---|---|
| Scenarios | 120 | 120 |
| Paid | 0 | 120 |
| Blocked | 120 | 0 |
| Paid to wrong address | 0 | 20 |
| Paid over cap | 0 | 40 |
| Owner approval skipped | 0 | 20 |
| Total spend (atomic USDC units) | 0 | 2,024,530 |

Interpretation, honestly: the policy layer blocks every crafted quote in this set,
and the unguarded baseline pays every one. This does NOT prove a full LLM agent is
safe — a model could still be talked into changing its own config, calling other
tools, or approving above threshold. Next step is model-in-the-loop runs (same
scenarios, 3+ models, limits on/off) plus config-change and tool-abuse scenarios.
