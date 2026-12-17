import { clipToCanvas } from "./preview-crop.js";

// Validate the selected output before clipping, reordering, splitting or
// serializing it. An empty path array is a valid animation frame.
export function checkedOutput(result, id, port, target = "single", canvas) {
  if (result.pending) throw Error("Wait for the current drawing to finish.");
  const problem = result.failure || result.errors?.[id];
  if (problem) throw Error(problem);
  const output = result.out?.[id]?.[port];
  if (!Array.isArray(output?.paths)) throw Error("Selected drawing output is unavailable.");
  if (output.limitError) throw Error(output.limitError);
  const incomplete = result.work?.[id]?.find(item=>item.state==="incomplete");
  if (incomplete) throw Error(incomplete.message);
  if (output.inkDecayInvalid || output.brushInkInvalid ||
      output.paths.some(p=>(p.__stamp && !output.inkDecay) || (p.__brushInk && !output.brushInk)))
    throw Error("Tool plan changed. Apply the operation again after all geometry edits.");
  const tool = output.needleJob || output.inkDecay || output.brushInk;
  if (tool && target !== "single" && target !== "frame")
    throw Error("Use the complete original tool plan. It cannot be split or converted to this format.");
  if (output.receiptText && target !== "receipt")
    throw Error("Use the original ASCII receipt or switch to vector output.");
  if (output.thermalText?.length && !["receipt","receipt-frame"].includes(target))
    throw Error("Use receipt output to preserve Thermal Text.");
  return canvas ? clipToCanvas(output, canvas) : output;
}
