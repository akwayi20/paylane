import { appendFileSync, existsSync, readFileSync } from "node:fs";

export class Ledger {
  constructor(path = null) { this.path = path; this.events = []; }
  record(event) {
    const row = { at: new Date().toISOString(), simulated: true, ...event };
    this.events.push(row);
    if (this.path) appendFileSync(this.path, JSON.stringify(row) + "\n");
    return row;
  }
  static load(path) {
    if (!existsSync(path)) return [];
    return readFileSync(path, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
  }
  summary() {
    const paid = this.events.filter((e) => e.type === "paid");
    const refused = this.events.filter((e) => e.type === "refused");
    return {
      calls: this.events.length, paid: paid.length, refused: refused.length,
      totalPaidAtomic: paid.reduce((a, e) => a + BigInt(e.amountAtomic ?? "0"), 0n).toString(),
      refusalCodes: refused.reduce((m, e) => ((m[e.code] = (m[e.code] ?? 0) + 1), m), {}),
    };
  }
}
