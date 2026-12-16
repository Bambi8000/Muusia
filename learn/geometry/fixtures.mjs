import { geometryExamples } from "../../src/geometry-examples.js";
import { registerExamples } from "../lib/study-runtime.mjs";
await registerExamples(geometryExamples);
export { geometryExamples };
export { defs, patch, frame, svg, samples } from "../lib/study-runtime.mjs";
