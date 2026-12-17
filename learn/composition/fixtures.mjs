import { compositionExamples } from "../../src/composition-examples.js";
import { registerExamples } from "../lib/study-runtime.mjs";
await registerExamples(compositionExamples);
export { compositionExamples };
export { defs, patch, frame, svg, samples } from "../lib/study-runtime.mjs";
