import fs from "node:fs";
import {validateStudies} from "../lib/validate-studies.mjs";
import {geometryExamples} from "./fixtures.mjs";

const captures = JSON.parse(fs.readFileSync(new URL("./browser-checks.json",import.meta.url)));
export function validateGeometry(site) {
  validateStudies(site,"geometry",geometryExamples,17,captures);
}
