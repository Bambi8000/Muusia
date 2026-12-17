import fs from "node:fs";
import {validateStudies} from "../lib/validate-studies.mjs";
import {compositionExamples} from "./fixtures.mjs";

const captures = JSON.parse(fs.readFileSync(new URL("./browser-checks.json",import.meta.url)));
export function validateComposition(site) {
  validateStudies(site,"composition",compositionExamples,12,captures);
}
