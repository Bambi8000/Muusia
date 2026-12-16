import { organicExamples } from "../../src/organic-examples.js";
import {legacyGeometryParams} from "../lib/legacy-geometry.mjs";
import { registerExamples, patch as studyPatch } from "../lib/study-runtime.mjs";
await registerExamples(organicExamples);
export { organicExamples };
export const patch = lesson => studyPatch(lesson,legacyGeometryParams);
export { defs, frame, svg, samples } from "../lib/study-runtime.mjs";
