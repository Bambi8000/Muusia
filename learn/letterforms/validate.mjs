import fs from "node:fs";
import {validateStudies} from "../lib/validate-studies.mjs";
import {letterformsExamples} from "./fixtures.mjs";

const captures = JSON.parse(fs.readFileSync(new URL("./browser-checks.json",import.meta.url)));
export function validateLetterforms(site) {
  validateStudies(site,"letterforms",letterformsExamples,10,captures);
}
