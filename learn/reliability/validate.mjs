import fs from "node:fs";
import { validateStudies } from "../lib/validate-studies.mjs";
import { registerExamples } from "../lib/study-runtime.mjs";
import { reliabilityExamples } from "../../src/reliability-examples.js";

await registerExamples(reliabilityExamples);
const captures = JSON.parse(fs.readFileSync(new URL("./browser-checks.json",import.meta.url)));
export function validateReliability(site) {
  validateStudies(site,"reliability",reliabilityExamples,7,captures);
}
