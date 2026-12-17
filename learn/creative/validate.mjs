import fs from "node:fs";
import {validateStudies} from "../lib/validate-studies.mjs";
import {registerExamples} from "../lib/study-runtime.mjs";
import {creativeExamples} from "../../src/creative-examples.js";

await registerExamples(creativeExamples);
export function validateCreative(site) {
  const captures=JSON.parse(fs.readFileSync(new URL("./browser-checks.json",import.meta.url)));
  validateStudies(site,"creative",creativeExamples,3,captures);
}
