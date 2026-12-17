import fs from "node:fs";
import {validateStudies} from "../lib/validate-studies.mjs";
import {scienceExamples} from "./fixtures.mjs";

const captures = JSON.parse(fs.readFileSync(new URL("./browser-checks.json",import.meta.url)));
export function validateScience(site) {
  validateStudies(site,"science",scienceExamples,20,captures);
}
