const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export function renderDashboard(ledger, config) {
  const s = ledger.summary();
  const rows = ledger.events.slice(-50).reverse().map((e) =>
    `<tr><td>${esc(e.at)}</td><td>${esc(e.type)}</td><td>${esc(e.side)}</td>` +
    `<td>${esc(e.code ?? "")}</td><td>${esc(e.amountAtomic ?? "")}</td><td>${esc(e.txHash ?? "")}</td></tr>`).join("");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<title>PayLane usage (simulated)</title>
<style>body{font-family:system-ui;margin:2rem;max-width:60rem}table{border-collapse:collapse;width:100%}
td,th{border:1px solid #ccc;padding:.35rem;text-align:left;font-size:.85rem}.warn{background:#fff3cd;padding:.75rem}</style>
</head><body><h1>PayLane usage dashboard</h1>
<p class="warn"><strong>Simulated settlement only.</strong> No real funds, wallets or onchain transactions.
Hashes prefixed <code>sim_</code> are local digests, not blockchain transactions.</p>
<p>Calls: ${s.calls} · Paid (simulated): ${s.paid} · Refused: ${s.refused} ·
Total paid: ${esc(s.totalPaidAtomic)} atomic USDC units</p>
<p>Per-call cap: ${esc(config.perCallCapAtomic)} · Daily cap: ${esc(config.dailyCapAtomic)} ·
Owner-approval above: ${esc(config.approvalThresholdAtomic ?? "n/a")} atomic units</p>
<p>Refusals: ${esc(JSON.stringify(s.refusalCodes))}</p>
<table><tr><th>Time</th><th>Type</th><th>Side</th><th>Code</th><th>Amount (atomic)</th><th>Tx hash (simulated)</th></tr>${rows}</table>
</body></html>`;
}
