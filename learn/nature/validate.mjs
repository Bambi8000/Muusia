import fs from "node:fs";
import {validateStudies} from "../lib/validate-studies.mjs";
import {natureExamples} from "./fixtures.mjs";

const captures = JSON.parse(fs.readFileSync(new URL("./browser-checks.json",import.meta.url)));
export function validateNature(site) {
  validateStudies(site,"nature",natureExamples,24,captures);
}
