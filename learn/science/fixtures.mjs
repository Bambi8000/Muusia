import { scienceExamples } from "../../src/science-examples.js";
import { registerExamples } from "../lib/study-runtime.mjs";
await registerExamples(scienceExamples);
export { scienceExamples };
export { defs, patch, frame, svg, samples } from "../lib/study-runtime.mjs";
