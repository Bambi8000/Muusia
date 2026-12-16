import { letterformsExamples } from "../../src/letterforms-examples.js";
import { registerExamples } from "../lib/study-runtime.mjs";
await registerExamples(letterformsExamples);
export { letterformsExamples };
export { defs, patch, frame, svg, samples } from "../lib/study-runtime.mjs";
