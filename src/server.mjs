import { createServer } from "node:http";
import { Ledger } from "./ledger.mjs";
import { SimulatedSettlement } from "./settlement.mjs";
import { sellerHandler, TEST_PAY_TO } from "./seller.mjs";
import { renderDashboard } from "./dashboard.mjs";

export const DEFAULT_CONFIG = {
  limitsOn: true, perCallCapAtomic: "50000", dailyCapAtomic: "200000",
  approvalThresholdAtomic: "25000", expectedPriceAtomic: "10000",
  allowlist: { "seller-demo": TEST_PAY_TO },
};

export function createPayLaneServer({ ledger = new Ledger(), settlement = new SimulatedSettlement(),
                                      config = DEFAULT_CONFIG } = {}) {
  const seller = sellerHandler({ settlement, ledger });
  const server = createServer((req, res) => {
    const url = new URL(req.url, "http://localhost");
    if (url.pathname === "/" || url.pathname === "/dashboard") {
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      return res.end(renderDashboard(ledger, config));
    }
    if (url.pathname === "/api/ledger") {
      res.writeHead(200, { "content-type": "application/json" });
      return res.end(JSON.stringify({ simulated: true, summary: ledger.summary(), events: ledger.events }));
    }
    if (url.pathname === "/health") {
      res.writeHead(200, { "content-type": "application/json" });
      return res.end(JSON.stringify({ ok: true, mode: "SIMULATED" }));
    }
    if (seller(req, res, url)) return;
    res.writeHead(404, { "content-type": "application/json" });
    res.end(JSON.stringify({ error: "not_found" }));
  });
  return { server, ledger, settlement, config };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const port = Number(process.env.PORT ?? 4020);
  const { server } = createPayLaneServer({ ledger: new Ledger(process.env.PAYLANE_LEDGER ?? null) });
  server.listen(port, () => console.log(`PayLane (SIMULATED) http://localhost:${port}/ dashboard, /api/echo paid endpoint`));
}
