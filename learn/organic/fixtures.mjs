import { organicExamples } from "../../src/organic-examples.js";
import { registerExamples } from "../lib/study-runtime.mjs";
await registerExamples(organicExamples);
export { organicExamples };
export { defs, patch, frame, svg, samples } from "../lib/study-runtime.mjs";
