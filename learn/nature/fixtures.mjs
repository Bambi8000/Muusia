import { natureExamples } from "../../src/nature-examples.js";
import { registerExamples } from "../lib/study-runtime.mjs";
await registerExamples(natureExamples);
export { natureExamples };
export { defs, patch, frame, svg, samples } from "../lib/study-runtime.mjs";
