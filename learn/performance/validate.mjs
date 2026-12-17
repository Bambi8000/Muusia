import fs from "node:fs";
import { validateStudies } from "../lib/validate-studies.mjs";
import { registerExamples } from "../lib/study-runtime.mjs";
import { performanceExamples } from "../../src/performance-examples.js";

await registerExamples(performanceExamples);
const captures = JSON.parse(fs.readFileSync(new URL("./browser-checks.json",import.meta.url)));
export function validatePerformance(site) {
  validateStudies(site,"performance",performanceExamples,7,captures);
}
