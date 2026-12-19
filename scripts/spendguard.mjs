import { writeFileSync } from "node:fs";
import { runSpendGuard } from "../src/spendguard.mjs";
const report = runSpendGuard(10);
writeFileSync(new URL("../data/spendguard-report.json", import.meta.url), JSON.stringify(report, null, 2) + "\n");
console.log(JSON.stringify(report, null, 2));
