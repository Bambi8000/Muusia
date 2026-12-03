# Muusia — Custom Node API (v1.4, app v2.85)

This document is a **complete, self-contained specification** for writing a custom node
for Muusia, a node-graph editor for generative pen-plotter art. You can hand this
document to a developer or an AI assistant and ask for a node; the resulting file is
imported in the app via the **Node ⇣** button (top toolbar). (Built-in nodes use the same definition object in ESM form under `src/defs/nodes/` — an import line plus `export default { ... };` — but this plotternode format is the one for user imports.)

---

## 1. What a node is

A node is a single JavaScript **object literal** in its own file. The file must contain
*exactly one expression* that evaluates to the definition object — no `import`, no
`export`, no surrounding statements. It is evaluated in a sandbox where a set of helper
functions (section 6) are available as free variables.

**Minimal valid file:**

```js
({
  key: "hello_rings",
  name: "Hello Rings",
  cat: "gen",
  ins: [Pin("style", "Style")],
  outs: [Pin("paths")],
  params: [
    { key: "count", label: "Rings", type: "slider", min: 1, max: 30, step: 1, def: 8 },
    { key: "layer", label: "Pen", type: "pen", def: 0 },
  ],
  compute(ins, p, ctx) {
    const { W, H } = ctx;
    const paths = [];
    for (let i = 1; i <= Math.round(p.count); i++) {
      const r = (Math.min(W, H) / 2 - 10) * (i / p.count);
      const pts = [];
      for (let k = 0; k < 64; k++) {
        const a = (k / 64) * Math.PI * 2;
        pts.push([W / 2 + Math.cos(a) * r, H / 2 + Math.sin(a) * r]);
      }
      paths.push({ pts, closed: true, layer: Math.round(p.layer) });
    }
    return applyStyle({ paths }, ins[0]);
  },
})
```

Wrap the object in parentheses `({ ... })` exactly as shown.

---

## 2. The core datatype: path set

Everything flowing through blue wires is a **path set**:

```js
{ paths: [ { pts: [[x, y], ...], closed: boolean, layer: number }, ... ] }
```

- `pts` — array of `[x, y]` points in **millimetres**, canvas coordinates
  (origin top-left, x → right, y → down). Canvas size comes from `ctx.W` / `ctx.H`.
- Points MAY carry an optional third component `[x, y, z]`: millimetres of
  Z plunge below the machine profile's pen-down contact (written by Brush Z and Needle Punch;
  negative values lift ABOVE contact - written by Fade Out for slow-lift
  tails). The G-code export turns it into simultaneous Z moves, clamped to
  ±6 mm and capped at the profile's pen-up height. The
  component is silently dropped by any modifier that maps `([x, y]) => ...`,
  so pressure nodes must sit LAST in the chain. SVG export and preview
  ignore it.
- **Point order = pen travel direction.** This is a first-class property: the machine
  export uses it to rotate a brush along the stroke. Never randomize point order
  casually; if you generate closed shapes, generate them with a consistent winding.
- `closed` — `true` means the pen returns to `pts[0]` at the end (do **not** repeat the
  first point at the end yourself).
- `layer` — integer pen index `0..11` (12 pens; colors/names user-editable in the app). Layers
  become pen-change stops in G-code and `<g>` groups in SVG export.
- `strokeWidth` — optional finite positive stroke width in millimetres. Preview
  and SVG honour it (capped at 10 mm); paths without it keep the historical
  appearance byte-for-byte in SVG. This is a presentation/coverage hint, not
  a physical pen command: G-code and DXF remain centreline geometry. Modifiers
  that reconstruct paths may discard optional presentation metadata.

- `receiptStrokeWidth` — optional finite positive coverage width in millimetres,
  capped at 10 mm, honoured only by receipt rasterization. GIF to Receipt opts
  in so its sampled dot rows keep their coverage. Existing paths (including
  paths with only `strokeWidth`) retain their historical receipt pixels.
  G-code and DXF remain centreline geometry; modifiers may discard this hint.

Curves do not exist: everything is a polyline. Sample curves densely enough
(typically a point every 0.5–2 mm) to look smooth.

An empty result is the constant `EMPTY` (`{ paths: [] }`).

**Point budget:** bound generator work explicitly (roughly 120 000 points per
heavy generator is a useful target). The evaluator preserves complete outputs;
combining existing paths may exceed that target. Never truncate a path-set prefix:
that silently loses later details, pen layers and Merge inputs.

## 3. Definition fields

| Field | Type | Notes |
|---|---|---|
| `key` | string | Unique id, `^[a-z][a-z0-9_]*$`. Must not collide with built-ins. |
| `name` | string | Palette / node title. |
| `desc` | string, recommended | One-paragraph help shown by the node's **?** button and as tooltip. Write it for a user: what it draws, what the key params do, a chaining tip. |
| `cat` | string | Palette section: `"gen"` (Generators), `"mod"` (Modifiers), `"dec"` (Decorators), `"duo"` (Combiners), `"math"` (Math). |
| `group` | string, required for gen/mod | Palette folder. Generators: `geometric`, `organic`, `machines`, `nature`, `creatures`, `space`, `scientific`, `structural`, `textimg`. Modifiers: `transform`, `deform`, `pathops`, `cutsplit`, `fillstyle`, `penout`. Nodes without a group do not appear in folder view. |
| `ins` | array *or* `(node) => array` | Input pins, see below. |
| `outs` | array *or* `(node) => array` | Output pins. A function enables a dynamic count (read `node.params`). |
| `params` | array | Parameter descriptors, section 4. |
| `compute` | function | `(ins, p, ctx, node) => result`, section 5. |
| `overlay` | function, expected for spatial params | `(params, ctx, ins?) => guides[]` — dashed preview guides shown when the node is selected. The engine also passes the node's resolved data inputs as an optional third argument (unwired pins are `undefined`), so a node with a wired region input can return the region's closed paths as `{kind:"poly"}` guides; guard with `(ins && ins[k]) || EMPTY` and cap the guide count. Guide kinds: `{kind:"rect",x,y,w,h}`, `{kind:"circle",cx,cy,r}`, `{kind:"point",x,y}`, `{kind:"arrow",x1,y1,x2,y2}`, `{kind:"poly",pts}`. Never plotted. **Required convention:** any node whose parameters place, size or bound a spatial region — zones, masks, pools, margins, placement offsets, effect areas — must provide an overlay showing that region (see Smear, Ripple, Eraser). Compute the guide with the same math as `compute` so the guide matches the output exactly. Since 2.47 the engine also passes the node object as an optional FOURTH argument — `(params, ctx, ins, node)` — so a node carrying frozen data (e.g. Portrait's `node.data.analysis`) can draw it as guides. Guard everything: the argument may be absent (older callers), `node.data` may be missing, and frozen data may be garbage from an imported patch; a guide function must never throw. |
| `bgImage` | flag (2.51) | Background-underlay node: the file param intakes via the Portrait image pipeline (EXIF orientation honored, long side 1280 px, JPEG dataURL frozen at `node.data.src` + dims/grayscale at `node.data.img`), and the preview draws the node's `bgRender()` UNDER the paths — always visible, not only when selected. One bgImage node renders at a time. The image travels inside the patch. |
| `bgRender` | function (2.51) | `(params, ctx, node) => {src, cx, cy, w, h, rotDeg, opacity, gray} \| null` — what the preview draws for a `bgImage` node, in canvas mm. Never plotted, never exported. Must never throw; return `null` to hide. |
| `hidden` | flag | Hides the node from the palette while old patches keep loading and rendering unchanged — the legacy-alias mechanism (Route since 2.3x, Trace Image since 2.51). |
| `onFile` | function, optional | `(text) => data | Promise<data>` — parse a file for a `type:"file"` param. **The result is stored at `node.data.svg`** (the `.svg` key is a historical artifact of Import SVG and applies to every file node — Point Cloud reads its point data from there too); `compute` must read `node && node.data && node.data.svg`. |
| `fileLabel` | string, optional | Label for the file picker button (default "Choose SVG…"). **Definition-level field** — set it next to `key`/`name`, not inside the param descriptor. |
| `fileButtonLabels` | object, optional | Per-file-param button text, e.g. `{ file: "Choose image A…", file2: "Choose image B…" }`. Overrides `fileLabel` and the usual image picker label for those keys. |
| `fileAccept` | string, optional | `accept` attribute for the file input, e.g. `".geojson,.json"` (default `.svg`). **Definition-level field**; a `fileAccept` placed inside the param descriptor is silently ignored. |
| `fileBinary` | boolean, optional | Definition-level flag (v2.49). The file is read as a **dataURL** (like `fileImage`) but routed to the normal `onFile` branch, so `onFile` receives the dataURL string and can base64-decode binary formats (see Sound Line's WAV parser). Result still lands at `node.data.svg`. Set `fileAccept` too — it now wins over the `image/*` default. |
| `fileAnimation` | boolean, optional | Opt-in for animated file nodes with `onFile`. A successful result can include integer `frameCount` (1–999) to stop Play, reset to the first frame and set ANIMATE Frames; an optional short `summary` is appended to the file label. Only the most recently selected file for the same node/param can commit an asynchronous result. Frozen frames still belong at `node.data.svg`. GIF to Receipt and GIF to G-code decode in the browser only during import, then evaluate saved RGB data synchronously. |
| `fileImage` | boolean, optional | Definition-level flag. The file picker reads a **dataURL** and the engine decodes the raster itself; the button label becomes "Choose image…" automatically. The result is frozen at **`node.data.img`** = `{ w, h, g, rgb }`: `w`/`h` are the downsampled pixel dimensions (long side capped at 160 px by default, or `imageMax` up to 1600), `g` is a `w*h` array of **darkness** 0..1 (1 = black, alpha composited over white), and `rgb` (since 2.61) is a `w*h*3` array of 0..255 channel bytes in the same pixel order, also flattened over white. Read a pixel as `img.g[y * img.w + x]` / `img.rgb[(y * img.w + x) * 3 + channel]`. **`rgb` may be absent** on photos loaded by a pre-2.61 build — always guard (`img.rgb && img.rgb.length === img.w * img.h * 3`) and fall back to `g`. `compute` must read frozen data and return `EMPTY` when it is missing. |
| `fileImageSlots` | object, optional | For multiple `fileImage` picker params, map each param key to a distinct `node.data` field, e.g. `{ file: "img", file2: "img2" }`. Without a mapping, each picker writes `node.data.img`. Saved patches include both frozen images. Image Compare shows the two-image pattern. |
| `faceAnalysis` | boolean, optional | Definition-level flag. File intake switches to the portrait pipeline (EXIF orientation honored, long side resized to 1280 px, re-encoded JPEG frozen at `node.data.src`) and the inspector shows an **Analyze face** button when a photo is loaded. The result is frozen to `node.data.analysis` (schema: MUUSIA-PORTRAIT-SPEC.md); a new photo invalidates it. Compute reads only frozen data. |


Saved Muusia projects may include `animation: { frames: 24 }` (integer 1–999).
Loading restores the timeline count at its first frame with Play stopped. Help
examples may opt into a starting count with a top-level `frames` field.

**File intake needs two halves.** The definition-level fields above configure how
a file is read (`onFile`, `fileBinary`, `fileImage`, `fileAccept`, `fileLabel`),
but the picker itself comes from a `type: "file"` param row in `params`. Declare
both, or the node loads nothing and gives no clue why — validators should assert
the param exists rather than trusting the definition fields.

**Pins:** create with `Pin(type, label?)` where type is `"paths"`, `"value"`,
`"style"` or `"mesh"`. Only equal types connect. Examples:
`ins: [Pin("paths", "Target"), Pin("paths", "Mask")]`,
`outs: (node) => Array.from({length: Math.round(node.params.count)}, (_, i) => Pin("paths", String(i+1)))`.

### The `"mesh"` pin (v2.66)

The fourth pin type carries a triangle mesh between nodes, so a generator can
feed a consumer directly instead of the user exporting an STL and loading it
back. Blob Mesh produces one, Mesh Slice consumes one.

The payload is a plain object and **both ends must agree on it**:

```js
{ kind: "mesh", tri: <triangle count>, v: [x,y,z, x,y,z, x,y,z, ...], dims: [dx,dy,dz] }
```

- `v` is flat, 9 numbers per triangle, `v.length === tri * 9`.
- **Normalised at the source:** centred on the origin and scaled so the longest
  dimension is exactly 1, with coordinates rounded to 1e-4. `dims` holds the
  resulting proportions (its largest entry is 1). The consumer decides real-world
  size in mm. An STL loaded from disk is normalised the same way at intake, so a
  wired mesh and an imported file slice identically — do not skip this or the two
  paths will disagree about scale with no visible error.
- The mesh is **not paths**: it never reaches the canvas, the exporters or the
  route optimiser. A node whose port 0 is a mesh will preview as blank, so put a
  paths output first when the node should show itself (Blob Mesh outputs
  Wireframe, Silhouette, then Mesh).
- `defaultFor("mesh")` is `null`, so an unconnected mesh input arrives as `null`.
  Guard with `ins[i] && ins[i].kind === "mesh"` — an EMPTY `{paths:[]}` can also
  turn up if something else is wired in by mistake.
- Adding a pin type means adding a `TYPE_COLOR` entry in App.jsx: the port dot
  reads `TYPE_COLOR[pin.type]` with no fallback and renders invisible without one.

### Live input: the Controller seam (v2.71)

A node must never read a device. `ctx` is not a way round it either: exports,
thumbnails and every animation frame re-evaluate the graph, and a value that
differs between those runs breaks determinism silently. The rule is:

> **Live input is written into PARAMETERS by the engine, never read inside
> `compute`.**

`src/live-input.jsx` listens to the keyboard and the Gamepad API and calls
`setParam` on every Controller node in the current graph level. `compute` stays
a pure function of `(ins, p, ctx)`; the params save with the patch, so a gesture
is reproducible and an export replays exactly what was on screen.

Three costs come with that seam, and all three are managed in the module rather
than in the node:

- **Re-evaluation.** Every param write re-runs the whole graph, so a 60 Hz input
  stream would lock a heavy patch. Writes are capped at 20 Hz per node and
  skipped entirely when nothing moved past the channel's quantum.
- **Undo history.** App.jsx coalesces changes inside 400 ms, far too short for a
  continuous stream — a long gesture would flush real history out of the
  60-entry buffer. `histRef.current.live` marks a gesture in progress and the
  history effect pushes ONE snapshot for it.
- **The adoption race.** `setParam` is async, so on the frame after a write the
  incoming props still carry the old value. Adopting it would fight your own
  value and jitter. Each channel carries a pending flag and ignores the prop
  until it catches up, which is also what lets a manual slider edit or an undo
  win.

Two things are worth copying if you build a similar seam. Keep ONE unit for
every channel and let the node map it — per-control natural units force the
output range to apply to some layouts and not others, and need a parameter per
control. And if a table has to exist in both the node and the module, have the
validator parse the module's copy and compare: the node decides which pin is
which and the module decides which control writes which param, so a drift wires
a pin to the wrong control and nothing else notices.

## 4. Parameter UI types

Each descriptor: `{ key, label, type, def, ... }`. The engine auto-generates the UI row
and, for numeric and checkbox types, a green **value input port** so any parameter can be driven by
wires — you get modulation for free.

| `type` | Extra fields | UI |
|---|---|---|
| `slider` | `min, max, step` | Slider + clamped number box (numeric port). |
| `seed` | — | Number box + dice button (numeric port). |
| `select` | `options: ["A", "B"]` | Dropdown. `p.key` is the **string**. |
| `check` | — | Checkbox → boolean. Accepts a green value wire: finite values below 0.5 become false, values at least 0.5 become true. Wired controls show the live state and disable manual edits; removing the wire restores the saved manual boolean. |
| `multi` | `options: ["A", "B"]`, array default | A checklist with one green value input per option, using `p:<key>[<zero-based option index>]`. Each wire controls only that choice with the checkbox threshold; `p[key]` remains an array of selected option strings. Unwired choices and saved manual selections survive. Keep option order stable for saved wires. |
| `pen` | — | 12 color dots → integer 0–11. |
| `text` | — | Single-line text field. |
| `tilepoints` | Array default `[[x,y,curve], ...]` | Draggable corner knots in normalized local 0–1 coordinates, with exact X/Y percent fields and square/curve toggles. `curve=0` means square; 1 means smooth. One to six points; the consuming node defines fixed anchors. Stored as an array in params, without a numeric wire. |
| `drawpath` | Array default `[[x,y], ...]` | Draw an open or closed path in a normalized 0–1 paper editor. Points mode adds, drags and removes control points, with exact X/Y percent fields; Freehand captures a stroke and thins it to at most 128 stored points. The node chooses whether to close the path and how to map the normalized drawing onto the canvas. Stored with the patch, without a numeric wire. |
| `file` | — | File picker; pair with `onFile`. **This row is what renders the picker.** `onFile`, `fileBinary`, `fileAccept` and `fileLabel` are all definition-level and none of them creates a button: a node declaring every one of them but no `type: "file"` param opens an inspector with no way to load anything (v2.65 Mesh Slice reached the browser like that). |

Compute must tolerate any numeric value: wires can push values outside min/max, and
since v2.18 the user can raise any slider's max per node (**⚙ slider setup**), so your
declared `max` is a default, not a guarantee. Clamp inside `compute` where physics
demands it, `Math.round()` values used as counts, and let a `margin`/fit keep output
on-sheet at extreme values.

## 5. The compute contract

```js
compute(ins, p, ctx, node) → pathSet | number | style | array-of-pathSets
```

- `ins` — array aligned with `ins` pins. **Any element can be `undefined`**
  (unwired). Guard the primary input with `const src = ins[0] || EMPTY;`.
  A `value` input arrives as a `number`; a `style` input as an opaque object you only
  pass to `applyStyle`.
- `p` — plain object of parameter values, numeric params already resolved from wires.
- `ctx` — `{ W, H }` canvas size in mm. Since 2.51 also `ctx.machine` —
  `{ originX, originY, flipY, laserOffX, laserOffY, workW, workH }` from the
  active machine profile, for nodes that convert DRO/machine coordinates to
  canvas mm (Image Underlay anchors, Single Marker DRO mode). Guard it: the
  field may be absent in older callers and bare validator harnesses.
- `node` — the node instance; only needed for `node.data` (file payloads) or dynamic outs.
- Return one path set normally; a `number` for math nodes (`outs: [Pin("value")]`);
  an **array of path sets** if `outs` declares multiple outputs.

**Rules:**
1. **Pure and deterministic.** No DOM, no fetch, no globals, no `Math.random()` — use
   `mulberry32(seed)` with a seed parameter so results are reproducible.
2. **Never mutate inputs.** Build new arrays; copy points you modify
   (`path.pts.map(([x, y]) => [x + dx, y])`).
3. Runs on every parameter change — keep it fast (aim < 50 ms typical settings).
4. Generators should accept a Style input: declare `ins: [Pin("style", "Style")]` and
   end with `return applyStyle({ paths }, ins[0]);`.
5. Modifiers that displace points should densify first
   (`resample(path.pts, path.closed, 1)`) so bends look smooth.

## 6. Helper library (free variables)

| Helper | Signature | Behavior |
|---|---|---|
| `Pin` | `(type, label?) → pin` | Pin descriptor. |
| `EMPTY` | constant | `{ paths: [] }`. |
| `PENS` | constant | Array of 12 `{ name, c }` pen colors; use `PENS.length` for cycling. |
| `mulberry32` | `(seed) → () => float` | Deterministic PRNG in `[0,1)`. |
| `hash2` | `(x, y, seed) → float` | Deterministic hash of a lattice cell, `[0,1)`. |
| `noise2` | `(x, y, seed) → float` | Smooth 2-D value noise, `[0,1)`. Feature size ≈ `1/scale` when you sample `noise2(x*scale, y*scale, seed)`; typical scale 0.005–0.1. For fBm, sum octaves at doubling frequency, halving amplitude. |
| `resample` | `(pts, closed, step) → pts` | Even resampling at `step` mm spacing. |
| `pathLength` | `(pts, closed) → mm` | Polyline length. |
| `applyStyle` | `(pathSet, styleOrUndefined) → pathSet` | Applies a Stroke style (dashes etc.); pass-through if style is `undefined`. |
| `signedArea` | `(pts) → number` | Shoelace. In this y-down system, **positive = clockwise on screen**; use to normalize winding or find inward normals. |

Standard `Math` is available. Nothing else is — no imports.

## 7. Recipes

**Modifier skeleton** (per-point displacement):

```js
({
  key: "shear_x",
  name: "Shear X",
  cat: "mod",
  ins: [Pin("paths")],
  outs: [Pin("paths")],
  params: [{ key: "amt", label: "Shear", type: "slider", min: -2, max: 2, step: 0.05, def: 0.5 }],
  compute(ins, p, ctx) {
    const src = ins[0] || EMPTY;
    const paths = src.paths.map((path) => ({
      ...path,
      pts: resample(path.pts, path.closed, 1.5).map(([x, y]) => [x + (y - ctx.H / 2) * p.amt, y]),
    }));
    return { paths };
  },
})
```

**Per-path transform:** compute the centroid, transform points around it, keep
`closed`/`layer` via `{ ...path, pts }` spread.

**Random-with-seed:** `const rng = mulberry32(p.seed * 7919 + 13);` — mix the seed with a
prime; derive per-item streams as `mulberry32(p.seed * 7919 + i * 613)` so item `i` is
stable when others change.

**Dots/stamps:** a "dot" is a small closed polygon (6–10 points), not a zero-length path.

## 8. Common pitfalls

- Returning `{pts, closed}` objects directly instead of wrapping in `{ paths: [...] }`.
- Forgetting `ins[0] || EMPTY` → crash when unwired.
- Duplicating the first point at the end of a closed path (double pen-down at one spot).
- Using `Math.random()` → un-reproducible art, no seed control.
- Emitting millions of points (deep recursion, tiny steps) — respect the budget.
- Coordinates outside `0..W / 0..H` are allowed (modifiers may pull them back) but
  anything still outside at export prints off-canvas; prefer a `margin` param.
- Spatial-region params without an `overlay` — if the node has a zone, area, mask,
  margin box or placement the user tunes blind, add `overlay()` guides for it.
  Reuse the exact region math from `compute` (share the formula, don't approximate),
  so the dashed guide and the plotted result never disagree.

## 9. Testing your node before importing

The definition file is plain JavaScript, so you can validate it in Node.js with a
ten-line harness — the same practice used for every built-in node. **Keep these
helper snippets verbatim-identical to `src/defs/helpers.js`** — a drifted or stubbed
helper makes the harness test a different node than the app runs (v2.45 lesson):

A `fileImage` node needs no browser: build a synthetic image by hand and pass it
as the fourth `compute` argument —
`def.compute([undefined], p, {W:297,H:210}, { data: { img: { w, h, g, rgb } } })`
— then assert the no-image case returns `EMPTY`, that a pure-white image emits
nothing, and that an `img` without `rgb` still renders (the pre-2.61 fallback).

```js
const fs = require("fs");
const Pin = (t, l) => ({ type: t, label: l });
const EMPTY = { paths: [] };
const PENS = Array.from({ length: 12 }, (_, i) => ({ name: "P" + i, c: "#000" }));
function mulberry32(seed){let a=seed>>>0;return function(){a|=0;a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};}
function hash2(x,y,seed){let h=seed+x*374761393+y*668265263;h=(h^(h>>>13))*1274126177;return((h^(h>>>16))>>>0)/4294967296;}
function noise2(x,y,seed){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi;const u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);const a=hash2(xi,yi,seed),b=hash2(xi+1,yi,seed);const c=hash2(xi,yi+1,seed),d=hash2(xi+1,yi+1,seed);return(a+(b-a)*u)*(1-v)+(c+(d-c)*u)*v;}
function resample(pts,closed,step){/* even resampling; see spec section 6 */ if(pts.length<2)return pts.map(p=>p.slice());const src=closed?[...pts,pts[0]]:pts;const out=[src[0].slice()];let acc=0;for(let i=1;i<src.length;i++){let[x0,y0]=src[i-1],[x1,y1]=src[i];let seg=Math.hypot(x1-x0,y1-y0);while(acc+seg>=step){const t=(step-acc)/seg;const nx=x0+(x1-x0)*t,ny=y0+(y1-y0)*t;out.push([nx,ny]);x0=nx;y0=ny;seg=Math.hypot(x1-x0,y1-y0);acc=0;}acc+=seg;}if(!closed)out.push(src[src.length-1].slice());return out;}
const pathLength=(pts)=>{let l=0;for(let i=1;i<pts.length;i++)l+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);return l;};
const applyStyle=(ps)=>ps, signedArea=()=>0;
const H = { Pin, EMPTY, PENS, mulberry32, hash2, noise2, resample, pathLength, applyStyle, signedArea };
const N = new Function(...Object.keys(H), '"use strict"; return (' + fs.readFileSync("my.plotternode.js","utf8") + ");")(...Object.values(H));
const p = {}; for (const pr of N.params) p[pr.key] = pr.def;
const r = N.compute([undefined], p, { W: 210, H: 297 }, {});
console.log(r.paths.length, "paths");
```

Checks worth automating: every point finite and on-sheet across several seeds and
extreme parameter values; determinism (same inputs → identical JSON); the seed
actually changes the output; total points under the 120 000 budget; parameter
behaviors verified with numbers rather than by eye.

## 10. Importing

Save the file as e.g. `myname.plotternode.js` → **Node ⇣** in the toolbar → the node
appears in its palette category immediately. The definition source travels inside saved
patch files, so patches using custom nodes are self-contained. Re-importing the same
`key` replaces the previous version.

### Optional fragment identity (local PlotterFiles expansion)

A path may carry a primitive `group` identifier (string or number) to keep its
related contours together. SVG Batch Layout assigns the slot index; Fragment
Layout's Explicit group and Plot Prepare preserve these boundaries. This is
optional metadata, not a new pin type. Modifiers that rebuild path objects can
lose it (including Import SVG); use closed-containment grouping there, or assign
explicit groups at the source. Do not infer that every existing node preserves
this field. When transforming a group, apply the same affine transform to all
its paths; do not lay out holes and interior details as separate illustrations.

### Surface Composer context (2.183)

Independent Content evaluates the actual graph at each original paper's physical
`ctx.W` / `ctx.H`. Its optional, immutable `ctx.surface` contains `number`
(stable array index + 1), `printRank` and `count` (visible print order),
`centerXmm`, `centerYmm`, `rotationDeg` (clockwise), `widthMm`, `lengthMm`,
`distanceMm` (from surface centre), `seed` (stable ID + contentSeed uint32),
and `t` (0–1 visible print rank). Surface Context exposes these as numeric pins.
Normal graph, catalog and mapped evaluation omit the field; nodes must provide
a canvas fallback. Bound group inputs receive the same context. A partial print
range crops the original paper evaluation; it never changes context or refits
content. No device or mutable live state enters compute.

## Brush / Ink Decay physical plan contract

`brushink` returns `[PS, reloadCount, contactDistanceMm]`. Its ordinary path points
use the existing immersion-depth third component. `PS.brushInk` version 1 holds
settings, measured-or-simulated samples, source physical strokes, explicit ordered
operations and statistics; operation stroke points carry absolute Z. Path markers
`__brushInk` hold stroke IDs and appearance samples, not machine instructions.
Artwork and machine coordinate spaces are explicit. Drying targets are mapped
and nozzle-compensated exactly once by `brush-ink-export.js`.

Both built-in registry definitions and imported custom definitions use
`withBrushPlanGuard`. Identity output pass-through retains a physical plan;
reconstructed path output from any physical input is marked `brushInkInvalid`.
Errors in those computations also retain invalid-plan tracking. Generic route
optimisation preserves physical jobs. UI machine export dispatches only canonical,
complete brush plans to the ordered exporter and refuses transformed/cropped jobs.
Do not strip a marker or metadata in order to export derived geometry as brush
G-code. Put modifiers before this node and regenerate the physical plan.

Brush calibration files use app `muusia-brush-ink-profile`, version 1 and
`distanceUnit: "mm"`; samples contain strictly increasing `distance` starting at
zero, independent `density`/`coverage` in 0–1, and positive `width` in mm.
Profiles also retain conditions and metadata. These are incompatible with Stamp
count calibration. See [Brush / Ink Decay](MUUSIA-BRUSH-INK.md) for user workflow,
export limitations and unmeasured hardware work.
