import fs from "node:fs";
import {validateStudies} from "../lib/validate-studies.mjs";
import {registerExamples} from "../lib/study-runtime.mjs";
import {limitsExamples} from "../../src/limits-examples.js";

await registerExamples(limitsExamples);
export function validateLimits(site) {
  const captures=JSON.parse(fs.readFileSync(new URL("./browser-checks.json",import.meta.url)));
  validateStudies(site,"limits",limitsExamples,5,captures);
}
