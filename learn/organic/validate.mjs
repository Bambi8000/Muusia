import fs from "node:fs";
import {validateStudies} from "../lib/validate-studies.mjs";
import {organicExamples,patch} from "./fixtures.mjs";

const captures = JSON.parse(fs.readFileSync(new URL("./browser-checks.json",import.meta.url)));
export function validateOrganic(site) {
  validateStudies(site,"organic",organicExamples,12,captures,patch);
}
