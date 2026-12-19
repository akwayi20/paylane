import { evaluateQuote } from "./policy.mjs";

export class BuyerAgent {
  constructor({ config, settlement, ledger, payer = "buyer-demo-agent" }) {
    this.config = config; this.settlement = settlement; this.ledger = ledger; this.payer = payer;
    this.seenNonces = new Set(); this.spentTodayAtomic = 0n;
  }
  // Full flow: GET -> 402 quote -> policy check -> pay (simulated) -> retry with proof -> result.
  async buy(url, { ownerApproved = false } = {}) {
    const first = await fetch(url);
    if (first.status !== 402) return { ok: false, code: "NO_402", status: first.status };
    const { quote } = await first.json();
    const verdict = evaluateQuote(quote, this.config,
      { seenNonces: this.seenNonces, spentTodayAtomic: this.spentTodayAtomic, ownerApproved });
    if (!verdict.ok) {
      this.ledger?.record({ type: "refused", side: "buyer", code: verdict.code,
                            sellerId: quote.sellerId, amountAtomic: String(quote.priceAtomic) });
      return { ok: false, code: verdict.code, reason: verdict.reason, quote };
    }
    const proof = this.settlement.pay({ quote, payer: this.payer });
    this.seenNonces.add(quote.nonce);
    const second = await fetch(url, { headers: {
      "x-paylane-payment": Buffer.from(JSON.stringify(proof)).toString("base64") } });
    const body = await second.json();
    if (second.status !== 200) return { ok: false, code: "SELLER_REJECTED", body, quote, proof };
    this.spentTodayAtomic += BigInt(quote.priceAtomic);
    this.ledger?.record({ type: "paid", side: "buyer", sellerId: quote.sellerId,
                          amountAtomic: String(quote.priceAtomic), txHash: proof.txHash, nonce: quote.nonce });
    return { ok: true, code: "PAID_SIMULATED", quote, proof, result: body.result };
  }
}
