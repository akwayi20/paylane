# Contributing

- Zero runtime dependencies; Node >= 20. Run `npm test` before proposing changes.
- Never commit keys, seeds, tokens or `.env` files. Settlement adapters that sign
  must be opt-in, testnet-first, and clearly labelled.
- Simulated data must stay labelled simulated in code, UI and docs.
- New policy refusals need a unit test and a SpendGuard category or variant.
