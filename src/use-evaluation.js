import { useState, useMemo, useEffect, useRef } from "react";

const expensive = new Set([
  "mosaic", "fingerprint", "growth", "text_roll", "river", "gif_gcode", "gif_receipt",
  "type_studio",
  "avatar3d",
  "portrait",
  "frame_grid",
  "collect_frames",
  "meshslice",
  "coral",
  "inflate3d",
  "stipple",
  "primitive_image",
  "image",
  "photo_trace",
  "attractor",
  "diffgrowth",
  "polystudio",
]);
const pending = { out: {}, pvals: {}, ghosts: {}, errors: {}, issues: {}, pending: true };
export function background(level) {
  return level.nodes.some((n) => expensive.has(n.type) || (n.type === "group" && n.data && background(n.data)));
}

// Each result belongs to one immutable request. A late message can never
// replace a newer result or enable export while an edit is in progress.
export function useEvaluation({ root, stack, ctx, pensVer, primary, focusWatch, previewWorker, evaluateAt, pens }) {
  const [attempt, retry] = useState(0);
  const [done, finish] = useState(null);
  const running = useRef(null);
  const request = useMemo(() => {
    let level = root;
    for (const id of stack) level = level.nodes.find((n) => n.id === id)?.data || level;
    const targets = level.nodes
      .filter((n) => !n.collapsed || n.id === primary || n.id === focusWatch)
      .map((n) => n.id);
    // Keep diagnostics for collapsed nodes in the dependency closure.
    return { root, stack, ctx, targets, pens: pens.map((p) => ({ ...p })), pensVer, attempt };
  }, [root, stack, ctx, primary, focusWatch, pens, pensVer, attempt]);
  const asyncPreview = previewWorker && background(root) && typeof Worker !== "undefined";
  const immediate = useMemo(
    () => (asyncPreview ? null : evaluateAt(request.root, request.stack, request.ctx, request.targets)),
    [asyncPreview, evaluateAt, request],
  );
  // Keep an idle worker warm. An interrupted computation must be terminated
  // immediately, since a synchronous node cannot receive a cancel message.
  const idle = useRef(null);
  useEffect(() => () => {
    idle.current?.terminate();
    idle.current = null;
  }, [asyncPreview, previewWorker]);
  useEffect(() => {
    if (!asyncPreview) return;
    let active = true, worker;
    const stop = () => {
      active = false;
      clearTimeout(timer);
      worker?.terminate();
    };
    const fail = failure => {
      if (!active) return;
      stop();
      finish({ request, result:{ ...pending, pending:false, failure } });
    };
    const timer = setTimeout(() => {
      try {
        worker = idle.current || new previewWorker();
        idle.current = null;
        const sent = performance.timeOrigin + performance.now();
        worker.onmessage = ({ data }) => {
          if (!active) return;
          if (data.error) return fail(data.error);
          worker.onmessage = worker.onerror = worker.onmessageerror = null;
          idle.current = worker;
          worker = null;
          stop();
          const timing = { ...data.stats, compute:data.end-data.start,
            transfer:performance.timeOrigin+performance.now()-sent-(data.end-data.start) };
          finish({ request, result:{ ...data.result, timing } });
        };
        worker.onerror = (e) => fail(e.message || "Preview worker failed");
        worker.onmessageerror = () => fail("Cannot decode preview");
        worker.postMessage(request);
      } catch (e) {
        fail(e.message);
      }
    }, 40);
    running.current = () => fail("Preview cancelled. No output generated.");
    return () => {
      stop();
      running.current = null;
    };
  }, [request, asyncPreview, previewWorker]);
  if (immediate) return immediate;
  if (done?.request !== request) return { ...pending, cancel: () => running.current?.() };
  return done.result.failure ? { ...done.result, retry: () => retry((i) => i + 1) } : done.result;
}
