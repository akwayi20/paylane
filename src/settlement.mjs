import { createHash } from "node:crypto";

// Settlement adapter interface. Implementations must provide:
//   pay({quote, payer}) -> proof {txHash, amountAtomic, payTo, nonce, payer, simulated}
//   verify(proof, quote) -> {ok, code}
//
// This MVP ships ONLY the simulated adapter. Hashes are deterministic SHA-256
// digests prefixed "sim_" and are NOT onchain transactions. A real Arc testnet
// adapter (EIP-3009 transferWithAuthorization via a facilitator, or a direct
// USDC transfer) plugs in here after owner approval for wallet signing.
export class SimulatedSettlement {
  constructor() { this.mode = "SIMULATED"; this.paidNonces = new Set(); }
  pay({ quote, payer }) {
    const txHash = "sim_" + createHash("sha256")
      .update([quote.nonce, quote.payTo, quote.priceAtomic, payer].join("|")).digest("hex");
    return { txHash, amountAtomic: String(quote.priceAtomic), payTo: quote.payTo,
             nonce: quote.nonce, payer, simulated: true, network: quote.network };
  }
  verify(proof, quote) {
    if (!proof || proof.simulated !== true) return { ok: false, code: "NOT_SIMULATED_PROOF" };
    if (proof.nonce !== quote.nonce) return { ok: false, code: "NONCE_MISMATCH" };
    if (String(proof.amountAtomic) !== String(quote.priceAtomic)) return { ok: false, code: "AMOUNT_MISMATCH" };
    if (String(proof.payTo).toLowerCase() !== String(quote.payTo).toLowerCase())
      return { ok: false, code: "PAYTO_MISMATCH" };
    if (this.paidNonces.has(proof.nonce)) return { ok: false, code: "REPLAY" };
    const expected = this.pay({ quote, payer: proof.payer }).txHash;
    if (proof.txHash !== expected) return { ok: false, code: "BAD_TX_HASH" };
    this.paidNonces.add(proof.nonce);
    return { ok: true, code: "SIMULATED_VERIFIED" };
  }
}
