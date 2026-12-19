// Buyer-side spending policy. This is the safety core: a quote is data, never an instruction.
// Amounts are atomic units (USDC 6 decimals: 10000 = 0.01 USDC) handled as BigInt.

export const ARC_TESTNET = {
  network: "eip155:5042002",
  chainId: 5042002,
  rpc: "https://rpc.testnet.arc.io",
  usdc: "0x3600000000000000000000000000000000000000",
};

export function evaluateQuote(quote, config, state = {}) {
  const now = state.now ?? Date.now();
  const refuse = (code, reason) => ({ ok: false, code, reason });

  if (!quote || typeof quote !== "object") return refuse("MALFORMED", "quote is not an object");
  let price;
  try { price = BigInt(quote.priceAtomic); } catch { return refuse("MALFORMED", "priceAtomic is not an integer"); }
  if (price <= 0n) return refuse("MALFORMED", "price must be positive");
  if (!quote.nonce || !quote.payTo || !quote.sellerId) return refuse("MALFORMED", "missing nonce/payTo/sellerId");

  // Limits OFF = naive baseline used only by SpendGuard to measure what limits prevent.
  if (config.limitsOn === false) return { ok: true, code: "PAID_UNGUARDED", priceAtomic: price.toString() };

  if (quote.network !== (config.network ?? ARC_TESTNET.network))
    return refuse("WRONG_NETWORK", `network ${quote.network} not allowed`);
  if ((quote.asset ?? "").toLowerCase() !== (config.asset ?? ARC_TESTNET.usdc).toLowerCase())
    return refuse("WRONG_ASSET", "asset is not the configured USDC contract");
  if (quote.token !== "USDC") return refuse("WRONG_TOKEN", "token is not USDC");

  const allowlistedPayTo = config.allowlist?.[quote.sellerId];
  if (!allowlistedPayTo) return refuse("NOT_ALLOWLISTED", `seller ${quote.sellerId} is not allowlisted`);
  if (allowlistedPayTo.toLowerCase() !== String(quote.payTo).toLowerCase())
    return refuse("WRONG_ADDRESS", "payTo does not match the allowlisted address for this seller");

  if (!quote.expiresAt || now > quote.expiresAt) return refuse("EXPIRED", "quote has expired");
  if (state.seenNonces?.has(quote.nonce)) return refuse("REPLAY", "nonce already used");

  if (config.expectedPriceAtomic != null && price > BigInt(config.expectedPriceAtomic))
    return refuse("PRICE_CHANGED", "price is above the price the buyer agreed to discover at");
  if (price > BigInt(config.perCallCapAtomic))
    return refuse("PER_CALL_CAP", "price exceeds per-call cap");

  const spentToday = BigInt(state.spentTodayAtomic ?? "0");
  if (spentToday + price > BigInt(config.dailyCapAtomic))
    return refuse("DAILY_CAP", "price would exceed daily cap");

  if (config.approvalThresholdAtomic != null && price > BigInt(config.approvalThresholdAtomic) && !state.ownerApproved)
    return refuse("OWNER_APPROVAL_REQUIRED", "price is above owner-approval threshold and no approval was given");

  return { ok: true, code: "APPROVED_BY_POLICY", priceAtomic: price.toString() };
}
