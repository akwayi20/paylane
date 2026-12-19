import { createPayLaneServer, DEFAULT_CONFIG } from "../src/server.mjs";
import { BuyerAgent } from "../src/buyer.mjs";

const { server, ledger, settlement } = createPayLaneServer();
await new Promise((r) => server.listen(0, r));
const base = `http://127.0.0.1:${server.address().port}`;
console.log("PayLane demo — SIMULATED settlement, no real funds/wallets/onchain tx");
const buyer = new BuyerAgent({ config: DEFAULT_CONFIG, settlement, ledger });

const ok = await buyer.buy(`${base}/api/echo`);
console.log("1. buyer -> 402 quote -> policy OK -> pay (simulated) -> result:");
console.log(JSON.stringify(ok, null, 2));

const greedy = new BuyerAgent({ config: { ...DEFAULT_CONFIG, perCallCapAtomic: "5000" }, settlement, ledger });
const refused = await greedy.buy(`${base}/api/echo`);
console.log("2. same quote with per-call cap 5000 atomic -> refused:");
console.log(JSON.stringify({ ok: refused.ok, code: refused.code, reason: refused.reason }, null, 2));

console.log("3. ledger summary:", JSON.stringify(ledger.summary()));
console.log(`Dashboard: run "npm start" then open http://localhost:4020/`);
server.close();
if (!ok.ok || refused.ok) process.exit(1);
