import { glitchExamples } from "../../src/glitch-examples.js";
import { registerExamples } from "../lib/study-runtime.mjs";
await registerExamples(glitchExamples);
export { glitchExamples };
export { defs, patch, frame, svg, samples } from "../lib/study-runtime.mjs";
