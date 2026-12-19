import { randomUUID } from "node:crypto";
import { ARC_TESTNET } from "./policy.mjs";

// Placeholder test receiving address (NOT a real wallet; no keys exist for it in this repo).
export const TEST_PAY_TO = "0x1111111111111111111111111111111111111111";

export function makeQuote({ sellerId = "seller-demo", priceAtomic = "10000", payTo = TEST_PAY_TO,
                            resource = "/api/echo", ttlMs = 60_000, now = Date.now(), nonce = randomUUID() } = {}) {
  return {
    x402Version: 2, scheme: "exact", sellerId, resource,
    priceAtomic: String(priceAtomic), token: "USDC", asset: ARC_TESTNET.usdc,
    network: ARC_TESTNET.network, payTo, nonce, expiresAt: now + ttlMs,
    simulated: true,
  };
}

// Returns a handler (req,res) implementing: unpaid -> 402 quote; paid+verified -> result.
export function sellerHandler({ settlement, ledger, priceAtomic = "10000", payTo = TEST_PAY_TO, sellerId = "seller-demo" }) {
  const quotes = new Map();
  return (req, res, url) => {
    const send = (status, obj, headers = {}) => {
      res.writeHead(status, { "content-type": "application/json", ...headers });
      res.end(JSON.stringify(obj));
    };
    if (url.pathname !== "/api/echo") return false;
    const proofHeader = req.headers["x-paylane-payment"];
    if (!proofHeader) {
      const quote = makeQuote({ sellerId, priceAtomic, payTo, resource: url.pathname });
      quotes.set(quote.nonce, quote);
      // x402-style: base64 PAYMENT-REQUIRED header plus a readable JSON body.
      send(402, { error: "payment_required", quote },
           { "payment-required": Buffer.from(JSON.stringify(quote)).toString("base64") });
      return true;
    }
    let proof;
    try { proof = JSON.parse(Buffer.from(proofHeader, "base64").toString("utf8")); }
    catch { send(402, { error: "malformed_payment_proof" }); return true; }
    const quote = quotes.get(proof.nonce);
    if (!quote) { send(402, { error: "unknown_nonce" }); return true; }
    if (Date.now() > quote.expiresAt) { send(402, { error: "quote_expired" }); return true; }
    const verdict = settlement.verify(proof, quote);
    if (!verdict.ok) {
      ledger?.record({ type: "refused", side: "seller", code: verdict.code, nonce: proof.nonce });
      send(402, { error: "payment_not_verified", code: verdict.code });
      return true;
    }
    ledger?.record({ type: "settled", side: "seller", sellerId, amountAtomic: quote.priceAtomic,
                     txHash: proof.txHash, nonce: quote.nonce });
    send(200, { result: "echo: paid API call delivered (simulated settlement)",
                txHash: proof.txHash, simulated: true },
         { "payment-response": Buffer.from(JSON.stringify({ success: true, transaction: proof.txHash, simulated: true })).toString("base64") });
    return true;
  };
}
