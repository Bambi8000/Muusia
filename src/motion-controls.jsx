import React from "react";
import { motionControls, motionPreset, motionValue } from "./defs/motion.js";
import { isParameterActive } from "./defs/parameter-visibility.js";
import { stageParameter } from "./defs/type-studio.js";
const line = { display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center", justifyContent: "space-between" };
export function MotionControls({ node, def, params, ctx, patch }) {
  const m = node.motion;
  const opts = motionControls(def).filter(
    (p) =>
      stageParameter(node.studioStage, p.key, params.mode) && (p.key === m?.key || isParameterActive(p, params)),
  );
  if (!opts.length && !m) return null;
  const current = opts.find((p) => p.key === m?.key);
  const preset = motionPreset(def, params);
  const set = (change) => patch({ motion: { ...m, ...change } });
  const samples =
    m && current ? [0, ctx.frameCount - 1, 0].map((frameIdx) => motionValue(def, m, { ...ctx, frameIdx })) : [];
  return (
    <details>
      <summary>
        Animate {current?.label || "a parameter"}
        {m ? " · " + m.curve : ""}
      </summary>
      <div style={{ display: "grid", gap: 5, marginTop: 6 }}>
        {!m ? (
          <button
            onClick={() =>
              patch({
                motion: opts.includes(def.params.find((p) => p.key === preset?.key))
                  ? preset
                  : motionPreset(def, params, opts[0].key),
              })
            }
          >
            Add keyframes
          </button>
        ) : (
          <>
            <select
              aria-label="Animated parameter"
              value={m.key}
              onChange={(e) => patch({ motion: motionPreset(def, params, e.target.value) })}
            >
              {opts.map((q) => (
                <option key={q.key} value={q.key}>
                  {q.label}
                </option>
              ))}
            </select>
            {current && (
              <>
                <div style={line}>
                  {["from", "to"].map((k) => (
                    <label key={k}>
                      {k}{" "}
                      <input
                        style={{ width: 75 }}
                        type="number"
                        step={current.step || "any"}
                        min={current.min}
                        max={current.max}
                        value={m[k]}
                        onChange={(e) => set({ [k]: +e.target.value })}
                      />
                    </label>
                  ))}
                </div>
                <select aria-label="Motion curve" value={m.curve} onChange={(e) => set({ curve: e.target.value })}>
                  {["End", "Loop", "Saw", "Hold"].map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
                {["Loop", "Saw"].includes(m.curve) && (
                  <div style={line}>
                    <label>
                      Cycles{" "}
                      <input
                        type="number"
                        min={1}
                        max={64}
                        style={{ width: 48 }}
                        value={m.cycles}
                        onChange={(e) => set({ cycles: Math.max(1, Math.min(64, Math.round(+e.target.value))) })}
                      />
                    </label>
                    <label>
                      Phase °{" "}
                      <input
                        type="number"
                        min={0}
                        max={359}
                        style={{ width: 48 }}
                        value={m.phase}
                        onChange={(e) => set({ phase: Math.max(0, Math.min(359, +e.target.value)) })}
                      />
                    </label>
                  </div>
                )}
                <div>First / last / restart · {samples.map((x) => Number(x.toFixed(3))).join(" → ")}</div>
                <div>
                  Current {params[m.key]} · wires take priority.{" "}
                  {isParameterActive(current, params) ? "" : "Inactive in this mode."}
                </div>
              </>
            )}
            <button onClick={() => patch({ motion: undefined })}>Remove keyframes</button>
          </>
        )}
      </div>
    </details>
  );
}

export function StudyControls({ spec, node, patch }) {
  const values = spec.fields.map((field, i) => node.study?.values?.[i] ?? field.value);
  const enabled = !!node.study?.enabled;
  return (
    <div style={{ display: "grid", gap: 5 }}>
      <label>
        <input type="checkbox" checked={enabled} onChange={() => patch({ study: { enabled: !enabled, values } })} />{" "}
        {spec.label}
      </label>
      {enabled &&
        spec.fields.map(({ label, value, min, max, step }, i) => (
          <label style={line} key={label}>
            {label}
            <input
              style={{ width: typeof value === "string" ? 130 : 78 }}
              value={values[i]}
              type={typeof value === "string" ? "text" : "number"}
              min={min}
              max={max}
              step={step}
              maxLength={500}
              onChange={(e) => {
                const next = [...values];
                next[i] = typeof value === "string" ? e.target.value : +e.target.value;
                patch({ study: { enabled, values: next } });
              }}
            />
          </label>
        ))}
    </div>
  );
}
