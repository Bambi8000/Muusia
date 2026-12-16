import fs from "node:fs";
import {validateStudies} from "../lib/validate-studies.mjs";
import {glitchExamples,patch} from "./fixtures.mjs";

const captures = JSON.parse(fs.readFileSync(new URL("./browser-checks.json",import.meta.url)));
export function validateGlitch(site) {
  validateStudies(site,"glitch",glitchExamples,13,captures,patch);
}
