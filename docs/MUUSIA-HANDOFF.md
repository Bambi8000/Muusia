# MUUSIA — Project Handoff / Continuation Notes

Read this first when resuming Muusia development in a new chat. It captures the
current state, the conventions that must not be broken, and how work is done.
The repo itself is the source of truth; this file is the map.

Read `docs/MUUSIA-AGENTS.md` and `docs/MUUSIA-WORKSTATE.json` before editing.
Claude and Astra can both author nodes; ownership is per task and file scope.
The shared agreement controls startup, integration, validation and project sync.

## What Muusia is

A browser-based React node-graph editor for generative pen-plotter art, targeting a
pen-converted Ultimaker S5 and a salvaged X-Carve build (BTT Kraken + Klipper).
Build images by wiring nodes (generators → modifiers → export), get G-code or
layered SVG. Everything deterministic (seeded), everything live-previewed, every
numeric parameter drivable by other nodes including an animation frame clock.
Formerly "Plotter Patcher"; renamed to Muusia.

Daniel (Helsinki, AV/video systems + hardware maker) is the developer. Working
language of dev sessions is **Finnish**; code identifiers and all user-facing GUI
text are **English**.

## Repo layout (post-C0 split, v2.31)

- `src/App.jsx` — engine + UI only (~3.8k lines): graph evaluation, canvas, palette,
  inspector, preview (ZoomBox), export panel, machine setup, Mega Canvas, magnet jig,
  animation, help. Beginner examples moved to `src/examples.js` (loadExample
  injects `defaults` and honors an optional per-example `canvas:{W,H}`).
  Also hosts the two engine-bound DEFS entries: `group`, `reititys`.
- **Pin types are a closed set of four:** `paths`, `value`, `style`, `mesh`
  (`mesh` added 2.66). finishWire compares the type strings, so a new type
  refuses wrong connections for free — but it also needs a `TYPE_COLOR` entry
  (the port dot reads it with no fallback and renders invisible without one)
  and a `defaultFor` branch. Mesh payload contract in MUUSIA-NODE-API.md.
- `src/defs/helpers.js` — shared node helpers: `Pin, EMPTY, PENS (+PENS_DEFAULT,
  savePens, resetPens), mulberry32, hash2, noise2, resample, pathLength, applyStyle,
  isStyle, signedArea, parseSVG, SFONT, fontStrokes`. PENS loads user colors from
  localStorage key `muusia-pens` at import time (try/catch — Node CLI runs warn
  harmlessly about localstorage).
- `src/defs/nodes/*.js` — one file per node, **316 files** (318 nodes total, with
  group + reititys, which are Combiners/Routing entries defined inline in
  App.jsx and therefore absent from this directory — every count in
  NODES.md includes them, so a bare `ls | wc -l` is always two short;
  Generators 201, Modifiers 77). ESM format:
  `import { ... } from "../helpers.js";` + `export default { key: "x", name, cat,
  group, desc, ins, outs, params, overlay?, compute };`
- `src/defs/index.js` — assembles `DEFS_NODES` via `import.meta.glob` (eager),
  alphabetical by filename. **Adding a built-in node = dropping a file here.**
- `src/examples.js` — Help beginner examples: `{ name, desc, make(defaults) }`
  factories, node ids 9001+ / edge ids e9101+ (loadExample resets NEXT_ID to
  9500), params as diffs over `defaults(type)`, built-in nodes only, fixed
  seeds, optional `canvas:{W,H}`. Imports plain-ESM node helpers — runs in plain Node; check
  with `node tools/validate-examples.mjs` before build. New examples arrive
  as module exports (`*-module.json`, whole graph selected) and are converted
  to entries (param-diff + id renumbering).
- `src/dro.jsx` — Moonraker DRO: self-contained read-only websocket client +
  top-bar chip (live X/Y/Z, homed-axes dimming, 3 s auto-reconnect,
  re-subscribe on klippy restart). URL in the machine profile
  (`moonrakerUrl`). LAN/local only by design — since v2.50 an https origin
  with a ws:// URL never attempts to connect (mixed content cannot succeed):
  the Pages build shows a static dim "DRO LAN only" chip instead of a retry
  loop. The chip is fixed-width (constant "DRO" label, state in the dot color
  + tooltip, always-rendered X/Y/Z slots with tabular figures and dashes) so
  state transitions never reflow the top bar.
  Wired into App.jsx via tools/era/patch-dro.mjs.
- `src/catalog-browser.jsx` — the visual node catalog (B / toolbar Catalog):
  every non-hidden node as a live thumbnail (compute with default params on a
  fixed 150×100 mm thumb canvas; paths inputs get standard fixtures — first
  input circle+squiggle+rows, later inputs squiggle+rows so duo nodes see two
  different sets; 6000-pt budget per thumb, lazy 3-per-tick chunks, session
  cache). Deep search + category/tag filters + Surprise me; value/style
  outputs and file-input nodes get typed placeholders. Self-contained module
  (DEFS/CATALOG/PENS/theme injected as props), wired via
  tools/era/patch-catalog-browser-v259.mjs.
- `src/stack-view.jsx` — 3D layer stack preview + physical export (S /
  toolbar Stack): the drawing split into sheets (animation frames, max 12,
  or pens) and stacked as translucent plexi/glass panes in a rotatable
  CSS-3D view — drag to rotate, sheet spacing in mm, reverse order,
  per-sheet visibility, plexi tint, dark/paper/custom background,
  auto-orbit. Sheets render once to cached canvases; rotation never
  re-evaluates the graph. PHYSICAL EXPORT: per-sheet SVG/DXF/G-code files
  as ONE ZIP (buildZip — no browser multi-download prompt), sheet margin
  (physical sheet = canvas + margin), Mirror for back-painting (plot files
  only; preview stays the front view), drill marks M3/M4/M5 (clearance
  3.2/4.3/5.3 mm, corner inset param) and SFONT n/N sheet numbers on a
  selectable Mark pen. Preview shows margin + marks live. Mega Canvas and
  the stack don't combine. Self-contained (PENS/theme/evalFrame/exportText/
  buildZip/fontStrokes injected as props), wired via
  tools/era/patch-stack-view.mjs + tools/era/patch-stack-export.mjs.
- `docs/` — MUUSIA-HANDOFF.md (this), MUUSIA-NODES.md (every node),
  MUUSIA-NODE-API.md (custom-node authoring spec, plotternode format),
  MUUSIA-MAP.md (OSM map import guide: overpass-turbo workflow, sizing, queries),
  MUUSIA-PLOTTER-MECH-HANDOFF.md (X-Carve build: mechanics + ink blot tool),
  MUUSIA-MAGNET-JIG-SPEC.md (safe-areas / laser jig feature, design complete),
  MUUSIA-NODES-SRC.md (generated here by `tools/make-src-bundle.mjs`),
  MUUSIA-TAGS.json (curated node tag vocabulary, ~55 tags; merged into
  src/defs/catalog.js by make-catalog.mjs — tag a new node here in the doc
  batch).
  MUUSIA-PORTRAIT-SPEC.md (Portrait node: face analysis + tonal rounds +
  one-line modes, design complete),
- `klipper/` — machine-side configs at the repo root: `printer.cfg` draft for
  the BTT Kraken, `moonraker-cors.snippet.conf`, `viivain-screen.conf` (KlipperScreen menus, MECH-HANDOFF §7.1), pen-cal drafts, README with
  the firmware build recipe. Version-controlled source of truth; live copies
  on the Pi (`viivain`). Outside `src/` and `public/` — never touches the Vite
  build or Pages. Details: MUUSIA-PLOTTER-MECH-HANDOFF.md §1 and §5.1.
- `tools/` — living tools only; applied one-shots (surgery, versioned doc
  patches, era validators) live in `tools/era/` — do **not** re-run, anchored
  patches are not idempotent. Living: `extract.mjs`,
  `patch-docs.mjs`, `make-src-bundle.mjs`, **`bake.mjs`** (lab → built-in
  converter), `validate-examples.mjs` (structural check for src/examples.js), `speed-ladder.mjs` (Viivain motion-limit test G-code, MECH-HANDOFF §9.1), `bed-marks.mjs` (permanent bed alignment marks, MECH-HANDOFF §5.3). Every new node gets a
  `tools/validate-<name>.mjs` before it ships.
- `nodes-lab/` — experimental `.plotternode.js` files for the in-app **Node ⇣**
  import; not part of the build. Approved experiments graduate to `src/defs/nodes/`
  via `node tools/bake.mjs <name...>` (or `--all`): detects used helpers,
  writes the import line + `export default`, smoke-imports the result and
  deletes it on failure — no manual wrapper conversion. **Delete the lab file
  after a successful bake**: baked `src/defs/nodes/` is the source of truth,
  and a stale lab file can overwrite newer fixes on a re-bake (see
  nodes-lab/README.md).

## Build / release routine

- `npm run build` → `dist/index.html` (vite + vite-plugin-singlefile; standalone,
  offline). `npm run dev` for live work.
- Node count check: `ls src/defs/nodes | wc -l` (308, including Grid Hairs, Primitive Image and Shan Shui Landscape) — the old
  `grep -c 'cat: "'` on App.jsx is dead.
- Version: single `APP_VERSION` constant in App.jsx (UI header + G-code stamp).
  Bump with `sed -i '' 's/APP_VERSION = "2.XX"/APP_VERSION = "2.YY"/' src/App.jsx`,
  verify with `grep -o 'APP_VERSION = "[^"]*"' src/App.jsx`.
- Learn check: `npm run build` also builds the Learn site (`build:learn`), and the
  deploy workflow then runs `npm run check:learn` (learn/validate.mjs, ~18k checks:
  links, assets, patch integrity, screenshot + export provenance). **Run it locally
  after the build, before committing** — a red check:learn means Pages will not
  deploy. Captures may be older than APP_VERSION (never newer); any real change to
  tracked export/evaluation scope, machine.js or the listed helper/node dependencies
  needs an actual browser recapture (learn/README.md). Schema 2 does not hash the
  whole App.jsx and does not use the obsolete reviewedChange exception.
- Deploy: git push → GitHub Pages via CI (`.github/workflows/deploy.yml`),
  which serves **only the built `dist/`** — repo `docs/` is never online.
  Anything that must be reachable on Pages goes in `public/` (Vite copies it
  verbatim into dist, e.g. `public/sim/` → /Muusia/sim/). CDN lags ~10 min; `curl -s <url> | wc -c` +
  version grep distinguishes broken deploy from cache. Sentinel greps on
  `dist/index.html` must target string literals (GUI text, node keys) —
  minification renames identifiers, so variable/function names grep 0.
- zsh does not accept `#` comments in pasted commands.
- `.gitignore` covers `src/App.jsx.bak-*` (surgery-era backups).
- Hard-removal policy: nodes/params may be removed or change defaults between
  versions; old patches referencing removed keys are accepted casualties (Daniel
  keeps no critical legacy patches).

## Node authoring recipe (current)

1. Experiment as `nodes-lab/x.plotternode.js` (spec: MUUSIA-NODE-API.md), import
   via **Node ⇣**, iterate on look with Daniel.
2. Bake: `node tools/bake.mjs x` → `src/defs/nodes/x.js` (auto helper-import
   detection + ESM wrapper + import smoke-test; failed bakes are removed),
   then delete the lab file.
3. Write `tools/validate-x.mjs`: plain ESM imports of the node (no stubs needed),
   assert determinism (double run equal), finite coords, ≥2-pt paths, in-bounds,
   and every parameter's *liveness* plus any invariant that matters (symmetry,
   no-overlap gap, monotonic width, graph connectivity...). Run before build.
4. `npm run build` is the syntax gate — errors point at the exact node file.
5. Update `docs/MUUSIA-NODES.md` (paragraph + counts), tags/catalog and the
   HANDOFF version history **in the same release commit, before push**. Both
   Claude and Astra follow the shared release gate in MUUSIA-AGENTS.md.

## Working conventions (collaboration)

`docs/MUUSIA-AGENTS.md` is the shared workflow. These delivery conventions apply
according to the session's actual capabilities:

- Both authors may build nodes; one task owns each active file scope in
  `docs/MUUSIA-WORKSTATE.json`. One integrator handles the release.
- A repository-capable agent performs authorized work directly and reports the
  result. A web-only Claude session supplies complete, zsh-safe command blocks
  (no interactive `#` comments), expected outputs and its snapshot base commit.
- Use complete files when suitable or an idempotent anchored era patch for a
  stale-copy-sensitive engine/doc change. Integrate against the actual checkout;
  a full replacement must never overwrite newer unrelated work.
- Update docs with the implementation before push. Era doc patches remain useful
  for web-delivered batches; routine direct repository doc edits do not require a
  throwaway patch script. Derive versions/counts from disk, never old chat text.
- Run `tools/project-files.sh` after integration, and upload/replace its files in
  the Claude project before continuing there. The snapshot manifest records HEAD,
  APP_VERSION, dirty state, original paths and hashes. The command itself does not
  upload files. It includes machine.js, all app modules and the current Learn gate.
- Downloaded deliveries are integrated from explicitly identified files into
  their intended paths, then validated and baked as needed. Do not select an
  unrelated file just because it is the newest matching download. Lab nodes are
  plain `({...})` object literals; bake.mjs rejects IIFEs.

## Architecture — do not break these

- **One registry `DEFS`** = `{ ...DEFS_NODES, group, reititys }` in App.jsx. The
  engine knows nothing about specific nodes.
- **path-set datatype:** `{ paths: [{ pts:[[x,y]...], closed, layer }] }` in mm.
  **Point order = pen direction** (routing, brush rotation, Reverse respect it).
- **Pens:** 12 (indices 0–11), colors user-editable via the toolbar **Pens**
  popover (persisted in localStorage, preview/SVG only — G-code just names them:
  `; Pen 7: Magenta`). Nodes cycle with `% PENS.length`.
- **Typed wires:** paths (blue) / value (green) / style (yellow). Every numeric
  param auto-exposes a green input port (`toPort: "p:paramKey"`).
- **Determinism:** no `Math.random()` — all randomness from seed params via
  `mulberry32`/`hash2`/`noise2`.
- **Legacy Finnish internal keys** (do NOT rename — patches depend on them):
  `viiva`=Stroke, `radat`=Tracks, `arvo`=Value, `matem`=Math,
  `satunnainen`=Random, `tyylita`=Apply Style, `aaltoilu`=Wave. Display names
  are English; more Finnish keys exist in `src/defs/nodes/` filenames — never
  rename a node's `key`, only its `name`.
- Custom-node sources embed in saved patches. Patch id `"muusia"` (old
  `"plotter-patcher"` still loads), extension `.muusia.json`; `localStorage`
  default-patch key is still `"plotterpatcher-default"`.
- Custom import keys must not collide with built-ins (`evaluateNodeDef` rejects).

## UI systems (beyond nodes)

- **Preview zoom:** ZoomBox wraps the sidebar preview and the big preview — wheel
  zooms to cursor (1–16×), drag pans (magnet handles keep their own drag: pan
  ignores mousedown on circle/text), dblclick resets. The pop-out window zooms by
  width % with cursor-anchored scroll compensation + grab-drag pan.
- **Focus mode (v2.78, F):** the canvas narrows to a one-card strip (the
  selected node auto-scrolled into it, fully live: sliders, files, gear
  setup, promoted group params) and a large preview panel fills the rest.
  Two roles: EDIT (the node in the strip) and WATCH (the preview source).
  L / Lock watch pins WATCH so arrows only move EDIT — watch a Merge while
  tuning its inputs. ←/→ walk first-input upstream / first-consumer
  downstream, ↑/↓ cycle sibling inputs of the same consumer (fallback: all
  nodes in level order); only data edges count, param wires are not
  navigation. Guides button toggles overlay guides (drawn only when
  EDIT = WATCH). Right panel hidden while focused; Esc/F exits. Space fix
  shipped alongside: `primary` falls back to the last selected node
  (existence-checked per level) so Space always opens a preview, and the
  keydown guard passes Space through from focused range sliders with
  preventDefault — the browser default (page scroll) was the "canvas jumps
  to the bottom" bug.
- **Paper presets:** toolbar select (A5/A4/A3/A2 × wide/tall) sets canvas W×H;
  NumBoxes remain for custom sizes.
- **Node card header:** ? help · ⚙ slider setup · **D duplicate (that node)** ·
  minimize. `duplicateIds(ids)` is the core; Cmd/Ctrl+D duplicates the selection.
- **Add & Tidy:** `addNode` grid-scans the visible viewport for empty space
  (measured card boxes via `cardEls`); toolbar **Tidy** = `tidyNodes()`
  dependency-column layout (both live next to `addNodeAt` in App.jsx).
- **Moonraker DRO:** top-bar chip (src/dro.jsx) — click toggles the
  connection; green = klippy ready, amber = connecting / klippy down, red =
  retrying; the label is always "DRO" and the X/Y/Z slots are fixed-width
  (dashes while offline), so the top bar never jumps. On an https origin
  with a ws:// URL the chip is a static dim "LAN only" (no retry loop).
  Requires the local dev origins in Moonraker's cors_domains
  (klipper/moonraker-cors.snippet.conf, applied on viivain). Read-only: it
  never sends G-code.
- **Animation, Mini Canvas, magnet jig, machine profiles,
  Travel Stop, custom modules:** unchanged since v2.0–2.1 era; see MUUSIA-NODES.md
  and README for user-facing docs. Magnet jig functions (`magnetPlacement`,
  `jigGcode`, `buildZip`/`crc32`) live above APP_VERSION in App.jsx.
- **Mega Canvas Kinds (v2.50):** Sheets (the original C×R grid, sliceMega) or
  **Roll** — wallpaper strips: roll width × strips side by side (seam join in X
  only), pieces along the roll with no Y seam (sliceRoll, per-tile W/H, short
  last piece), registration ticks at piece boundaries, `S# P#` labels,
  `strip-XX-piece-YY` filenames, jig split and patch save/load fields
  (`mega.kind` + roll params; old patches load as Sheets byte-identically).
  Export kinds: G-code, SVG, and **DXF R12** (toDXF next to toSVG: POLYLINE
  per path on PEN_n layers, nearest-ACI colors, y-up flip, plunge z dropped).

## Version history (condensed)

### 2.219 — 2026-12-03 · Brush path marks and contact stops

In `codex/brush-path-strokes`, based on `984af7e`: Source Paths adds Follow
path (legacy default), Along path (separate tangent marks), and Across path
(normal marks), spaced by arc length. Movement adds Continuous movement
(default) or Move–stop–move without lifting within a stroke. Stops have independent
spacing, Even/seeded Random placement, phase offset and dwell. Stops interpolate
existing XY/Z segments; the canonical operation plan, preview dots, waiting time
and ordered M400/G4 export agree. Contact distance and ink reloads are preserved.
Pause effects on real ink are unmeasured. Example: `docs/examples/potato-brush-paths.muusia.json`.

Checks: 76 brush invariant groups; actual evaluator/export integration; all 274
Help examples; focused lint; catalog/build/37,924 Learn checks. Three legacy
path presets retain complete SVG/G-code bytes. Actual local Chrome Potato UI
verified both directions, random stops/offset, 52 strokes and 121 stop markers;
44,026-character native G-code matched the expected FNV-1a checksum 3056510590.
No browser errors or hardware execution. Local preview: `http://127.0.0.1:5187/`.
Release commit `8e996b5` published successfully through Pages run `47081059944`.
Public app and Learn index match the complete tested build by SHA-256. A fresh
public browser verified both path directions, 121 random/104 even stop markers,
offset 2 mm, and the complete native G-code fingerprint (44,026 characters,
FNV-1a 3056510590). No browser errors. Evidence:
`docs/brush-path-release-checks.json`. Original public Chrome project preserved.
Snapshot refreshed locally at `/private/tmp/muusia-brush-path-snapshot`.


### W — 2026-12-03 · Viivain multimaterial roadmap

Added Daniel's tool and material concepts to [VIIVAIN-ROADMAP.md](VIIVAIN-ROADMAP.md)
and linked it from both existing roadmaps. Preserves the five proposed phases,
all tool concepts, process combinations, shared parameters, hardware development,
software libraries/editor, camera feedback, time and material compatibility.
Brush / Ink Decay 2.218 is recorded as a released software MVP with physical
commissioning and calibration still open. Existing roadmap ideas are retained.
Documentation only; content coverage and local links checked, no app release.

### 2.218 — 2026-12-03 · Brush / Ink Decay

Daniel requested publication of implementation `1402fa3`. Release prepared on
`codex/brush-ink-decay`, based on public main `0da4615`; primary dirty application
sources remain untouched. Publishes the new Brush / Ink Decay node, seven Help
starters, distance profiles, pressure envelopes, ordered loading/conditioning and
explicit offset drying passes. See the implementation record and
`docs/MUUSIA-BRUSH-INK.md` for measured-vs-simulated boundaries and hardware work.
No physical job is sent. Focused regressions and ordered catalog/build/Learn gate
passed for this release (70 core groups, 274 examples, 37,924 Learn checks).
Pages run **47072219894** for release commit **f85618b** succeeded. Public app
and Learn index bytes equal the tested build. All seven public starters matched
source counts; native Full with drying SVG/G-code matched complete implementation
captures; Operations preview inspected and no browser errors. Evidence:
`docs/brush-ink-release-checks.json`. No hardware execution.



### W — 2026-12-03 · Brush / Ink Decay software MVP (local, unreleased)

- Implements Daniel's Brush / Ink Decay v0.1 handoff in
  `codex/brush-ink-decay`, based on public-main metadata commit
  `0da461538dc82987e1f3761eed9a4a1c5b7a3099`. Canonical implementation checkout:
  `/Users/daniel/plotter-patcher/wip/brush-ink-decay`. Primary dirty application
  sources were not replaced. APP_VERSION remains 2.217; no push or publication.
- New built-in `brushink`: Stroke study/Image/Paths; Raster/Random fixed strokes;
  Single/Center Out/Outside In/Full/Offset Dual; overlap and fixed length/footprint;
  six pressure envelopes with Per Stroke/Global Footprint/Independent A/B scopes.
  Deterministic simulated distance depletion, independent darkness/coverage/width,
  appearance/pressure/operations/source previews and seven Help starters.
- Physical strokes reload separately, condition in bounded outside-artwork purge
  lanes and export through a canonical ordered operation planner. Artwork and
  station coordinates remain separate; drying offset is applied once after
  origin/Flip Y. Dedicated/Batch drying preserves paired stroke dependencies.
  Z feed, complete machine bounds, LUT width, purge capacity and operation order
  are checked before motion output; edited/cropped/tiled plans are refused.
  Registry/custom-node wrappers retain invalid-plan tracking without changing
  the existing evaluator or ordinary computation results. Existing Stamp code
  and Klipper files are unchanged; shared station/loading defaults are reused.
- Calibration/Z calibration, distance LUT text/file import/export, recorded
  conditions and metadata, browser profile storage, and project image/profile
  roundtrips are implemented. Synthetic data is explicitly labelled unmeasured.
  Physical mounting, ink/Z/drying measurements, fan/duct construction and Phase 4
  hardware remain open. Advanced image matching, auto overlap, cleaning,
  multidimensional calibration and reload optimisation remain roadmap work.
- Validation: 70 core invariant groups; actual evaluator/export integration;
  all nine existing Stamp validators; machine 62 checks; Brush Z and Fade Out;
  274 Help graphs; focused lint. Actual built-app UI exported all seven SVG and
  ordered G-code pairs plus Z calibration; complete outputs match source.
  Actual PNG/LUT import, saved-project reopening and exported profile matched.
  Two affected Learn pipelines were really recaptured: physical SVG full text
  (localhost form CRLF normalized) and Stack per-pen native ZIP (both member
  bytes identical, Red hidden only in preview). Historical artifacts retained.
- User workflow/hardware boundaries: `docs/MUUSIA-BRUSH-INK.md`. Evidence:
  `docs/brush-ink-checks.json`; native files/full logs: `output/brush-ink/` in
  the implementation checkout. Ordered catalog/build/37,924 Learn checks all
  passed. No physical job sent. Snapshot destination after final commit:
  `/Users/daniel/plotter-patcher/wip/brush-ink-snapshot` (prepared locally only).



- **2.21** removed 8 nodes (Macrame, Reaction-Diffusion, String, Tape Saturation
  Harmonics, Planets, Solar System, Building, Filter); Scan→**Seismic** (seismic
  branch only); Power Pole trimmed to 3 models; Mycelial Net→**Root Web**;
  Trace→**Trace Image**; baked **Set Pen** (mod/penout).
- **2.22** fixes: Mountains cross-mesh (dead `rowStep` ReferenceError), Delaunay
  spacing (600-pt cap masked the slider → spacing escalation), **Smooth rewrite**
  (Relax mm-radius moving average + Round corners/Chaikin), Potato **No overlap**
  default (true-extent check), Moon Craters default Top view.
- **2.23** **12 editable pens** + Pens popover (localStorage), paper size presets,
  node **D** button, preview zoom everywhere, pen index in G-code comments.
- **C0** (no version bump): split 163 nodes into `src/defs/nodes/`, helpers module,
  tools/ + nodes-lab/. Engine/UI now ~3.8k lines.
- **2.24** Clouds rebaked as the **engraved** version (lobe circles, scalloped
  visible arcs, inner creases, upward-thinning hatch, dashed drop shadow); new
  **Zigzag** generator (Zigzag/Sine/Square, skew, noise envelope, row phase,
  Spine input).
- **2.25** new **Bridges** modifier (points from path centers/vertices/endpoints;
  k-nearest / within-distance / chain / Delaunay; trim ends; per-point cap).
- **2.26** new **Mycelium Fill** modifier (junction-swelling strands along a line
  network; junction detection = endpoint clusters deg≥3 + cross-path
  intersections; territory cut with junction-merge exception).
- **2.27** Knot torus-only (Lissajous removed), FM Rose ring pen cycling,
  Attractor Lorenz full params (a→ρ, b→σ, c→β, d→speed; legacy "Lorenz (x-z)"
  string still matches via startsWith) + projection plane.
- **2.28** Truchet **Tile fill %** + **Separate (never meet)** (radius clamp
  ≤0.7·tile + forced ≥1 mm edge gap = provably crossing-free), Tiles
  **Brick/Hex-pack** layouts + **Alternate flip**, Hyperbolic Maze **Solve**
  strand (edge-midpoint graph trace, center→rim, arcs style only).
- **2.29** Turtle **presets** (8 programs, Custom default), Gravity Cascade
  **wells layouts** (Triangle/Line/Ring/Center+ring/Random) + **launch modes**
  (Ring/Top rain/Spiral; Triangle+Ring preserves classic rng order), Test Card
  **Pen palette (12)** + grid auto-fit to canvas.
- **2.30** Mega Canvas: **composed full-SVG proof export** (one SVG at mega size,
  proofing reference vs preview) + **tile labels** (running number + R/C at each
  sheet's bottom-left, mark pen, persisted in project files); fixed XML comment
  placement in mega SVG exports (comments must follow the declaration — Chrome
  rejects, Quick Look silently accepts); sliceMega portrait regression validator.
- **2.31** new **Smear** modifier (pixel-stretch for lines: V/H streaks or Free
  bridge chords at zone boundary crossings, From-edge filter for seamless
  one-sided continuation).
- **2.32** four new nodes: **Point Cloud** (13 parametric shapes + xyz/ply
  import, 3D k-nearest wire mesh, bitcrush, keep-size), **ASCII Art**
  (lines/image → stroke-font characters), **Eraser** (zone erase/crop, gap,
  invert), **Squiggle** (per-line waveform rewrite, closed-path period snap);
  custom-node sandbox completed (SFONT/fontStrokes/isStyle/parseSVG);
  `fileAccept` for file params.
- **2.33** nine new nodes: **Parallel Lines** (terraced line field, Grass/
  Shoulder/Cascade tops), **Perforated Mesh** (cube-sphere/cube/pyramid quad
  mesh, funnel craters, mesh flow, Solid/Transparent), **Glyph Halftone**
  (noise/image → dot/ring/cluster/stripe/chevron grid, 2×2 big cells),
  **Pattern Fill** (nine-texture shape shading + Mix, gradient light, ± edge
  offset), **Pebble** (spiral-shell moiré stone + 3D mesh, Round–Angular
  fader), **Organic Rings** (agate strands, knot bulges, dot halo),
  **Round Canvas** (distorted circular crop), **Retro Mesh** (perspective
  hourglass/funnel/horn + laser floor), **Ripple** (water reflection,
  Full/Pool/Box areas, guide overlays); overlay guideline added to NODE-API
  (spatial params must ship overlay guides).
- **2.34** six new nodes: **Diagram** (flow diagrams: orthogonal arrow routing,
  Under-crossings, filled heads), **Empty Fill** (mod: pattern-fills the empty
  space around shapes via chamfer distance field — Coils/Contours/Scales/Hatch/
  Waves), **Volcano** (3-D crater mountain, float-horizon hidden lines, five
  render styles incl. altitude-sized Dots, Yaw/Tilt fly-over), **Nested Circles**
  (woven over/under ring discs, Weave/Weave fill/Stack + Opaque/Transparent
  background), **Road Map** (Voronoi districts, recursive block-subdivision
  streets, 3-weight road hierarchy, motorways + ramps, river/lakes, fields,
  landmarks), **Map Import** (OSM GeoJSON → weighted plottable city; guide in
  docs/MUUSIA-MAP.md). Engine conventions documented in NODE-API: onFile results
  land at node.data.svg; fileLabel/fileAccept are definition-level fields.
  Shared-geometry hardening: collinear-corner rounding no longer bulges a
  half-circle (cornerize/cornerRound in Diagram + Road Map).
- **2.35** two nodes + AN ARCHITECTURE CHANGE. Nodes: **Spore Print** (mushroom
  gill anatomy: binary lamellula hierarchy, fade, dust, rim band, multi-cap
  sheets), **Brush Z** (mod/penout: brush pressure as the optional THIRD point
  component = mm plunge below pen-down; 8 waves along arc length, end taper,
  ghost width preview; must be last in chain). Architecture: **G-code export
  now reads the z component** (tools/patch-brushz-gcode.mjs, 5 anchored edits
  to toGcode) — draw moves become G1 X Y Z F so Klipper interpolates pressure
  continuously; activates purely by z presence, servo mode skips Z, 6 mm safety
  clamp, plain paths byte-identical. Physical brush test pending hardware.
- **2.36** five nodes: **Double Pendulum** (RK4 chaos traces, perturbation
  bundles, damping settles to rest — validated against physics invariants),
  **Gyroid** (TPMS slice contours + Retro Mesh camera; Surface Solid =
  ray-marched exact hidden lines against the implicit field, Solid output is a
  strict subset of Transparent with shared framing), **Cracked Paint**
  (hierarchical craquelure via BSP flakes, generation-width cracks, chips,
  edge curl), **Wave Hatch** (non-crossing noise seams + vertical stroke
  bands, negative-space waves), **Burr Cluster** (chained noise lobes, layered
  hatch, visible-edge bristle spikes, ink blots). Validator lessons this
  cycle: test against baked versions (caught a stale-lab-file bake once),
  independent oracles over screen-space proxies, and calibrate thresholds by
  measuring the node before asserting (gyroid iso sweep).
- **2.37** new **Single Marker** generator (one movable point marker at exact
  X/Y mm — Dot spiral / Circle / crosses / registration styles; every style
  collapses to exactly one Bridges "Path centers" point at its center) +
  **Bridges** grew two Connect rules: **Source order** (connects points in
  Merge input order — the connect-the-dots workflow with Single Marker; Trim
  ends gives separated segments, new **Close loop** check returns to the
  first point, Max bridge splits and suppresses the loop) and **Hull
  (outline)** (monotone-chain convex outline only, no interior lines;
  interior points excluded, collinear degenerates to one segment). Old
  Bridges params/rules untouched — old patches load unchanged.
- **2.38** three nodes + an engine extension. Nodes: **Wind Tunnel** (duo:
  streamlines steered around wired obstacles — tangential steering + a hard
  per-step clearance projection so lines never enter the shape; wake
  turbulence behind each obstacle), **Pins** (gen: order↔chaos needle field,
  ball heads with rings/spiral fills, multi-pen head assortment, shaft stops
  at the ball edge), **Container** (duo: clip content to a wired region or a
  parametric rect/circle/triangle with rotation, ±Gap, bisection-accurate
  cuts — unifies Mask/Crop/Eraser; **Mask is now a deprecation candidate**).
  **Ribbon** gained Shape Line/Ring — Ring is a seamless periodic-noise loop
  of closed filaments; Line mode validated byte-identical to 2.37 against a
  transcription of the old compute, and a missing shape param falls into the
  Line branch so old patches load unchanged. Engine: **overlay(params, ctx,
  ins)** — primaryGuides resolves the selected node's data inputs and passes
  them as an optional third overlay argument (backward compatible; applied
  via tools/patch-overlay-ins.mjs, documented in NODE-API), so zone nodes can
  show WIRED regions as dashed guides. Validator lessons: name harnesses
  validate-<key>; a process.exit() before appended checks silently skips
  them — prefer process.exitCode. Same push window: **Moonraker DRO**
  shipped (src/dro.jsx + machine-profile `moonrakerUrl`, applied via
  tools/era/patch-dro.mjs) — read-only live-position websocket chip in the
  top bar; see UI systems. The klipper/ folder gained printer.cfg and the
  CORS snippet in the same session (MECH handoff §1).
- **2.39** editor QoL, no node/export changes: **empty-space add** (palette
  click / quick-add scans the visible viewport in a coarse grid against
  MEASURED card boxes — cardEls offsetHeight, +14 air — and falls back to the
  old stagger when the view is full) and a toolbar **Tidy** button (hotkey **T**; left→right
  dependency columns by longest-path depth with cycle guard, barycenter row
  order within a column, measured heights + 26 gap; with 2+ nodes selected it
  arranges only the selection). Applied via tools/patch-tidy.mjs.
- **2.40** **Mask deprecated** (soft): `hidden: true` removes it from the
  palette and quick-add, but the def stays in DEFS so every old patch loads
  and runs unchanged — the v2.21 hard-removal precedent was rejected here
  because Mask is old and common in saved patches. Desc + NODES.md point to
  **Container**, which supersedes it (wired regions + parametric shapes,
  rotation, ±Gap, bisection-accurate cuts). Node counts unchanged: Mask
  remains a built-in, just unlisted. Applied via
  tools/patch-mask-deprecation.mjs.
- **2.41** glyph-loop fix: SFONT authors loop glyphs (O 0 D Q 8 B Ö, dot
  punctuation) with the first point repeated at the end, but **ASCII Art**
  and **Text** emitted every stroke closed: false — a geometric loop the
  region nodes could not see, so Pattern Fill on letters did nothing. Both
  now detect first==last strokes (>3 pts, 1e-6), drop the duplicate point
  and emit closed: true; plotted ink identical, Travel Sort may pick a
  different loop entry vertex. Known follow-up if ever needed: Text on Path
  and Concrete Poetry still emit open glyph strokes (clipped/rotated glyphs
  — left untouched deliberately). B/P/R refonted in SFONT (their bowls closed
  against the stem, not their own start, so loop detection could not see
  them): bowls are now authored closed loops + separate stems — P/R ink
  identical, B redraws the shared mid bar once. 6/9/4/A counters left as-is
  (single spiral strokes, no clean split). Applied via
  tools/patch-glyph-loops.mjs + tools/patch-glyph-brp.mjs.
- **2.42** three nodes + an export extension. **Slide Rule** (gen/scientific:
  nine real scales as checkboxes, adaptive tick subdivision against a
  physical min-gap, Mannheim frame + slide separators or Circular
  decade-per-360° rings, value-drivable cursor; validated to machine
  precision against the scale mathematics — CI proven the exact mirror of
  C). **Nanotubes** (gen/scientific: C60 from exact truncated-icosahedron
  coordinates — 60V/90E 3-regular — armchair/zigzag tubes from a rolled
  honeycomb with wraparound bond metric + whisker pruning, graphene,
  seamless nanotorus with E = 1.5V exactly, C60 onion; Front-half culling
  proven a strict subset of Transparent). **Fade Out** (mod/penout:
  slow-lift comet tails as NEGATIVE point z — export patch
  tools/patch-fadeout-gcode.mjs widens the z clamp to ±6 mm capped at
  pen-up, plunge behaviour byte-identical, NODE-API z spec updated).
  **Molecule** (24 hydrocarbons + caffeine / glucose / fructose / sucrose /
  betulin / gasoline blend, Kekulé by perfect matching, 20/20 checks) was
  built and validated but CUT by decision before bake — second cut after
  the Opus-era version. Validator lessons: negative zero breaks toFixed
  dedupe keys ((-1e-17).toFixed(4) !== "0.0000" — caused degree-4 atoms in
  the armchair lattice), and patch guard strings must not straddle line
  breaks (bit twice this session).
- **2.43** six nodes, all grown from reference images in one lab session.
  **Stipple** (gen: darkness-adaptive dart-throwing stipple — dot size from
  image darkness, radius-aware packing, Kusama honeycomb in the blacks),
  **Shade** (mod/fillstyle: movable-light tonal shading — chamfer feature
  transform for edge distance + facing, corner kernels with concave bias,
  level-gated cross-hatch; scanline mask + per-ring normal voting took A3
  worst case 1412→392 ms), **Blob Rings** (gen/organic: stadium-erosion
  nested rings, coherent per-blob wobble field so rings stay quasi-parallel),
  **Line Zones** (gen/geometric: BSP zones of strict V/H gratings, solid and
  dither-checker zones, 45° corner cuts proven as exact staircases),
  **Type Grating** (gen/textimg: text concealed in a grating via a glyph
  mask shaped Plain/Modular/Fragments/Outline/Stencil, encoded Break/Phase
  shift/Density/Dashes/Weight; RENAMED from atypegrating while still in the
  lab — key renames are free pre-bake, frozen after), **Scribble Type**
  (gen/textimg: skeleton-tracing pen with five displacement modes
  None/Coil/Sine/Seismic/Glitch-orbit and six alphabets incl. a truthful
  Elder Futhark transliteration and a seed-generated Asemic script).
  Validator lessons: stencil cuts must clear the thickened MASK, not the
  skeleton (a +0.1% ink delta exposed cuts being swallowed by the radius);
  scribble displacement must scale to TEXT size, not glyph size, or every
  alphabet converges to the same tangle (a skeleton-coverage invariant now
  guards the regression); position-invariance (same char at two tx values
  must be a pure translation) tests glyph consistency without duplicating
  glyph tables in the harness; sample hand-tremor noise in the arc-length
  domain, not canvas position, or that invariance breaks.
- **2.44** restore, no new features: the **Moonraker DRO** integration had
  silently vanished from App.jsx somewhere in the 2.38→2.43 window (an
  App.jsx overwrite from a pre-DRO base; src/dro.jsx and the era patch
  survived untouched). Re-applied via tools/era/patch-dro.mjs — all four
  anchors still matched on the 2.43 file. Post-push guard added to the
  routine: `grep -c "DroPanel" src/App.jsx` must print 2.
- **2.45** two nodes. **Mini Squares** (gen/geometric: occupancy-grid square
  mosaic, big-first placement, fBm x spread-falloff density, concentric/corner
  nesting with per-cell rng streams; validator proves every square pair
  interior-disjoint or strictly nested across seeds/styles/gaps). **Color Mesh**
  (gen/geometric: BSP convex facets + per-facet cross-hatch with light-aligned
  spacing gradient, noise-zoned pens; **Mode 3D**: hash-lifted vertices —
  bitwise-identical shared cut points keep the surface continuous —
  fan-triangle fold interpolation, adaptive resample + tilt + margin refit,
  Lambert spacing modulation normalized so relief 0 reproduces Flat
  line-for-line; output z stripped, since a third point component means pen
  plunge). Validator lessons: harness helper stubs MUST be verbatim copies of
  src/defs/helpers.js — the NODE-API §9 snippet had drifted (different
  hash2/noise2 family), making a lab-mode pass and a baked-mode fail on the
  same node (fixed in NODE-API v1.3 this release); a stub `resample` silently
  skipped the whole 3D lift (straight lines, zero deviation); and single-facet
  oracles must size the facet so the effect exceeds the detection threshold
  (an A4 facet under ±15 mm relief tilts <1° — the Lambert check needed a
  60x60 canvas to have power).
  - **2.46** Portrait phase 2A - face analysis infra, no node compute changes.
  src/analyze.js (DRO mould, no react import so validators import it
  directly): intake for faceAnalysis nodes (EXIF orientation, 1280 px,
  frozen JPEG at node.data.src - legacy 160 px path untouched for all
  other image nodes), lazy CDN engines with Cache API + SHA-256 recorded
  in analysis.engine, MediaPipe landmarker chains, SegFormer face parsing
  (jonathandinu/face-parsing, pinned commit; CELEB table matches the
  model's ACTUAL id2label - hair=13, glasses=3, NOT classic BiSeNet
  order), marching-squares vectorization + DP + smoothing, hairFlow
  structure tensor, schema v1 + shared structural validator. Analyze
  button seam applied via tools/era/patch-analyze.mjs (3 anchors);
  POST-PUSH GUARD: grep -c "AnalyzeButton" src/App.jsx must print 3
  (alongside DroPanel 2). Real-photo fixture frozen to fixtures/
  (portrait-photo.jpg + portrait-analysis-v1.json) - phase B geometry
  tests run against it with no ML and no network. Validator lesson: the
  guessed parsing-model URL and label order were both wrong until
  verified against the live repo - pin AND verify, never assume.
  
  - **2.47** Portrait phase 2B + Split Pens. Portrait baked (lab graduated):
  feature lines from the frozen analysis - importance table (IMP const, tune
  by eye), Line economy pruning, jaw/upper-oval split, glasses checkbox
  (open question 5: manual), hair streamlines along the frozen hairFlow field
  with px-space occupancy spacing (OC const). LOCKED: all feature geometry is
  generated in ANALYSIS PIXEL SPACE and mapped to mm only on emit, so margin
  and paper changes are a pure affine remap (validated to 3e-14 mm); the
  first mm-space implementation failed this and was redesigned. Feature lines
  take the node's Pen slot, tonal rounds shift by one (open question 4).
  Feature ink pre-deposited into I so shading avoids the lines; invalid or
  missing analysis degrades bit-identically to pure Tonal. Engine: overlay()
  gains an additive 4th argument (the node) via tools/era/patch-overlay-node.mjs
  so nodes carrying frozen data can draw it as guides; POST-PUSH GUARD:
  grep -c "oins, primaryNode" src/App.jsx -> 1 (alongside DroPanel 2,
  AnalyzeButton 3). Split Pens baked: 12-way pen router + Preview tap on
  pin 1 (selector never touches routing outputs). Validators run against the
  real-photo fixture in fixtures/.

- **2.48** two nodes, the needle-toolhead workflow. **Needle Punch**
  (mod/penout: lines → piercings as degenerate 2-pt paths carrying z = plunge
  below pen-down — ZERO engine changes: the Brush Z / Fade Out z architecture
  plus the existing penDown/penUp/zHop profile fields already produce the stab
  cycle, proven by running punches through toGcode; Interval/Intersections/
  Both/Centers modes, arc-length spacing modulation Wave/Noise/Ramp/Jitter with
  a 0.1 mm progress floor, Min gap dedupe so the needle never re-stabs a hole;
  punches render as dots via the preview's round linecap). **Braille**
  (gen/textimg: Grade 1 dot circles on the 2.5 mm grid, Nordic å/ä/ö,
  punctuation verified against the Finnish table on fi.wikipedia — piste 3 and
  huutomerkki 256 differ from UEB; number/capital signs, cell-level stamp
  Mirror, SFONT letter overlay with Show letters toggle; one _layout method
  shared by compute and overlay so guides cannot drift — called via this,
  which works because the engine invokes compute/overlay as methods on the
  def). Lessons: bake.mjs rejects IIFE-wrapped lab files ("Unexpected token
  ')'") — lab nodes must be plain ({...}) literals, share logic via a
  this._helper instead; mirror must reflect around the CELL GRID, not the
  occupied-ink bbox; intersection punches need the adjacency skip incl. closed
  wraparound or path joints punch falsely; a stale Downloads copy ("name
  (1).ext", the known browser no-overwrite pitfall) shipped an old node once
  — grep a sentinel string after moving files; and HANDOFF's own repo-layout
  counts were stale (213 files pre-bake, not 208) — doc counts come from
  `ls src/defs/nodes | wc -l` + per-cat greps, never from HANDOFF.

- **2.49** big batch: one engine seam, one node fix, EIGHT new nodes.
  Engine: **fileBinary** definition flag (tools/era/patch-file-binary.mjs) —
  file params read as dataURL and routed to the existing onFile branch, so
  onFile can base64-decode binary formats; fileAccept now wins over the
  image/* default; sentinel grep -c "fileBinary" src/App.jsx -> 1. Fix:
  **Origami Glitch Fold** gained a movable pivot (Pivot X/Y + Pivot-at-center,
  legacy Axis Position preserved, old patches byte-identical via useCenter
  default) and the previously missing overlay (fold line clipped to the sheet
  + pivot + mirrored-side arrow). New nodes: **Sound Line** (gen/textimg:
  self-contained WAV parser in onFile — RIFF chunk walk, PCM 8/16/24/32 +
  float32/64 + WAVE_FORMAT_EXTENSIBLE, mono mix, peak-normalize, freeze
  ≤16384-sample signal + 2048-bin min/max envelope into node.data; Wave/
  Envelope over margin Rows or wired Anchor paths, Fit / Speed mm/s + Loop,
  Start/Segment, Smooth), **Flash Distort** (mod/deform: canvas-spanning
  rotatable strips with patterned widths + shifts, EXACT boundary
  interpolation — no resample gaps — and Sutherland-Hodgman Close cut faces
  for the filled poster look), **Orbit Scribble** (gen/organic: continuous
  drifting-loop strands in a soft-radially-bounded noise cloud + bead spirals
  with core falloff on their own pen), **Smoke Mesh** (gen/organic: folded
  ribbon-sheet veils as parallel filaments, twist/fold/ripple, auto detail
  shrink under the point budget), **Contour Field** (gen/scientific: coarse-
  grid marching squares with saddle disambiguation, chained level lines,
  SFONT edge numbers with greedy collision avoidance; validator holds a
  vertex-on-grid-edge == exact-level oracle), **Radial Burst** (gen/organic:
  gap-driven ray insertion — hairs born whenever neighbour gap × radius
  exceeds spacing, silhouette-aware so density stays uniform to the LOCAL
  edge; 6 waveforms incl. Seismic and Straight; validator: rim-gap bound +
  no-bald-wedge sector oracle after the level-doubling version tore wedges),
  **Truchet Multiscale** (gen/geometric: sibling of built-in Truchet — cross-
  tile CHAINED strands into closed loops / border strokes, Carlson multiscale
  subdivision, pens by depth; renamed from "truchet" after the built-in key
  collision), **Fingerprint** (gen/organic: soft-min distance-field ridges at
  constant spacing, LSE merge, domain-warp wobble, dashed breaks with ink
  dots; oracles: single-seed exact-gap circles with curvature-aware tolerance
  and ridge-length × gap ≈ area coverage). Lessons: a lab key colliding with
  a built-in is caught at import — check DEFS before naming; scanline crossing
  spacing ≠ perpendicular ridge spacing (gap/|sin θ|), measure coverage as
  length × gap / area; chain walks must START from the border endpoint;
  soft-min k beyond ~2× gap visibly stretches saddle spacing.

- **2.50** app-level batch, no node changes. **Mega Canvas Roll kind**
  (wallpaper mode): sliceRoll beside sliceMega — C strips of fixed roll width
  (seam + Overlap/Gap in X only), seamless pieces along the roll (validated:
  Σ clipped = exact total length, exact butt joints), per-tile W/H with a
  short last piece, edge registration ticks at every internal boundary,
  S#/P# labels, strip-XX-piece-YY filenames, jig split, mega.kind + roll
  fields in patch save/load (old patches → Sheets). **DRO chip rewrite**
  (src/dro.jsx full replacement): constant-width chip — label always "DRO",
  state in dot color + tooltip, always-rendered fixed-width X/Y/Z slots with
  tabular figures — the top bar no longer reflows on the reconnect cycle;
  https origin + ws:// URL = static "LAN only" state with zero connection
  attempts (mixed content can never succeed). **DXF R12 export**: toDXF next
  to toSVG (POLYLINE entities preserving path continuity, PEN_n layers with
  nearest-ACI colors from the live pen palette, LTYPE/LAYER tables, y-up
  flip, -0 guard, plunge z dropped), EXPORT DXF button, dxf kind through
  preview/download/mega tiles. Applied via tools/era/patch-mega-roll.mjs,
  patch-roll-labels-text.mjs, patch-dxf-export.mjs + patch-dxf-hoist.mjs
  (see pitfall below — the pair is the correct as-applied history).
  Validators: validate-mega-roll.mjs (14 oracles incl. seam/continuity
  conservation), validate-dxf.mjs (20 oracles incl. module-scope + toSVG
  smoke). Lessons: era-patch INSERTION DIRECTION must be reviewed
  (`NEW + anchor` vs `anchor + NEW` — the dxf patch nested toDXF inside
  toSVG's return array, where the following template literal parsed as a
  tagged-template call: syntactically valid, build green, toSVG dead at
  runtime and toDXF gone from module scope); and a validator that extracts a
  function from App.jsx proves nothing about that function's scope — every
  extract-style validator now smoke-runs the neighbour function it was
  inserted next to.
- **2.51** three nodes, one merge, one marker feature, two engine seams.
  Engine: **bgImage seam** (tools/era/patch-bg-image.mjs) — def flag
  `bgImage` routes file intake to the Portrait image pipeline (EXIF, 1280
  px, JPEG dataURL at node.data.src + node.data.img), `ctx.machine`
  additively exposes the active profile subset {originX/Y, flipY,
  laserOffX/Y, workW/H}, and the preview draws the first bgImage node's
  `bgRender()` under the paths in both PathsSVG call sites. **A1 canvas
  presets** (patch-a1-preset.mjs). Nodes: **Image Underlay** (bgImage
  tracing reference; 2-4 laser/DRO corner anchors -> least-squares 2D
  similarity fit, per-anchor mm residuals as arrow guides, Frame output
  for masking; renamed from photo_underlay in the lab BEFORE bake — keys
  freeze on bake), **Clock Face** (hands-free dial: parametric hour count,
  keystone baton quads, quarter emphasis on exact quarter fractions
  `(i*4)%hours===0`, minute dots/lines on their own pen, spiral center,
  rim %), **Sweep 3D** (profile swept along Helix / Cone spiral / Flat
  spiral / Circle / Figure 8 / Line; wired-profile input bbox-fitted; End
  scale + deterministic sine modulation + Twist; ortho Tilt/Yaw; 90k point
  budget coarsens the profile, never drops instances). **Single Marker**
  gained *Coordinates: DRO (laser)* (patch-marker-dro.mjs) — the machine
  inversion INLINED in compute+overlay per the this-binding pitfall, with
  an agreement oracle; X/Y slider max 800. **Image + Trace Image merged**
  (patch-image-merge.mjs): Image gained *Contours (trace)* as a VERBATIM
  transcription (byte-identity proven across an 8-combo sweep in
  validate-image-merge.mjs); traceimg is now a `hidden: true` legacy alias
  (the Route precedent) — old patches byte-identical. Validators:
  image_underlay 33, singlemarker 17, image-merge 23, clockface 27,
  sweep3d 23 oracles. Lessons: an exactness oracle must measure along the
  feature's own axis, not corner radii (clockface C4 — corner distance is
  hypot(r, halfWidth)); equivalence harnesses must unify param DEFAULTS
  across both defs before comparing (image-merge B1 — image cell 2.4 vs
  traceimg 1.6 broke deep-equal until traceimg defaults won).

- **2.52** five nodes, one release batch. **Loom** (gen/structural: draped
  warp/weft mesh; Shape noise rumple + Drift directional ramp added as SHARED
  fields so warp and weft stay woven; drift-ramp monotonicity + noise-amplitude
  oracles), **Torn** (mod/cutsplit: tear band, per-crossing Bridge/Fling/Snap,
  Gape, ragged edge; vertex-based BY DESIGN — the sparse-input hard-quantized
  tear was evaluated, an adaptive-densify fix built and validated, and then
  REJECTED as the better look; Detail>0 gives the smooth cut), **Op Tunnel**
  (gen/geometric: sector-striped polygon tunnel, per-sector geometric ratio
  from an off-center vanishing point, half-period glitch patches, alternate-
  band fill; parallel-to-edge oracle over every segment + constant-ratio
  oracle at 1e-15; overlay/compute geometry INLINED per the this-binding
  pitfall), **Woven Ribbon** (gen/structural: lattice-walk spine -> exact
  corner arcs -> offset track pairs, under pass clipped by over-pass width at
  every self-crossing; walk is rollout-scored — pure random stalled in dead
  ends, greedy backtracking DFS collapsed to a perimeter spiral, 40 seeded
  rollouts scored length + 6x crossings won), **Flow Traces** (gen/structural:
  strictly self-avoiding orthogonal flow-field router — flow angle, center
  swirl, square-wave Wave detours, turn bias; trimmed Dots/Rings/Pads
  terminals; sibling of PCB Tracks). Validators: loom 35, torn 36, op_tunnel
  34, woven_ribbon 41, flow_traces 44 oracles; woven_ribbon and flow_traces
  share THE weave oracle — a spatial-hash proof of ZERO segment intersections
  in the entire output across seeds, weave modes and extreme params. Lesson:
  a greedy DFS finds *a* maximum-length walk, not an interesting one; scored
  rollouts beat both pure randomness and backtracking for generative walks.
- **2.53** cross-stack feature: **Canvas check** — laser-framed job bounds
  before plotting. Klipper side: `klipper/canvas-check.cfg` (`CANVAS_CHECK`
  macro: pen up, laser traces the bounds rectangle, refuses unhomed or
  beyond machine travel — doubles as an oversized-job guard; inside a job it
  PAUSEs with a Continue/Abort touch prompt; runs laser-dark with an M117
  note until `[output_pin laser]` exists, so it smoke-tests without the
  laser). Muusia side: `toGcode()` emits `CANVAS_CHECK X_MIN=.. Y_MAX=..
  LASER_OFF_X=..` right after startG from real path bounds (through fx/fy so
  origin + flipY are baked in; `__stop` marker paths excluded), gated by
  profile `canvasCheckOn` (opt-in — the macro pauses the job); CANVAS CHECK
  toggle sits after the laser-jig section. Extract-and-run validated:
  origin, flipY, opt-out, stop-only cases. Shipped as commit cb72882
  mislabeled "v2.45" + bump 29a03fa — the repo was already at 2.52 (see the
  sed pitfall below).

- **2.54** Portrait phase 3 + Tresset + beard + multi-face (commit 7be678a
  shipped these under a stale 2.53 stamp with a v2.48 message — the sed
  pitfall struck AGAIN from a different session's stale context; this bump
  corrects the stamp). **One line** (Picasso): economy-pruned chains of
  every found face ordered by an endpoint tour (greedy NN + seeded pair
  swaps), closed loops entered at the nearest point and traversed fully,
  transitions as quadratic arcs bulging AWAY from the face centroid so they
  ride the cheeks/forehead; requires analysis, degrades to EMPTY like image
  nodes without an image. **Sketch nerve** (Tresset): contours re-stated
  1–3× with coordinate-noise jitter, shading strokes wobble (white-cutoff-
  guarded), open contours get flyaway overshoot ends; nerve 0 is
  bit-identical to the clean drawing and the prefix invariant provably
  survives (noise2 only — no rng consumption). **Beard**: no parsing class
  exists (CelebAMask limitation) — `detectBeard()` in `src/analyze.js` finds
  facial hair as TEXTURE vs the same face's smooth-cheek median inside a
  landmark-derived zone (below the mouth, past the chin); ADDITIVE fields
  `regions.beard` + `beardFlow`; jaw/oval chains are clipped OUTSIDE the
  beard mask (draw the mass, not the bone — lips can never enter the mask
  since lip classes are not skinLike), beard streamlines share the
  generalized `drawFlow` with hair, tighter lanes (OC 6 vs 8). **Multi-
  face**: `analysis.faces[]` largest-first (`face` stays primary for
  back-compat, proven bit-identical), regions carry all components as
  `parts[]` so a second person's hair survives, the node draws every face,
  and One line links them all into a single unbroken line. Validators
  49 (analyze) + 87 (portrait) against the real-photo fixture; the jaw-clip
  test isolates clipping via a beard-without-flow fixture variant.
  
  - **2.55** Portrait: the nerve arc - one long calibration session. Sketch
  nerve is now a STRUCTURAL switch, not a tremor: a chamfer distance field
  from the feature ink GATES tonal seeds (falloff 10-7.5*NERVE mm,
  tightening x0.78 per round with floor 0.5 - rounds became a piling knob);
  seeds split into two populations - ~88% PILES: 5-21 mm absolute scribbles
  whose course runs ALONG the contour (outward-gradient normal) and whose
  seed weight has a floor SCALED BY LOCAL TONE (the contrast mechanism:
  dark areas stack into knots, light areas keep single clean lines) - and
  ~12% ESCAPEES: frozen outward launch course + bounded two-wavelength
  meander (worms that travel; heading random-walks knot, position noise
  makes rulers - both were tried and measured out), ink-only blocking with
  length-scaled bridging so strokes cross existing lines like Tresset's pen.
  Restates up to 5x with per-pass drift, PARTIAL fragments from pass 3,
  flyaways grow per pass; hair/beard strands get per-strand heading
  deviation off the flow field. Six structural oracles guard the look
  (packing distance, coverage shrink, 16-bin splay, rooted-pile median +
  escapee tail count, straightness window 0.2-0.85, two-tone contrast
  ratio). MUUSIA-PORTRAIT-MANUAL.md added (parameter meanings + presets).
  TWO PITFALLS FOUND: see below.

- **2.56** Four nodes in one session. **Gull Tracks** (gen/creatures):
  webbed gull footprint trails, alternating feet + toe-in, every print unique
  via per-print rng streams; validator proves uniqueness (480/480 distinct
  shapes) and the vary=0 identical-stamp invariant. **Ink Burst**
  (gen/organic): decalcomania squash print - coherent-field striations with a
  core void, Breakup lens gaps, tendrils whose stem CONTINUES into the droplet
  spiral (one pen-down); R-clamp covers edge bulge (1.3x) and spiral extent
  (1.8 x blob) - both found by the bounds oracle. **Ripple Chain** (dec):
  concentric ring clusters beading along any input path, optional Amplitude
  input samples a wired curve's deviation (Sound Line -> ring sizes; NO audio
  parsing duplicated in the node). Post-import fix: point budget was
  first-come-first-served and big radii blanked later paths - now shared by
  arc length with a dry-run + even step-stretch so oversubscribed paths thin
  uniformly; adaptive ring sampling (arc step grows with radius) halves big-
  cluster cost. Guarded by two regression oracles (all loops decorated at max
  radius; serpentine tail still beads). **Moire Disc** (gen/geometric): one
  disc, nine fill contents (Rings/Spiral/Spokes/Hatch/Mesh/Hex/Grid/Random/
  Phyllotaxis), Pitch + Angle + X/Y as the moire levers, Disorder morphs
  order->chaos, hard invariant: content never leaks outside the disc at any
  disorder (keeps overlaps clean). Endgame proven: Rings+Rings offset =
  hyperbolic arcs, Hatch+Hatch at 4 deg = shadow bands.

- **2.57** Node catalog + deep search (discovery phase 1 of 3). NEW GENERATED
  MODULE src/defs/catalog.js: tools/make-catalog.mjs parses the per-node
  paragraphs out of docs/MUUSIA-NODES.md (+ optional curated tags from
  docs/MUUSIA-TAGS.json, phase 2 seam) into { key: { t, tags } } — NODES.md
  is the single source of the search text, so the doc batch now also feeds
  the in-app search. tools/validate-catalog.mjs is a build gate: FAILS when
  the committed catalog differs from a fresh regeneration (stale), on orphan
  keys or malformed tags; WARNS on paragraph-less nodes. Quick-add (G/M/D/C/
  X/N) became a DEEP search via tools/era/patch-catalog-search-v257.mjs:
  scored word-start matching (name/nick 3, tags 2, desc + catalog paragraph
  1, AND per word — "rib" hits Ribbon, "round" does not hit "background"),
  deep-only hits show a match snippet under the node name, Cmd/Ctrl+K opens
  the all-nodes search. Era validator extracts the search block VERBATIM
  from App.jsx and runs 12 oracles against the real DEFS + catalog. The
  catalog generator immediately exposed doc debt: braille, mm_paper,
  needlepunch, numerals and river had NO NODES.md paragraph — written in
  this batch. Phases ahead: tag vocabulary + palette chips (2), visual
  thumbnail catalog (3).

- **2.58** Tag vocabulary + chips (discovery phase 2 of 3). NEW DOC
  docs/MUUSIA-TAGS.json: a curated ~55-tag vocabulary over all 237 nodes
  (avg 3.7 tags/node, every node tagged) — built as a rule-based pass over
  name + desc + NODES.md paragraph with the palette's cat/group taxonomy as
  base tags, capped at 6 per node preferring rarer (more specific) tags,
  then hand-corrected. make-catalog.mjs merges it into catalog.js (the
  phase-2 seam shipped in 2.57), so tags score at weight 2 in the deep
  search with zero engine changes. patch-tag-chips-v258.mjs adds a
  module-scope CATALOG_TAGS aggregate and a browsable chips row in the
  quick-add modal (empty query only): the full tag cloud with node counts
  (v258b widened it from top-18 — the rare tags are the inspiring ones), click
  = search that tag. Era validator extracts CATALOG_TAGS + the search
  block verbatim from App.jsx and proves vocabulary size, count sums,
  full node coverage and that every top-18 chip query returns its tagged
  nodes. TAGGING RULE: every new node gets a MUUSIA-TAGS.json entry in
  the doc batch — validate-tag-chips fails on untagged nodes. Next: the
  visual thumbnail catalog (phase 3).visual thumbnail catalog (phase 3).

- **2.59** Visual node catalog (discovery phase 3 of 3). NEW MODULE
  src/catalog-browser.jsx (dro.jsx pattern: self-contained, everything
  injected as props, wired by an anchored era patch): a full-screen overlay
  — B key or the toolbar Catalog button — rendering every non-hidden node
  as a LIVE thumbnail: compute with default params on a fixed 150x100 mm
  thumb ctx, exact engine call signature (ins, params, ctx, node); paths
  inputs get standard fixtures, and the SECOND paths input gets a
  DIFFERENT fixture than the first so duo/region nodes (Container, Wind
  Tunnel, Occlude...) show a real interaction instead of self-erasure.
  Dynamic ins (a function of params, e.g. Merge) are resolved before
  wiring. 6000-pt budget per thumb, lazy 3-per-tick chunked computation
  (the overlay opens instantly), per-session cache keyed by node — default
  seeds make every thumbnail deterministic. Value outputs render the
  number, style outputs a dash sample, file-input nodes a "needs a file"
  badge; coverage 215/233 live + 9 value + 1 style + 7 file, 0 errors
  (only negspace has no preview — it needs genuinely overlapping inputs).
  Deep search (same scoring as quick-add), category chips, full tag-cloud
  filter, Surprise me (adds a random node from the current filter), click
  a card = addNode with an Added-flash, browser stays open. Era validator
  extracts fixture+computeThumb VERBATIM from the module and runs it over
  every def: no escaped exceptions, budget held, finite coords, >=85%
  live-thumbnail rate, byte-identical re-runs. Discovery series complete:
  deep search (2.57) + tags (2.58) + visual catalog (2.59).deep search (2.57) + tags (2.58) + visual catalog (2.59).

- **2.60** Keyboard shortcuts popover: toolbar **Keys** button (next to
  Pens, same fixed-overlay popover pattern) and the **?** key toggle a
  grouped two-column list of every shortcut (Add nodes / Edit / View),
  with a footnote that shortcuts pause while typing and a wheel/drag/
  dblclick zoom reminder. Data lives inline in the popover — when a new
  shortcut is added to the onKey handler, add its row here in the same
  patch. Also: `wip/` gitignored as the local staging area for
  unapplied patch drafts (never pushed; applied one-shots still graduate
  to tools/era/ committed).

- **2.61** Two prepress nodes + an engine seam. NEW GEN **CMYK
  Registration** (scientific): thirteen authentic print registration/control
  marks (crosshair, bullseye, GATF star, Japanese tombo center/corner, crop,
  color bar at real screen angles C15/M75/Y0/K45, ladder gauge, eye marks,
  quartered target, micro cross, collation steps, scale cross), registration-
  color marks drawn once per plate with seeded misregistration + wobble;
  layouts Grid (default) / Single / Press sheet / Ring / Border / Scatter -
  mark checkboxes drive the multi layouts, the Single mark dropdown drives
  Single (no button param type exists; a Standard/Custom select is the reset
  idiom). NEW GEN **Image Rasterise** (textimg): true CMYK halftone separation
  of a loaded photo - per-plate screen angles (Angles select: Standard
  15/75/0/45 = one-click reset, Custom frees the sliders), dot styles
  Dots/Rings/Spiral/Dashes, GCR black slider, press-defect controls
  (misregistration, plate skew, dot gain, doubling/slur ghosts, ink noise);
  plates draw K-first so a budget truncation eats yellow, grayscale-only
  images (older intake) fall back to a K-only separation. ENGINE
  tools/era/patch-image-rgb.mjs (applied): the fileImage intake decode loop
  now also stores img.rgb flattened alpha-over-white - backwards compatible,
  every fileImage node keeps reading img.g.

- **2.62** Stack View (3D layer stack preview, phase 1 of the layered
  plexi/glass workflow). NEW MODULE src/stack-view.jsx (dro/catalog
  pattern: self-contained, everything injected as props, wired by
  tools/era/patch-stack-view.mjs): a full-screen overlay — S key or the
  toolbar Stack button — that splits the drawing into sheets and stacks
  them in 3D as translucent panes. Sheet sources: *Frames* (per-frame
  graph re-evaluation via the exportAllFrames mechanism, lazy one frame
  per tick, capped at 12 sheets) and *Pens* (one evaluation split by pen
  index, full pen colors per sheet). Each sheet draws once onto its own
  transparent canvas (120k-point budget with a "trunc" badge); the stack
  is posed with CSS 3D (perspective + drag rotateX/rotateY + per-sheet
  translateZ centered on the stack middle), so rotating costs a CSS
  transform, never a re-evaluation. Controls: spacing (mm = sheet
  thickness + air gap), perspective amount, reverse order, per-sheet
  visibility, plexi outline/tint, dark/paper/custom background,
  auto-orbit. PHYSICAL EXPORT in the overlay
  (tools/era/patch-stack-export.mjs injects exportText/buildZip/
  projName/fontStrokes): per-sheet SVG/DXF/G-code files written as ONE
  ZIP via buildZip — sidesteps the browser multi-download permission
  entirely. Transforms shared by preview and export (WYSIWYG, decorate):
  sheet margin (physical sheet = canvas + margin per edge, art translated
  inward, marks in the margin zone), drill marks M3/M4/M5 (clearance
  3.2/4.3/5.3 mm, corner inset param, identical on every sheet), SFONT
  n/N sheet numbers, all on a selectable Mark pen; Mirror (for painting/
  engraving the sheet BACK) applies to the plot files only — the 3D
  preview always shows the front view. Export writes ALL sheets; hiding
  a sheet is a preview aid. Planned phase: a Sheets node (Merge-shaped
  frame-domain selector: input i passes on frame i). Validator
  tools/validate-stack-view.mjs extracts the pure functions VERBATIM
  from the module (splitByPens, sheetZ, mirrorX incl. z-component
  preservation and double-mirror identity, translatePS, drillMarks
  centers/radius/closed) plus contract sentinels and wiring checks.
  ALSO: the per-frame (ANIMATE) export gains DXF — exportAllFrames
  handles kind "dxf" via toDXF, a "DXF x N" button joins G-code/SVG in
  the panel, Help bullet updated (tools/era/patch-anim-dxf.mjs).

- **2.63** Sheets node (phase 3 of the layered plexi/glass workflow — the
  stack pipeline is complete). NEW NODE sheets (duo, Merge-shaped): N paths
  inputs (count 2–12), passes through exactly ONE — the input whose index
  equals ctx.frameIdx (clamped into the pin range) — so with ANIMATE
  Frames = wired inputs every frame is one sheet; each sheet keeps its full
  pen colors, unlike pens-as-sheets. Select Manual pins one sheet for
  editing without touching ANIMATE; the ANIMATE scrubber flips sheets live
  (frameIdx rides the main eval ctx). Unwired input → EMPTY. No randomness.
  Tags animation/combine/stack — "stack" is a NEW vocabulary tag so the
  deep search finds the node at tag weight for "stack" queries; the plural
  "stacks" hits via the NODES.md paragraph at deep weight (word-start
  matching: query must prefix-match the text, not vice versa).
  Stack View auto-detect: tools/era/patch-stack-sheets.mjs injects a
  sheetsCount prop (recursive graph scan incl. groups for type "sheets",
  max distinct wired numeric toPorts — param wires "p:key" excluded);
  when > 0 the overlay takes its sheet count from the node instead of the
  ANIMATE frame count, labels switch frame→sheet and a hint shows the
  wired-input count. Validator tools/validate-sheets.mjs uses the REAL
  src/defs/helpers.js, auto-switches baked/lab, and covers pin-count
  dynamics, frame/Manual selection, clamping both ways, null-ctx
  tolerance, unwired→EMPTY, multi-pen passthrough without mutation,
  count clamp and determinism. Docs counts in this batch read from
  src/defs/nodes at patch run time, never from stale docs.

- **2.64** Morph Layers node (the plexi stack family grows). NEW NODE
  morphlayers (duo): inputs first/last, builds the in-between layers by
  shape interpolation — Layers 2–12, Samples (per-path arc-length
  resampling to a COMMON point count via a local resampleN, because the
  resample helper takes a step in mm, not a count — contract read from
  helpers.js first this time), Ease Linear/Smooth (endpoints stay exact).
  Match modes: Split & merge (DEFAULT, added after the first lab test
  showed nearest-centroid clumping on 3D Glitch cut lines — the fragment
  side assigns to nearest targets and each target perimeter partitions
  into consecutive arcs proportional to fragment lengths, ordered by
  outline position, works both directions, degenerates to Nearest on
  equal counts, fragment-less targets fall back to birth/death); Nearest
  (centroid pairing + birth/death); By order (modulo index cycling). All
  deterministic, no seed; closed 1:1 pairs align by start-index rotation
  + direction reversal minimizing summed squared distance (kills lerp
  twist); dead paths dropped when the bbox diagonal falls under 0.05 mm.
  Output
  Sheets = frame-domain (layer ctx.frameIdx only, cheap: one layer built
  per eval, source pens kept); Output Pens = all layers at once, pen
  (First pen + i) mod 12. tools/era/patch-stack-morph.mjs extends the
  Stack View sheetsCount walk: a morphlayers node with Output "Sheets"
  drives the sheet count with its Layers param (Pens mode never does).
  Tags animation/combine/deform/stack. Validator
  tools/validate-morphlayers.mjs (real helpers, lab/baked auto-switch,
  paren-wrapped eval): bbox-exact endpoints, midpoint between, closed
  handling, sample-count exactness, frame clamping, null-ctx, pen walk,
  nearest-centroid vs input order, birth/death both directions,
  EMPTY on missing/empty inputs, no mutation, determinism, finiteness,
  Split & merge both directions (fragment count and cut structure kept at
  both ends, arc lengths partition the full perimeter, mid layers free of
  birth/death clumps), By order modulo — 42 checks.
- **2.65** Mesh Slice node (STL in, cut sheets out — the layered-object
  workflow gets its own geometry source). NEW GEN meshslice (structural):
  binary + ASCII STL intake via a `type: "file"` param with fileBinary
  (the definition-level onFile/fileAccept/fileLabel fields do NOT render a
  picker on their own — the param row is what creates it, caught only when
  the node reached the browser and the inspector came up empty), 120k
  triangle cap with a decimate message, normalised to a unit box at intake.
  Z-plane slicing at band mid-heights, segments chained on a 0.01 mm weld
  grid with 3x3 neighbour lookup so non-watertight AI meshes still yield
  open runs instead of nothing. Negative primitives (Sphere/Cube/
  Dodecahedron, 0-3) are cut per-plane in 2D, NOT by 3D CSG: the shell is
  clipped outside the hole sections and the hole sections are clipped
  inside the shell (even-odd point-in-polygon with a bbox pretest), runs
  under 0.5 mm dropped as chips. Dodecahedron sections come from the 20
  golden-ratio vertices and 30 edges via edge-plane intersections ordered
  by atan2. Rod holes 1-4, ring (radius + angle, a single hole ignoring
  the radius) or manual per-hole XY; a rod clips away where no material
  sits under it. Modes: Single, Frames, All contours, Grid layout and Grid
  pages (ANIMATE, canvas-sized pages labelled P n/total) — all true scale,
  the grid anchored to the bed corner with columns fitted between the Bed
  margins — plus two PREVIEW modes stamped PREVIEW NOT TO SCALE: Contact
  sheet (whole run shrunk to fit, unscaled number gutter so labels survive
  any shrink factor) and Isometric stack (axonometric projection of the
  real sliced geometry, View angle/elevation/Layer spacing). Preview
  sampling coarsens ADAPTIVELY (previewStep) because the fixed budget
  silently truncated a 40-sheet 400 mm run at sheet 31 — a preview that
  drops sheets is worse than a coarse one. Preview every Nth sheet thins
  dense runs. Tags 3d/grid/mesh/stack/structural. Validator
  tools/validate-meshslice.mjs (real helpers, lab/baked auto-switch, 158
  checks): synthetic STLs built in code (binary cube/box/sphere, ASCII
  tetra), parser rejections, cube slice perimeter/area/centring against
  exact numbers, hole clipping geometry, dodecahedron section radius,
  M4/M5 clearance diameters and ring spacing, rod-inside-void removal,
  grid disjointness and true scale, page coverage (5 pages x 12 = 50
  sheets exactly, frame clamping), preview fit and no-truncation at 200
  sheets, budget, non-watertight survival, every select option, showIf
  predicates, extremes, overlay guides in every mode, determinism and
  non-mutation. Two engine patches shipped alongside:
  tools/era/patch-frames-zip.mjs bundles the per-frame exports into ONE
  zip via the existing buildZip (they used to fire N separate downloads
  450 ms apart, which browsers throttle or block outright at 50 frames, so
  long runs arrived incomplete) with a percentage readout on the xN
  buttons, and tools/era/patch-stack-max48.mjs raises the Stack View sheet
  cap from 12 to 48.
- **2.66** Blob Mesh + a fourth pin type (generated geometry can now
  reach Mesh Slice without an STL round-trip). NEW PIN TYPE `mesh` via
  tools/era/patch-mesh-pin.mjs: finishWire already compares type strings so
  the connection rules needed nothing, but TYPE_COLOR did (the port dot reads
  `TYPE_COLOR[pin.type]` with NO fallback, so an undocumented type renders as
  an invisible circle) plus a `defaultFor` -> null branch. Payload
  `{ kind:"mesh", tri, v, dims }`, flat 9-per-triangle, centred and scaled to a
  unit longest dimension at the SOURCE so a wired mesh and an imported STL
  slice identically. tools/era/patch-meshslice-input.mjs adds Mesh at ins
  index 1 (after Style, so existing Style wires keep their port number); the
  wire wins over a loaded file and unplugging falls back to it. NEW GEN
  blobmesh (structural): body = 1-5 metaballs fused with a polynomial
  smooth-min, surface found by marching each ray and bisecting the OUTERMOST
  crossing — the naive inside-out bisection broke as soon as manual placement
  put the origin outside the union, so the sampling origin is the
  radius-weighted centroid of the ball centres. Placement Seeded or Manual
  (X/Y/Z + size per ball, seed ignored). Profile presets or wired paths, read
  as Cross-section (DEFAULT) or Vertical profile — the first release only had
  the vertical reading and a wired Superformula star therefore looked ignored,
  which is also how the second bug surfaced: the profile was mapped against a
  guessed height (`rz * 1.05`) instead of the real one, so Ball size 120%
  pushed the ends past the table and flattened them. Now two-pass: measure the
  Z extent, then apply profile/taper/twist against it. Surface distortion =
  seam-free fBm (three noise2 lookups on the direction vector, never on
  theta/phi, which would seam at 0/2pi) + angular lobes + vertical waves.
  Outputs Wireframe, Silhouette, Mesh in that order because the engine
  previews port 0 and a mesh there renders blank; the silhouette is real
  (front-face/back-face edge pairs chained), not a projected hull. Tags
  3d/mesh/noise/organic/structural. Validator tools/validate-blobmesh.mjs
  (113 checks): mesh contract (v.length === tri*9, unit normalisation,
  centring, 1e-4 rounding, S*(2R-2) triangle count), sphere/oval ratios,
  every profile option, cross-section vs vertical readings, Profile amount 0
  proven to be a true no-op, Hourglass pinch at ball size 120%, per-ball
  XYZ/size liveness, balls pulled fully apart, lobe/wave/noise liveness,
  wireframe ring+meridian counts, silhouette within the outline, view angle
  NOT affecting the mesh, budget at 128x128, extremes, and a live handshake
  slicing the generated mesh through the baked Mesh Slice. Mesh Slice
  validator grew to 169 (wired mesh precedence, fallback, EMPTY and garbage
  on the pin).
- **2.67** Preview Measure tool: a Measure button in the preview panel arms click-to-place of two points on the sheet (magnet-jig style draggable handles); a dashed line with a live mm readout connects them, drag to adjust, double-click a point to remove it. Works in the small preview and the big-preview overlay; toggling Measure off clears the points. GUI-only change, no nodes or engine seams touched. (tools/era/patch-measure-tool.mjs)

- **2.68** Moire Disc pie-slice sector cutter: new Sector deg (0-360, default 360 keeps every old patch byte-identical - verified against the pre-patch node on all nine content modes) and Sector start (showIf < 360). All content clips to the wedge through a shared push wrapper: closed loops re-seam at an outside point, cut ends land on the sector edges by bisection (oracle tolerance 5e-3 rad), the rim becomes the closed cake-slice outline drawn unclipped (its points ARE the boundary), the overlay shows the wedge poly. Sector < 0.05 deg is an explicit empty sector - a zero-width sector otherwise emits micro-whiskers where rings cross its edge ray exactly (caught by the validator). Frame clock into Sector deg = a filling pie; two complementary sectors with different contents = a two-fill pie chart. (tools/era/patch-moire-sector.mjs, tools/validate-moire-sector.mjs)

- **2.69** Three nodes. **Zine** (duo): imposition for folded booklets - 8-page mini zine, 4-page folio, 8/16-page saddle stitch and accordion, with page pins created by the Format (dynamic `ins`) and one output plus a Side selector for double-sided work. The back imposition is DERIVED, not tabulated: the reverse of page k is its recto/verso partner and its panel mirrors by Flip axis (short-edge flip also turns the artwork 180 deg), proven by a geometric oracle that mirrors every front panel and finds its twin. Registration marks sit at identical sheet coordinates on both sides and are symmetric under both flips. Scaling gained Fill (crop, with a Liang-Barsky clip) and Rotate 90 modes after the first version letterboxed landscape canvases into portrait pages - Rotate 90 + Fit is exact on A-series at margin 0. **Video Test Card** (gen/scientific): 15 real cards (PM5544 composite, EIA 1956, monoscope, convergence, Siemens star, Fresnel zone plate, multiburst, EBU bars + PLUGE, greyscale, overscan, focus, checkerboard, line-pair ladder, circle geometry). Tone is hatch density throughout, since a pen has no grey; CRT warp is pinned at the card corners so the distortion can never walk off the sheet. **Polyhedron Studio** (gen/space): 21 solids GENERATED by rectify / truncate / dual from the five Platonics - Euler V-E+F=2 is validated for every one - with per-face fills computed in the face plane before projection, Even density (spacing divided by foreshortening) so edge-on faces do not collapse into slivers, and three outputs (Faces, Silhouette, Mesh). Stellate reshapes the solid and reaches the mesh; Explode is drawing only, and a validator oracle enforces that split. (tools/validate-zine.mjs, tools/validate-videotest.mjs, tools/validate-polystudio.mjs)

- **2.70** Three generators, all three built on exact hidden-line removal of a
  different kind. **Chain** (gen/geometric): interlocking links as FLAT hatched
  bands, one plane each — the depth of a plane is a closed-form solve at any
  screen point, so over/under at every crossing falls out of the geometry with
  no weaving bookkeeping anywhere in the node. Circle/triangle/square/hexagon
  links, chevron and herringbone hatch, per-link spin and alternating offset,
  Line/Ring/wired-spine layouts, one link upward. **Circuit** (gen/structural):
  constructivist schematic — solid hatched blocks in aligned columns, orthogonal
  trace bundles corridor-checked against the blocks (an unroutable trace is
  dropped, never drawn through a mass), baselines, empty frames, optional
  under-gap crossings. **Knot Tube** (gen/geometric): a closed 3-D knot as a
  canal surface (the union of spheres along the spine), cross-wound helices, the
  radius a function of arc length clamped locally under the curvature radius,
  and the winding closed by measuring the parallel-transport holonomy and
  spreading it over the loop. Torus, figure-eight, Lissajous and seeded Fourier
  tangle spines. Validator lessons this cycle are in the pitfalls below; each
  node's oracles were mutation-tested by disabling the invariant they guard and
  confirming the failure. (tools/validate-chain.mjs, tools/validate-circuit.mjs,
  tools/validate-knottube.mjs, tools/era/patch-docs-3nodes.mjs)

- **2.71** **Controller** (math) baked, plus the live-input engine seam it
  needs. The node had existed as a lab file and been loaded through Node ⇣ for
  several sessions, which registers it in the running session ONLY — it worked
  throughout development and was simply missing from dist. Three layouts:
  Channels (generic 1-6), Sticks (LX/LY/RX/RY, two channels per stick) and
  D-pad + triggers (Pad X and Pad Y stepped by the d-pad pairs on the rising
  edge, L2 and R2 analog on their own pins). Every channel normalised 0-1 in
  v1..v6 and mapped through Out min..Out max, so one storage model serves every
  layout — an intermediate design gave each control its own natural unit
  (degrees, counts, 0/1) and had to be collapsed. Engine seam
  `src/live-input.jsx` (era patches patch-live-input.mjs and
  patch-live-overlay.mjs, already applied): a LIVE toolbar chip, arming
  decoupled from selection, a readout mirrored above the big-preview overlay,
  20 Hz write throttling and one undo snapshot per gesture. The seam's rule —
  live input goes into parameters, never into `ctx` — is now written up in
  NODE-API §3. Also: `bind: "auto"` picks the first CONNECTED pad rather than
  index 0, because a Bluetooth pad that reconnects routinely lands on index 1-3
  and pinning slot 0 made a working controller look dead.
  (tools/validate-ctrl.mjs, tools/validate-live-input.mjs,
  tools/era/patch-docs-ctrl.mjs)
- **2.72** four generators baked out of nodes-lab. **Signature**
  (gen/textimg) sets name, date and edition number in the single-stroke font and
  anchors the block to a sheet corner; the Hand font is seeded tremor plus
  per-letter tilt and baseline drift with three averaging passes for nib inertia,
  and the rule runs through the same wobble at 0.55x so a hand-set mark is not
  framed by a ruler. **Dice Pips** (gen/geometric) draws die faces 0-9 from a
  range or digit string with Rings/Spiral pip fills. **Sand Painting**
  (gen/organic) rakes a dry garden around seeded stones. **Vision Chart**
  (gen/scientific) builds Landolt C, Tumbling E, Chinese 5-mark,
  Golovin-Sivtsev and pseudoisochromatic charts at true optotype size.
  Three real bugs were found by the validators rather than by eye, and all
  three were invisible in the preview: Sand Painting's size-variation and
  irregularity sliders were dead (`Math.min(1, x) / 100` clamps to 1 before
  dividing, so every value above 1 % meant 1 % — the stones were always clean
  ellipses); Vision Chart's hatch loops stopped short of the nominal radius by
  up to one ink pitch, which is 8.5 % of the diameter on the smallest optotypes
  and broke the 10^0.1 row scaling that is the whole point of a logMAR chart;
  and the pseudoisochromatic plate sampled its figure with the same uniform
  dart-throwing as the ground, so the hidden number never resolved at any
  density. The figure is now packed in its own phase with finer dots and an
  11 % side bearing between digits. Vision Chart's scale labels moved from a
  3x5 dot matrix to `fontStrokes` (697 -> 361 paths and actually legible) and
  the default viewing distance dropped 5 m -> 2.5 m, the one value that fills
  A4 for all four charts. The node was renamed from the lab key
  `vision_chart_lab` before baking, since keys freeze at bake.
  (tools/validate-signature.mjs, tools/validate-dice_pips.mjs,
  tools/validate-sand_painting.mjs, tools/validate-vision_chart.mjs,
  tools/era/patch-docs-v272.mjs)
- **2.73** two exporter changes driven by a real plot going wrong. A
  **pre-flight bounds guard** now scans the finished G-code for moves outside
  the machine work area and, if it finds any, splices a `; !! OUT OF BOUNDS`
  block plus an M117 above the first command. The magnet-jig exporter had a
  per-move check all along; the plot exporter only warned when the whole canvas
  was oversized, so a label overhanging by 4 mm shipped silently and was found
  on paper. Scanning the emitted lines rather than the path data means
  start/end G-code and macro-driven moves are covered too. Note it cannot see a
  runtime `SET_GCODE_OFFSET`, so an origin set by PLOT_START shifts the real
  extent. Second, an opt-in **pen colour announcement**: with *Announce pen
  colour* on, each pen change emits `RESPOND PREFIX=tgalarm MSG="Pen n: Name"`
  before the pause, which moonraker-telegram-bot forwards to the phone with a
  notification. Opt-in because RESPOND aborts a print on a Klipper without
  `[respond]`. (tools/era/patch-export-guard-tgpen.mjs)

- **2.74** **Calibration Sheet** (gen/structural) baked: an exact-size
  square with diagonals, corner crosses, a tick ruler, repeat passes that
  alternate direction, and an origin cross drawn first and last as a step-loss
  detector. The node refuses to scale — the validator proves side lengths to
  1e-9 mm and renders the same params on four canvas sizes to assert the
  geometry is byte-identical, so a fit transform added later turns the suite
  red. Two bugs were caught by writing that suite: a label on a narrow square
  overhung the footprint (now shrunk to the square's width), and a large
  *Cross size* pushed the origin cross to a negative coordinate that Klipper
  would refuse (now clamped to the sheet).
  (tools/validate-calib_sheet.mjs, tools/era/patch-docs-v274.mjs)
- **2.75** **Photo Trace** (gen/textimg) baked, plus printable marker sheets
  (`public/markers/muusia-markers-a4.png` / `-a3.png`, generated by the new
  zero-dependency `tools/make-marker-sheets.mjs` — 300 DPI grayscale PNG via
  node:zlib with a 5×7 bitmap font and a 100 mm verification bar). Photograph
  an object on the printed sheet and the node recovers its outline at true
  physical size and position: 3 solid + 1 donut (anchor) 15 mm corner markers
  → per-image-corner blob pick → 4-point DLT homography px→mm → largest
  interior blob → Moore contour trace → RDP → Chaikin → normal-offset Grow.
  The validator synthesizes the sheet and a known ellipse under a known
  perspective homography and proves recovery to ≤0.27 mm (centroid ≤0.22 mm)
  in all four camera rotations, with the sheet's own scale bar and text row
  present as decoy blobs; supersampled soft edges keep Threshold testable.
  imageMax 1200 (engine allows up to 1600), ~14 ms/compute at full
  resolution. Intended chain: Photo Trace → Wind Tunnel Obstacle — plot the
  flow around the blank spot, then glue the object into it.
- **2.76** three nodes baked. **Zen Garden** (duo): karesansui raked gravel —
  exact euclidean distance field (Felzenszwalb 2-pass EDT, boundary-sampled
  seeds, scanline sign) puts a pool of offset rings around every Stones
  shape and clips the background rake (straight/waves/circular marching-
  squares iso-lines, Tines comb groups) to end at the pool via bilinear
  field interpolation; validator proves ring radii, exact far-field
  straightness (0.000 mm residual) and that no groove enters clearance.
  **Galaxy** (gen/scientific): procedural spiral-galaxy point cloud (disc +
  log-spiral arms + gaussian bulge + halo), three-pen colouring, tangential
  Dash star-trails, rotation-invariant scaling for Frame-driven orbits;
  validator uses de-rotated m-fold angular concentration as the arm oracle.
  **Zigzag Path** (mod/deform): input paths redrawn as zigzag / sine /
  serpentine coil with integrated-phase wavelength drift for organic
  variation; sine oracle exact to 1e-4 mm, zigzag apexes analytic, closed
  paths snap to whole periods. Marker-sheet chain: Photo Trace stones →
  Zen Garden → Zigzag Path rings for rippling gravel.

- **2.77** the animation batch: five nodes baked plus an engine seam.
  **frameFan seam v2** in evalLevel: a def with `frameFan: true` re-evaluates
  the level once per output frame (ctx.frameIdx 0..N-1, frameCount = N,
  ctx._ff recursion guard) and fans the collected input out as its own
  outputs; `frameFan` as a function (node, merged) => N instead hands the N
  collected frames to compute AS the ins array (returning 0 opts out).
  Applied era patches: patch-frame-fan2.mjs (installs clean or upgrades v1,
  extract-and-run proves both forms), patch-frame-rot.mjs (Frame node fifth
  output `rot °` = tl·360, old outputs byte-identical), patch-galaxy-
  colors.mjs (Galaxy Colors Extended: Halo pen, dithered Inner disc split,
  HII knots ×1.5 — Classic proven byte-identical pre/post across a sweep).
  **Frame Grid** (duo): flipbook imposition with photo_trace-language plotted
  markers; Animate fill = the whole animation through one input, overflow
  pages to sheets (outer frameIdx = sheet, P n/N tag, global numbers);
  Inputs and Clock fills for manual workflows; one shared canvas→cell scale
  preserves frame registration. **Frame Split** (duo): ink-length /
  path-count chopper — exact arc cuts, z interpolation, build-up / windows,
  ease, reverse. **Collect Frames** (duo): the generic frame fan-out on the
  seam. **TV Antennas** (gen/structural): mast-as-unit rooftop forest —
  stacked heads with per-head type / size / boom tilt / foreshortening,
  Panel and FM-star types, parapet dish clusters, struts, inter-mast cables,
  retry-shrink at canvas edges. **Snarled Line** (gen/organic): coil-memory
  strand physics with a coil/run phase machine, Loop vary log-spread loop
  sizes, multi-clump attractors (wire Clump at to place them), Tighten and
  Clump pen core split; validators prove the clump ink fraction (0.03→0.80)
  and log-radius spread growth.

- **2.78** **Focus mode** (engine, era patch patch-focus-mode.mjs): F
  narrows the canvas to a one-card strip + big WATCH preview beside it;
  EDIT/WATCH roles with L lock; arrow-key wire-graph navigation (←/→
  stream, ↑/↓ siblings); Guides overlay toggle; Simulate + direction +
  stats in the panel; right panel hidden while focused. Space-preview
  fixes: last-selected fallback for `primary`, and Space from a focused
  range slider no longer scrolls the canvas (guard passes it through with
  preventDefault).

- **2.79** drag release fix (era patch patch-drag-release.mjs): node
  drag / pending wire state was cleared only by mouseup on the canvas area
  div — releasing over the palette, panels, focus preview or outside the
  window left the node following the mouse ("stuck hand"). Now window-level
  mouseup + blur clear the state anywhere (bubble phase, so port finishWire
  still wins), and onAreaMouseMove drops stale state whenever the primary
  button is up (e.buttons guard).

- **2.80** range-slider key passthrough (era patch
  patch-range-keys.mjs): the focus-mode keydown guard let only Space
  through from a focused range input, so F did nothing right after a
  fader drag. Space, F, L and Escape now pass through; arrows stay native
  (slider value), Delete and letter shortcuts stay blocked from sliders.

- **2.81** range arrow passthrough (era patch patch-range-arrows.mjs):
  in focus mode arrow keys pass through from focused range sliders and
  always navigate nodes (the branch blurs the stale slider focus first).
  Intentional tradeoff: no arrow-key slider fine-tune while focus mode is
  on; outside focus mode slider arrows stay native.

- **2.82** **BG Fill** (gen/geometric) baked: seven background fills under
  one Mode select — Drape (fur-stroke arc bands folded by sharp creases),
  Magnet (iron-filing dipole dashes, Attract/Repel), Grain (woodgrain flow
  parting around voids, optional Crack), Scales (fish-scale dash rain), Torn
  (strokes fanning off a spine into a wobbly rip lens), Pleat (triangle-wave
  diamond pleats, amplitude clamped below the line-crossing bound k < cw/4)
  and Circles (greedy largest-first packing with occupancy-grid dart pruning;
  Rings fills each circle at Line pitch, big-first emission so a budget cut
  eats small circles). Void input = Negative Space semantics: closed
  interiors cut AND every wired line (open or closed) carves a Void clearance
  band via bucketed segment distance; the band uses RAW input points when
  affordable — resampling shaved sharp star corners ~1 mm, caught by the
  validator's exact-edge test. Grain deflects around open lines with a
  VECTOR-SUM push over nearby segments so a ribbon's opposite banks cancel
  inside the corridor — nearest-seg push shoved lines across into the far
  bank's cut zone. Torn with a wired path makes IT the rip: rays From center
  or Perpendicular (±3-sample smoothed tangents), open polylines ray both
  sides, box entry/exit binary-refined; unwired keeps the lens fallback.
  tools/validate-bg_fill.mjs: 207 checks — per-mode invariants, clearance
  violations by segment distance, mutation smoke on the void oracle,
  Rings + min-pitch budget.

- **2.83** Favorites + Most used (UI only, no engine changes). **A** opens
  the quick-add in Favorites mode: starred nodes in pick order, then a Most
  used list (top 8 by lifetime add count, count >= 2, unstarred only);
  typing searches favorites first with the full catalog below an ALL NODES
  divider, so stars can be added and removed without leaving the popup.
  Every quick-add row (G/M/D/C/X/N/A) and every catalog card gets a
  ☆/★ toggle; Tab stars the highlighted quick-add row. User-level
  localStorage: `muusia-favs` (ordered key array) + `muusia-use` (counter
  map) — same pattern and origin-specificity caveat as `muusia-nicks`.
  The counter bumps in addNodeAt, the single add funnel, so palette drag,
  quick-add, catalog click and Surprise me all count. Shipped as
  tools/era/patch-favorites.mjs.

- **2.84** **G-code In** (gen/textimg) baked: imports G-code back as paths —
  the Muusia→Latu→Muusia return leg. Auto inverts the Muusia header transform
  (canvas/origin/flipY) for a 1:1 roundtrip, maps CHANGE PEN comments to pen
  layers, reconstructs closed paths and Brush Z immersion, and classifies
  standalone bed-Z moves contextually (contact after travel, lift after draw,
  value fallback for foreign G1 travels) so z-hop and brush-pressure Z coexist;
  servo mode via SET_SERVO angles. Dip/maintenance blocks skipped via their
  comment markers (maintenance M0 is NOT a split point); Latu additions
  (INK_DOSE/AIR_PULSE/M83 E words) transparent. Foreign dialects: G0/G1 and
  Z-threshold pen detect, G90/G91, G20/G21, G2/G3 arcs (IJ+R, ~0.5 mm
  tessellation), Flip Y over content bbox, Fit to margin. Validator: 73 checks
  incl. a mutation-tested roundtrip oracle at 0.006 mm against a toGcode
  mini-port (bed-Z + z-hop + brush Z, servo, maintenance, dip, Latu fixtures).
- **2.85** **Ink Relief** (mod/deform) baked, from a photograph of a
  plot where the ballpoint had beaded into a glossy bead at every spike and a
  solid black bar down a pinched waist. Two detectors, six reliefs: corners
  (Round, Fan, Notch) and overlapping runs (Spread, Thin, Taper), both gated on
  how many passes crowd the same place and both scaling relief with that count.
  The validator measures ink rather than shape — a node that only moved points
  around would pass a geometry test and still bead — by building a 28-ring
  spike stack and a 26-pass neck and asserting how much path length survives
  inside a small disc: Round 28 %, Fan 11 % at 6 mm, Notch 0 %, Thin 46 %,
  Taper 23 %. Spread needs its own oracle because it does not remove ink at
  all, it widens the band, so that test asserts band width instead: 1.25 mm to
  6.49 mm, monotonic in Amount. Two false positives are tested for explicitly:
  thirty lines crossing at a point are not an overlap, and a shape with no
  pile-up comes through byte-identical. Writing those tests turned up that a
  spike stack genuinely contains overlaps as well, since the edges feeding the
  tip run near-parallel, so Target Both is stronger than either pass alone.
  Also in this release: **Potato** now defaults to clean blobs — Eyes was
  defaulting to "Arcs (eyes)", so every freshly dropped node arrived textured
  (9 paths become 72) — and *Eyes per potato* gained a showIf so it stops
  sitting in the inspector doing nothing. Saved patches write every parameter
  explicitly, so existing work keeps whatever it had; only new nodes change.
  The first attempt at that patch reported a false SKIP, because its guard
  searched the whole file for `p.eyes !== "None"` and the compute body already
  contained that string — guards have to test the param line, not the file.
  (tools/validate-ink_relief.mjs, tools/era/patch-potato-clean.mjs,
  tools/era/patch-docs-v275.mjs)

- **2.86** **Belt Drive** (gen/machines) + **Mushroom** (gen/nature) baked.
  Belt: directed-circle tangent serpentine, roller-collision deflection,
  measured auto-idler pinch fix (never-worse guarantee), Ribbon rails,
  Empty-regions second output. Mushroom: 7 species as 3D revolution models
  (Yaw/Pitch camera), surface-traced forking decurrent gills, one-normal
  visibility, funnel rims always full closed loops, Chaos disorder layer,
  watertight normalized Mesh output (count-invariant first copy).

- **2.87** new **Shuffle Seams** modifier (mod/pathops): rotates every
  closed path's start point (Golden spiral / Random / Fixed step) via exact
  arc-length cut with z interpolation so nested-ring pen-down seams never
  line up; optional Overlap mm runs past the seam as an open path to hide
  the pen dot. Born from the first Belt Drive plot on Viivain.

- **2.88** three new generators. **Plaid Grids 3D** (gen/geometric):
  band-line grid planes in a rotatable 3D world, true pinhole perspective,
  Phase = one full camera orbit with a byte-perfect seamless loop, per-line
  hashed dropout so frames never flicker, orbit-scanned fit so the whole
  loop stays on the sheet. **Star Chart** (gen/scientific): Galaxis-style
  polar/cartesian graticule with ring bundles, wear, tangential labels and
  a patchy density field of dot hits on a separate pen. **Broken Grid**
  (gen/geometric): per-edge grid decay with either-or zone territories,
  lattice shifts, dash gaps and doubles — plus an always-on guard that
  detects isolated swastika-reading motifs (both chiralities, arms 1-2,
  with an isolation rule) and breaks them deterministically.

- **2.89** three new **creatures** generators. **Hands** (gen/creatures):
  anatomically proportioned arms and hands as single closed silhouettes built by
  a skeleton-to-outline walk (anthropometric phalanx ratios, knuckle arc,
  tapering forearm), ten poses including Mix, *Mutation %* sliding anatomy into
  AI-hand chaos independently of *Detail %* point density, Rows grid or a wired
  Spine with perpendicular mounts. It was written and validated at 84 checks in
  an earlier session but shipped only now: the lab file was graduated and
  deleted while the baked `src/defs/nodes/hands.js` was never staged, so commit
  eec9836 landed the validator alone and the node lived on only in the browser
  session that had imported it through Node ⇣. Recovered from the delivered lab
  file, re-baked, committed with `git add -f` on the explicit path. Lesson in
  the pitfalls. **Fish**
  (gen/creatures): Simple / Detailed / Mixed styles, seven species body
  profiles by a half-height function `ped + (1-ped) sin(pi u t^q)^k` with a
  species snout arc, rayed fins, gill, lateral line, markings and crescent
  scales; Rows / School / Spine layouts, Spine on the Fur Left/Right
  convention; shrink-only fit measured after placement; Lines + Bodies outputs;
  decoration emitted last so a budget cut removes scales before fish.
  121-check validator. **Whale** (gen/creatures): same frame, new drawing
  machine — flukes turned to show both lobes, species dorsals and flippers,
  sperm-whale box head with underslung jaw, orca patches, narwhal tusk — and an
  **Octopus** species (mantle+head as one ray-swept union, eight tapered arms
  with suckers) that Mixed rolls in among the whales in both styles.
  125-check validator. Both nodes reuse one placement block: Rows grid with
  jitter, School rejection-sampled scatter with heading and turn jitter, Spine
  resampled along wired paths with a default centre line when unwired.

- **2.90** five generators. **Snowflake** (gen/nature): one arm grown from
  the seed and rotated *Arms* times, five styles (Dendrite, Fern, Stellar,
  Plate, Paper), rod outlines, rime, Rows/Scatter; the validator proves the
  symmetry by rotating every point and finding its twin. **Lettering**
  (gen/textimg): Bold/Block/Roman capitals as a stamped distance field —
  clean unions, Outline/Hatch/Inline fills — plus 3D extrusion as the field's
  sliding minimum with Zigzag/Lines/Hatch side textures; the cursive Script
  and Copperplate hands that were prototyped were dropped before baking.
  **Cross Stitch** (gen/textimg): bitmap sampler fonts to deduplicated needle
  holes on the Holes pin for Needle Punch, thread guide (X, half, backstitch)
  on a second pin. **Chip Die** (gen/structural): hierarchical floorplan with
  bus channels, SRAM/logic/analog/cap/IO/routed textures, Processor cores
  mirrored from one template, Vintage routed dies with power ring and bond
  wires, Colour by type across seven pens. **Drape** (gen/structural): mesh
  cloth relaxed over seeded or wired objects (paths or a mesh pin), z-buffer
  hidden lines, Wire/Weave/Contour/Hatch, Fit/Square/Round sheet, Lock size
  by the rotation-invariant bounding circle. A Skull node was prototyped as an
  SDF surface and shelved. All five reuse the shared placement/fit pattern:
  measure after placement, shrink only, never grow.
- **2.91** new **Perspective Hall** generator (gen/structural, `persp_hall`): a
  one-point perspective corridor as a real 3D box (walls, floor, ceiling, far
  wall, stepped ledges with doorways) projected from the VP, every plane hatched
  at constant 3D spacing. Grid mode = classic laser-line perspective grid; Hatch
  mode = per-plane Across/Along/Both/None with *Hand* wobble, ragged ends and
  broken strokes for the organic ink-drawing look. Level of detail: when the
  projected spacing falls under *Min gap*, lines are dropped (stride doubling
  when ruled, stochastic survival when hand-drawn) so the hatch reaches the VP
  without clogging; one shared reference extent keeps the resulting density
  bands at the same depth on all planes regardless of Aspect, with a per-plane
  clog guard for walls much narrower than the reference. *Walls* = Sheet edges
  puts the eye off-axis so the corner lines hit the frame corners (asymmetric
  extents Xl/Xr/Yt/Yb throughout). Occlusion is exact t-interval arithmetic on
  projected segments (1/Z linear along a line; Cyrus–Beck against each ledge's
  convex-hull silhouette, owner excluded). 102-check validator incl. door
  emptiness, ledge occlusion, min-spacing, band alignment across aspects and
  corner hits; mutation-tested (removing occlusion, doors or LOD each trips its
  own checks).

- **2.92** new **Stitch Type** generator (gen/textimg, `stitchtype`): bitmap
  lettering (Bold/Sampler 5x7, Tiny 3x5, Pixel = cells per font pixel) with a
  distance-ring classification of the stitch grid — core / edge (inside),
  halo / aura rings (outside, 8-neighbour dilation) — and one mark family +
  pen per class (X · lattice · stripes · dashes · pink pins = the reference
  sampler chart; Circuit / Knit / Dotted presets; Custom exposes all five
  selectors). Collinear marks merge into runs (diagonals grouped by c−r / c+r,
  lattice by row/column), Bridge diagonals adds a 2×2 block at corner-only
  pixel contacts so thin-font diagonals stay connected, seed scoped to pins +
  aura only. Layout shared via `this._layout` (compute + overlay; overlay
  guarded for unbound this). 137-check validator rebuilds the grid through
  `_layout` and proves ring geometry, per-pen ring membership by sampling
  stroke interiors, both-diagonal coverage of every core cell, stripe count
  per run, seed scope, shrink-only fit and connectivity; mutation-tested
  (edge classification, halo ring, seedless hash2, bridge, merge, pin
  predicate, fit and 4- vs 8-neighbour rings each trip their own checks).

- **2.93** new **Kolam** generator (gen/geometric, `kolam`): sikku kolam
  as Gerdes mirror curves on a dot lattice. Midpoints stored in doubled
  integer coords; a ray at 45° crosses or reflects at each midpoint (boundary
  edges always reflect → border teardrop loops); state = (midpoint, outgoing
  dir), both orientations marked per traced cycle so each geometric strand is
  found once. Turns % = seeded interior mirrors; Single line / Target count =
  greedy toggling of an edge whose two sides belong to different strands
  (merge, −1) or the same strand (split attempt), retracing after each toggle.
  Layouts Interlaced (idukku pulli, u=i−j / v=i+j rectangle with parity),
  Square, Diamond, Wired region (lattice points inside the wired polygon,
  pitch kept exact). Rendering: control polygon = midpoints with turning
  points pushed outward (Loop reach / Turn size), Chaikin ×0–4 (collinear
  crossings stay exact X); Under gaps cuts only the pass parallel to the
  under direction (the same strand also crosses on top) using the checkerboard
  rule (horizontal-edge crossing: NE/SW over; vertical: NW/SE over) which
  alternates along every strand through turns; Ribbon / Contours = distance
  field over bucketed segments + marching squares (sdfcontours lineage),
  isolines at Width/2 + k·step. SFONT row / strand numbers, dots, pen per
  strand. 121-check validator: gcd law on n × m grids, single line over 192
  layout × seed × turns cases, every pass covered once, exact 90° crossings
  on the raw polygon, one open piece per crossing + two piece ends per
  crossing + alternation derived from the output, isoline distance ± field
  cell, border loop apex, chart-style bottom-up row numbers, wired-region
  containment; mutation-tested (mirrors ignored, reverse orientation, merge
  disabled, non-alternating over/under, double cut, reach, ribbon width,
  fit, row order each trip their own checks).

- **2.94** new **Conformal Grid** generator (gen/geometric, `conformal`): Smith chart
  family as conformal maps of an R × X grid (Smith / Admittance / Immittance,
  Inversion, Joukowski, Log-polar, Power). Lines are polylines sampled by
  clipped rendered length (coarse 64-sample estimate → N = length / step);
  Smith parametrises R and X through tan so the infinite lines are uniform on
  their image circles. Chart-style adaptive subdivision: majors (Smith value
  list 0…50) whole, minors (÷ Minor per major) and fine levels (halvings ×
  Fine depth) gap-pruned per sample against the nearest same-or-coarser-level
  neighbour (gap ≥ Cell mm), giving the fade-out hatching of the printed
  chart. Generic clip (Disc / Sheet / Wired shape) by predicate + bisection.
  Dressing: axis, angle and wavelength rings with ticks and radially rotated
  SFONT numbers, R labels vertical on the axis, X labels at the rim; text
  size capped at 4 % of the radius. Output bucketed by level and assembled
  coarse-first under the budget (skeleton truncated if it alone exceeds the
  budget, finer levels all-or-nothing). 97-check validator: conformality from
  the OUTPUT on all five map kinds (majors cross at 90° ± 2.5° at analytic
  crossing points), rim = full unit circle, R = 1 through the centre,
  Admittance = byte-level mirror, Immittance = Smith + mirror, Cell-mm
  pruning monotonic and parallel-neighbour distance ≥ 0.9 Cell, tick counts
  (144 + 36 / 200 + 50, ticks identified as radial 2-point segments), label
  stroke counts, clip containment, shrink-only fit incl. rings; 9 mutations
  each trip their own checks (stretched map, wrong Joukowski sign, prune
  threshold, no pruning, loose clip, tick spacing, one-axis mirror, no fit,
  unprotected skeleton).

- **2.95** new **Mosaic** modifier (mod/fillstyle, `mosaic`, Shape pin
  optional): mosaic as a TILE-ID FIELD. Fine raster over the margin box;
  figure mask by scanline parity (holes work); nearest-outline transform by
  8SSEDT-style propagation with exact sample positions (outline resampled at
  cell/2, boundary cells seeded, four corners brute-force seeded, two
  sweeps) giving distance d and arc-length s per cell. Ids: ground grid cell
  (snapped tx/ty so whole rows fit; border ring → pens), figure Contour rows
  (band = ⌊d/T⌋, cut by s scaled with the band perimeter ± 2π k T so inner
  rows keep their pitch, staggered; nearest-side rule yields the collision
  core), Grid, Fan (polar rings/sectors about the outermost container's
  centroid), None; thin grout zone along the outline belongs to no tile.
  Boundaries = edges between differing ids, chained per tile into loops
  (Tiles: Chaikin + Douglas-Peucker + inward bisector shrink by Grout/2,
  sliver fallback Grout/4, Min tile area filter) or chained once between
  junctions (Seams). Irregularity: hashed cut/grid-line jitter and noise2
  band wobble. 93-check validator: one tile per grid cell and border ring
  counts, grid-fit extents, tile areas = (Tile−Grout)², figure tiles inside
  / ground tiles outside the ring by distance, grout gap on both sides, rows
  from both boundaries, rim tile count = perimeter/pitch, no overlapping
  tiles (centroid test), Fan centroids at ring centres, Grid alignment with
  the ground, Seams ≈ half the ink of Tiles and Both = sum, seed scope, raster
  independence of the tile count, off-sheet outline fills the box; 12
  mutations each trip their own checks (no propagation, no grout zone, no
  pitch scaling, double bands, border pens, no shrink, grid fit ignored, fan
  sectors/rings, wobble ignored).

- **2.96** new **Gravity** generator (gen/geometric, `gravity`, Stamp pin
  optional): grid of stamps releasing from the bottom up. Release score =
  row position + noise2 clump field + hashed softness; released elements get
  a hashed fall fraction (Progress = landed share, the rest skewed toward
  just-released by a 2.2 power), Drift / Spin / Size mod ramp with the
  fraction, Grid jitter shakes intact elements near the line (zero at
  Release 0 so the grid is exact). Heap = seeded landing order into a 1-D
  height field with downhill rolling (sandpile), Pile spread pulls landings
  toward the centre, Packing sets increments; Floor / None alternatives.
  Wired stamps normalised to a unit box; built-in Dot segments sized by
  plotted radius and trimmed under the budget (80 × 80 Ring stays under
  112 k pts). Palette 1–4 with Diagonal / Rows / Columns / Random
  assignment, colour travels with the element. 106-check validator via
  `_layout` states and output geometry: exact grid at Release 0, crisp line
  at Softness 0 + Clumps 0, landed share ≈ Progress, drift/spin/size scaling
  with the fall, no same-column overlap and a sandpile slope limit in the
  heap, mound position vs Pile spread, Floor / None counts, stamp
  normalisation, pen assignment incl. landed elements, seed scope; 10
  mutations each trip their own checks. Also fixes Mosaic's palette folder
  (group texture → fillstyle; "texture" was not a MOD_GROUPS key so the node
  was invisible in folder view).

- **2.96** Gravity: new *Spin / size apply to* select (Fallen only = ramp with
  the fall as before; All = every element, intact included, carries its own
  hashed spin direction and size amount). Both modes share the per-element
  hash so switching keeps directions. Validator +10 checks (116).

- **2.97** five nodes, one batch (lab → validator → visual proof → bake).
  **Ray Fill** (mod/fillstyle, `rayfill`): even-odd ray fill of closed
  shapes, Per shape centres (Centroid / Random inside / Edge / Outside / Mix)
  or Shared centres (Nearest / All), spacing-at-rim density, core gap, fill
  fraction; validator 115 checks with mutation-tested midpoint-inside,
  segment-vs-outline and hole oracles; bbox rejection kept output
  byte-identical at 4× speed. **Fray** (mod/deform, `fray`): threads off a
  source line with hitches, beads and coil/ring/knot ends, one stroke per
  thread; *Avoid source* (interior test) and *Crossings None* (spatial-hash
  steering, spiral coils, beads beside the thread) — validator 95 checks
  proves zero proper crossings over the whole result and root-on-source
  < 0.05 mm. **Pleat** (gen/geometric, `pleat`): folded ribbon of parallel
  lines from a crease token script (`- / \ ^ v < > ( ) x ~ =`, presets
  Zigzag / Accordion / Twisted / Fan / Custom), cylinder shade, construction
  lines to the margin; validator 83 checks proves every token to the
  millimetre. **Chronophoto** (gen/scientific, `chrono`): Marey stick-figure
  motion analysis — 3-D skeleton, six keyframed motions, Side / Front,
  far-limb dashing, dashed joint trajectories with markers and SFONT
  numbers, ground line, optional Path pin for the pelvis route, *Animate*
  (Single instant / Onion skin, Phase wired from Frame, Trail write-on) with
  a layout fixed from the whole time window; validator 173 checks (bone
  invariance in every motion, no foot below ground, Phase 0/1 = plate first/
  last exposure, fixed ground across phases). **Typewriter Rain**
  (gen/textimg, `typerain`): typewriter grid with seeded glyph runs, bars
  and slash ladders, Down / Right, Strict / Free grid, double strike, Mask
  pin; validator 75 checks (single-cell strokes, one glyph + one pen per run,
  gap oracle mutation-tested). Engine lesson reconfirmed: shared geometry via
  `this._helper` methods (`_plan`, `_roots`, `_layout`, `_frames`,
  `_grid`) works because the engine calls compute/overlay as def methods.
  Doc batch: tools/era/patch-docs-v297.mjs.

- **2.98** Woven Ribbon: *Fill* Tracks / Rays / Square wave (+ *Ray step*,
  *Ray overhang*). Rays = perpendicular comb sampled every Ray step of spine
  arclength across the full ribbon width, alternating direction; Square wave =
  the same comb as one continuous meander (vertices identical to the Rays
  endpoints, proven). Both honour the under-pass gap windows; Tracks output is
  byte-identical to v2.97 (regression-checked). Era: tools/era/patch-woven-
  fill.mjs (node) + patch-docs-woven-fill.mjs (docs); validator
  tools/validate-woven-fill.mjs, 37 checks.

- **2.99** Woven Ribbon: *Two-tone comb* (+ *Split*, *Second pen*) for Rays /
  Square wave — every tooth cut at the split line, halves on two pens, the
  meander becomes two meanders sharing the split line. Two-tone off is
  byte-identical to v2.98 in all three fills (regression-checked). Era:
  tools/era/patch-woven-twotone.mjs + patch-docs-woven-twotone.mjs;
  validate-woven-fill.mjs now 50 checks.

- **2.100** **Root Vegetables** (gen/nature, `rootveg`) — Kosmos Botanika
  root cellar: nine kinds + Mix, half-width-profile bodies with asymmetric
  harmonics, kind-specific textures (accent shoulder on turnip / swede),
  Leaves / Cut stubs tops, Fray-lite root hairs that start on the outline and
  never re-enter the body, bbox rejection placement with 80 positions per
  grown specimen. Validator 178 checks (body height = Size exactly, roots on
  outline < 0.1 mm, bodies never intersect under No overlap, tops ≤ Top
  length × size, Mix cycles all nine kinds). Doc batch:
  tools/era/patch-docs-rootveg.mjs.

- **2.101** Test Card fixes + thick-pen variants. Line spacing: gap groups no
  longer run into the next lane (lines clip at their own pitch), labels sit on
  two alternating rows and shrink to two lanes' width — "0.35"/"0.25" used to
  overprint. Hatch density: label moved BELOW its square (was inside, over the
  hatch and the border). Three new Tests options — *Line weight sweep (thick)*,
  *Line spacing (thick)*, *Hatch density (thick)* — same tests with series for
  2 mm+ nibs (gaps 8/6/4.5/3.5/2.5/2, hatch 8/5/3.5/2.5, pass offset 0.8 mm);
  cell titles shrink to the cell width. Default Tests list unchanged; the two
  fixed tests change geometry for saved patches (calibration sheet, accepted).
  Era: tools/era/patch-testcard-thick.mjs (node + docs + version, one
  all-or-nothing patch). New tools/validate-testcard.mjs (label clusters =
  label count, labels never overlap test lines, lanes hold, thick series
  exact, thick ≠ fine, Pen pin only on Pen) — mutation-tested against the
  pre-patch node (cluster and lane checks fail there).

- **2.102** Test Card (thick) variants: 4 mm numerals (cap 2.2 → 4, shrinking
  with the cell), weight-sweep pass labels centred on their row, line-spacing
  lines shortened for two 4 mm label rows, hatch label band grows with the
  label, cell title up to 4.5 mm — still capped by the cell width, so the
  long "(THICK)" titles only grow with Cell size. Fine tests byte-identical
  (regression-checked in validate-testcard.mjs, now 103 checks incl. thick
  numeral height ≥ 1.7× fine). Era: tools/era/patch-testcard-thick-labels.mjs.

- **2.103** Test Card: *Label size mm* (1.5–12, def 2.2 = the old fixed size,
  showIf labels). Numerals are labelSize tall (thick keeps 4 mm at the
  default), other labels scale by labelSize/2.2; big Line-spacing labels sit
  right-aligned in their own lane on 2–3 rows; the header band grows with it
  (6 + 2.6·(size−2.2)) and, once taller than the default, width-shrunk titles
  wrap onto two lines at the word split giving the narrowest line. Line
  spacing picks 2 or 3 label rows as the numerals need and shortens its lines;
  weight sweep shortens lines so the pass label fits; hatch and palette label
  bands grow. Motivation: a Textmark 500 plot showed the nib is ~2.3 mm on
  paper, so 4 mm numerals are blobs — legible needs ~10 mm. Default output
  byte-identical to 2.102 (fine tests; regression-checked). Era:
  tools/era/patch-testcard-labelsize.mjs; validate-testcard.mjs (182 checks) now covers
  labelSize liveness and 8/10 mm thick layouts for overlap.

- **2.104** New node **Card Sheet** (`cardsheet`, duo): two-sided imposition
  for postcards and folded cards. Grid of cards on the sheet, compositions
  scaled into faces (Zine's Fit/Fill/Stretch/Rotate 90 placement), dynamic pins
  by *Fold* (None → Front/Back; Vertical → Cover/Back cover/Inside L/R;
  Horizontal → …/Inside top/bottom, cover on top turned 180 as the paper
  works). Back layout derived: back view = front mirrored in x (page turn),
  tumble = that rotated 180 = mirror y; faces paired (Cover ↔ Inside L/top,
  Back cover ↔ Inside R/bottom). Shared `_layout` method for compute + overlay.
  Registration: symmetric reg marks, *Back offset X/Y* (content only), *Trim
  frame* (trim-first), *Pin holes* (two 6 mm centres on the flip axis, replace
  the two reg targets on that axis). *Mode* Duplex test: vernier scales at four
  points, 1.00 mm front / 1.10 mm back on opposite sides of the baseline,
  coincident pair k → offset 0.1·k mm. Default 140×200 card, margin 5, gap 6:
  A3 portrait takes 2×2, A4 landscape 2×1. Validator
  tools/validate-cardsheet.mjs (123 checks): partner-face oracle on panel
  rects, orientation flags, tumble-back == rot180(page-back) path-for-path,
  mark symmetry, back-offset isolation, vernier pitch + arithmetic, overlay
  tiling drift — mutation-tested against 12 deliberate breakages. Docs era:
  tools/era/patch-docs-cardsheet.mjs.

- **2.105** Import SVG fix: every SVG load failed with `Error: M_ID is not
  defined`. The C0 split moved `parseSVG` into src/defs/helpers.js but left
  its module-private helpers (`M_ID, mMul, mApply, parseTransform,
  flattenCubic, flattenQuad, flattenArc, parsePathD`) behind in App.jsx, where
  nothing referenced them any more; the ReferenceError only fires at file-load
  time, so build and every validator stayed green. The block now lives in
  helpers.js directly above `parseSVG` (verbatim, still module-private — the
  helper API is unchanged). New tools/validate-svgimport.mjs exercises the REAL
  `parseSVG` + baked node in Node (jsdom/linkedom if installed, else a
  built-in minimal XML DOM) and accepts an optional SVG path to smoke-test a
  user file. Era: tools/era/patch-svgimport-deps.mjs.

- **2.106** Eight new nodes (302 nodes, 187 generators, 76 modifiers).
  **Scaffolding** (`scaffolding`, structural): tube-and-coupler scaffold as a
  3-D wireframe with Full / Ragged / Stairs / Pyramid skylines, braces, decks,
  guardrails, couplers, Line / Double tubes, camera yaw / pitch / perspective.
  **Fruits** (`fruits`, nature): Root Vegetables' companion, 9 kinds whole or
  halved, outline + peel Fill (Hatch / Contours / Stipple clipped to the peel
  band and around the sticker) + kind Details, produce Sticker with
  stroke-font label, Catmull-Rom `spline()` profile helper. **Cage Dipoles**
  (`cagedipole`, structural): UTR-2 fat dipoles, wires as single 4-point
  polylines alternating direction, rows / fields on poles, true camera with
  Eye height. **Duga Array** (`duga`, structural): Chernobyl-2 receiver in
  metres — two curtains of square lattice masts, cage dipoles on stand-offs,
  ladder feeds, reflector screen; View Camera / Front elevation (orthographic
  2-D). **Stripe Discs** (`stripediscs`, deform): Riley-style rotated-disc
  lens on the built-in stripes or any wired Field; analytic circle clipping,
  Grid / Random layout, six rotation modulations, `_discs()` shared by compute
  + overlay. **Ribbon Type** (`ribbontype`, textimg): monoline skeleton
  alphabet a–z swept as offset curves — mitre / bevel joins, curvature
  collapse to a pinhole, Facets 1–8, Stretch X/Y + Slant on the skeleton only,
  Asymmetry per stroke (chained strokes scale about their join, `["@",x,y]`
  pins an anchor). **Reeds in Snow** (`reedsnow`, nature): charcoal reeds —
  multi-pass weight at 0.18 mm pitch with taper, broken / fallen stalks, wind
  marks / tangles / wisps on a light pen. **Data Chart** (`datachart`,
  scientific): first data-import node — CSV / TSV / semicolon-CSV (decimal
  comma) / JSON via onFile → node.data.svg, or pasted Data; 8 chart types,
  nice 1-2-5 axes, stroke-font labels shifted (never clipped) into the margin,
  hatch fills. Validators tools/validate-<key>.mjs (88 / 118 / 54 / 77 / 74 /
  90 / 60 / 134 checks). Lessons: two params defaulting to the same pen make
  layer-based oracles ambiguous — set distinct pens in the test base; rotated
  text and marker radii must be reserved in the layout, not clipped
  afterwards; a generator whose specimen may not fit must check the body-only
  bbox before building details (Fruits went from 2.7 s to 0 ms on skipped
  sizes). Docs era: tools/era/patch-docs-eight-nodes.mjs.

- **2.107** New node **Hair Web** (`hairweb`, organic; 303 nodes, 188
  generators): thousands of hairline cubic-Bezier arcs between anchors (Grid /
  Random / Ring with weights), Bulge ± variation, S-curves, petal Loops back
  into the same anchor, Locality (distance falloff on neighbour spacing, 1 =
  neighbours only), Hubs (weight = rng^(3·hubs)), Light share on a second pen,
  strands redrawn with a smaller bow instead of clipped at the margin,
  alternating direction for pen travel. `_anchors()` shared by compute +
  overlay (points). Validator tools/validate-hairweb.mjs (59 checks):
  endpoints on anchors, loop share, straight-chord / bow oracles, locality-1
  neighbour test (either end may be the origin since strands alternate
  direction), hub unevenness, light-share fraction. Docs era:
  tools/era/patch-docs-hairweb.mjs.

- **2.108** Machine profiles phase 1 — explicit export workflow
  (docs/MUUSIA-MACHINE-PROFILES-CLAUDE-HANDOFF.md). New module
  `src/machine.js` (pure, no React): DEFAULT_MACHINE / DEFAULT_MACHINE_B moved
  here as the single source; DEFAULT_SVG_MACHINE (own small template: no
  Klipper commands, no Moonraker URL, work area unset = 0, never a 330×240
  default); `workflow: "gcode" | "svg-external"` (missing = legacy gcode);
  normalizeMachine / normalizeMachines (patch lists: valid entries kept,
  invalid skipped with per-entry messages, all-invalid → caller keeps its
  list, machineFormat > 2 rejected), readMachineFile (v1 / bare → legacy, v2,
  unsupported version rejected), writeMachineFile (v2, minApp on svg-external,
  session id stripped), assignIds / nextId (running machine-N), clampIdx,
  convertWorkflow, machineCtx, gcodeRefusal. App.jsx: every G-code route
  (normal export, Mega preview + zip, animation frames, Stack, laser jig ×4)
  goes through toGcodeGated / jigGcodeGated and returns the ;-comment refusal
  for svg-external; buttons disabled with a reason; Stack hides its G-code zip
  via new gcodeEnabled prop; DRO gets no URL; profile switch or workflow
  change clears the generated preview; patches carry machineFormat: 2; MACHINE
  SETUP has a Workflow select and an svg-external branch (manufacturer, model,
  work area with "not set", source URL, verified-on, external-program
  instructions, min app version) with all G-code sections hidden. Validator
  tools/validate-machine.mjs (62 checks: legacy identity round trip, field
  whitelist, rejects, ids, clamping, patch lists, file versions, conversion,
  ctx). Era: tools/era/patch-machine-workflow.mjs (22 anchored edits, JSX
  parse-checked). **Learn coordination (AGENTS §3/§5):** this changes
  src/App.jsx and src/stack-view.jsx, both pinned by the Learn export
  provenance — the physical-plot and svg-workflow exports and the Machine
  Setup screenshots must be recaptured against this build before the commit is
  pushed; geometry is unchanged, only provenance and the Machine Setup
  pictures move. Phase 2 (Inkscape-layer SVG per pen) is separate work.
- **2.109** Gentle profile + first-lift dwell (hardware incident 2026-10-04:
  a 0.35 mm technical-pen tip broke at job start — MECH-HANDOFF §9.3).
  Exporter: a `penDelayUp` settle dwell now follows the very first pen-up,
  before the first travel; previously `SET_SERVO` and `G0 ... F9000` were
  adjacent lines and the gantry accelerated while the servo was still lifting
  the spring-loaded pen. New template **C — Gentle (technical pen)** in
  src/machine.js: Draw F1200 / Travel F3000 / Z F300, settle 300 / 350 ms,
  startG `GENTLE_ON` + `PLOT_GO`, endG `GENTLE_OFF`. Klipper side shipped
  as the Viivain commit before this one (tools/era/patch-plot-go.mjs):
  `PLOT_GO` leaves the fixed Z block pen-up with dwell, Z to block top + 6 mm,
  10 mm/s to an apron at work (10, 0), then PLOT_HEIGHT — it REPLACES a bare
  PLOT_HEIGHT in every profile startG and is the RESUME hook;
  `GENTLE_ON/OFF` set and restore SET_VELOCITY_LIMIT (OFF also via
  `user_cancel_macro`); `block_h` 8.0 → 8.5 (tape under the block). Saved
  profiles live in patch files, so existing Viivain profiles swap PLOT_HEIGHT →
  PLOT_GO by hand. Rule: nothing lowers Z and nothing travels fast while over
  the block. Era: tools/era/patch-gentle-profile.mjs.

- **L** 2026-10-04 Learn: owner-authorized repair of export provenance after
  v2.108–2.109. Replace the whole-App checksum with explicit export-source
  scopes and the machine module; unrelated App edits and plain version bumps
  must not require recapturing an unchanged SVG. Keep artifact, patch and
  geometry checks. Actual changes to a tracked export or machine scope still
  require a fresh UI export and provenance review. Local proof remains
  `npm run check:learn` after the shared catalog/build gate (AGENTS §1).
  Announced shared-file addition: list the existing `rolldown` 1.1.4 parser
  explicitly in devDependencies for AST selectors; package scripts and the
  deployment workflow stay unchanged. Focused selector regression tests run
  through the existing `check:learn` command.
  This supersedes the legacy `reviewedChange` advice in Build / release
  routine: schema 2 requires actual recapture after a tracked export change,
  and does not accept a whole-App checksum or Help-copy exception.
  SVG recapture and machine-workflow screenshot status are recorded in
  `learn/README.md`; do not infer fresh screenshots from a passing source check.
  Both reference SVG artifacts were freshly downloaded through the v2.109
  Chrome UI at `4f39746` and are byte-for-byte unchanged. All PNGs and the
  dated G-code software check remain v2.106 evidence; current machine-workflow
  screenshots are still pending. Lesson 07 now selects the workflow explicitly
  and labels those historical images. No hardware was run.

- **W** 2026-10-04 Shared workflow: Daniel authorizes Astra node work alongside
  Learn. Replace identity-based ownership with per-task file scopes in
  `MUUSIA-WORKSTATE.json`, one writer per checkout and one release integrator.
  Both authors use the same node/visual/validation recipe and catalog → build →
  Learn gate. Claude web work starts from a manifest-backed project snapshot and
  delivers its base commit; stale copies never overwrite newer engine work.
  `tools/project-files.sh [directory]` now prepares all current app modules,
  bundled nodes, shared docs, Learn checks and existing hardware references with
  exact source paths/checksums in MUUSIA-SOURCE-SNAPSHOT.json. It does not upload.
  Proof: export to a temporary directory, verify every manifest hash and rerun
  the exporter while preserving an unrelated file. Catalog validation, build
  and Learn (18,073 checks) pass; the release gate remains unchanged. No app
  version bump or node implementation in this workflow change.

- **W / local node pilot** 2026-10-04 Astra: **Iris** (`iris`, gen/nature) on
  `codex/iris-node`, based on `3fb34aa`. Not merged to main or published; app
  version remains 2.109 until a release integrator chooses the next version.
  Seeded radial fibres, Human / Cat / Goat / Gecko-inspired pupils, Open or
  Hatched pupil, Centre rays, 1–3 actual pen layers, physical diameter and
  fit/exact sizing. A3 fits a 277 mm iris with 10 mm margins; 420 mm needs a
  larger sheet. No engine/helper/exporter changes. 302 node files / 304 total,
  189 generators including hidden ones. Node imported with Node ⇣ in the real
  app, then baked, lab source removed and fresh-load built-in checked.
  `tools/validate-iris.mjs`: 181 checks with real helpers, including determinism,
  numerical wire extremes, shape/bounds/budget invariants, pupil clearance,
  Style behavior and colour changes preserving geometry. Default A3:
  1,389 paths / 80,637 points, about 98 m of drawing, ~9 ms compute locally.
  Help has Iris · A3 study and Iris · 420 mm examples. Catalog, source bundle,
  tags and node reference updated. `tools/render-iris.mjs [directory]` creates
  six reproducible SVG/patch studies and a local review gallery; these generated
  SVGs are artwork, not browser-export provenance. Animal forms are stylised;
  the Gecko slit is continuous, unlike fully constricted separate apertures.
  Actual browser SVG output: Cat, A3, 2,533 paths, separate pens 0/4/6.
  G-code software check on A4 in default 330 × 240 mm profile: finite output,
  pen-change pauses for 4/6, no bounds warning. A3 correctly warns against that
  smaller profile. No physical plot or device connection. Local QA artifacts:
  `/tmp/muusia-iris-qa/verification.json`; gallery and real UI capture:
  `/tmp/muusia-iris-pilot/`. Catalog → build → Learn gate passes (18,073 Learn
  checks); all 12 Help examples pass structural validation. Existing Learn
  content and reference exports unchanged. Next: Daniel's visual review, then
  release integration/version bump and a dedicated Iris Learn lesson/captures.

- **W / local node pilot** 2026-10-04 Iris colour extension, on Daniel's request:
  add Four pens, Five pens and Six pens to Colour mode. Independently selectable
  Midtone, Outer and Highlight pens interleave through the existing fibres.
  All six modes preserve geometry; the three original modes were compared with
  the `96eeeac` source across all four species (12 byte-identical outputs).
  New Help example Iris · Six colours and a seventh gallery study use pens
  0/4/1/6/5/10 (black/orange/blue/teal/purple/ochre). Node reference, search
  catalog and generated source bundle updated. No engine or exporter changes.
  `validate-iris`: 244 checks, including six-pen species/centre rays, individual
  pen choices, shared inks, missing new parameters and extreme budgets.
  All 13 Help examples pass. Catalog → build → Learn passes (18,073 checks).
  Fresh browser A3 SVG: 3,037 paths, six separate pen groups; A4 G-code in the
  default 330 × 240 mm profile: five pen-change pauses, finite coordinates,
  no bounds warning. Actual export text and UI capture retained locally in
  `/tmp/muusia-iris-six-qa/`. This continues the unpublished `codex/iris-node`
  pilot at app version 2.109; no hardware was run.

- **2.110** 2026-10-04 Astra release integration, authorized by Daniel: promote
  the Iris pilot (`96eeeac`, `17cec53`) to the built-in main release. This
  supersedes the local-only status of the two pilot entries above. Iris supports
  one to six independently selected pens, Human / Cat / Goat / Gecko-inspired
  pupils, open or hatched pupils, centre rays, seeded fibres and physical-size
  controls. Help includes Iris · Six colours, Iris · A3 study and Iris · 420 mm.
  302 node files / 304 total built-ins. APP_VERSION 2.109 → 2.110 is the only
  additional engine-file change; machine profiles and export behavior stay as
  previously verified. Regenerated the source bundle, catalog and Learn outputs;
  the study gallery now links to public Muusia and requires v2.110 or later.
  Release checks: 244 Iris checks, all 13 Help examples, catalog validation,
  production build and 18,073 Learn checks pass. The existing reference SVGs
  pass scoped provenance without recapture. Real six-pen browser exports were
  checked in the pilot as documented above; no hardware was run. Next: a dedicated
  Iris Learn lesson and real screenshots. Refresh Claude's project snapshot from
  the final main commit, then verify its manifest; Pages publication is verified
  against that exact pushed commit by the integrating session.

- **W / local node batch** 2026-10-04 Astra: **Coral** (`coral`, gen/nature)
  is ready for Daniel's visual review on `codex/coral-node-batch`, based on
  `e81eff14f8c1b3d718737b741367b827bcba80b5`. Daniel requested several nodes
  before the next commit/push: this is the first, still uncommitted and unpublished.
  APP_VERSION remains 2.110; bump once when the complete batch is integrated.
  Brain coral and Cells use a seeded Gray–Scott field; Radial coral uses warped
  radial waves with a textured centre. Closed marching-squares contours have
  exact edge stitching, a saddle decider and smoothed corners. Controls cover
  density, growth, ridge width, edge texture, 1–4 actual contour bands, 1–6 pens
  by whole contour or average radius, mm diameter, fit/exact sizing and placement.
  A3 with 10 mm margins fits a 277 mm bounding circle. A one-entry field cache
  avoids resimulation for pen/size/width/band changes; new fields can take a few
  seconds, particularly at high Density/Growth. 112,000-point pre-Style budget.
  Prototype imported through Node ⇣, baked with bake.mjs, matched to the source,
  and lab copy removed; fresh built-in Help examples and actual Focus preview
  checked. No engine/helper/exporter changes. Help includes Coral · Brain study
  and Coral · Radial colours. Catalog/tags/node reference/source bundle updated;
  303 node files / 305 total built-ins. `tools/render-coral.mjs` generates six
  reproducible A3 studies and editable patches; local gallery at port 5188.
  Validation: 178 Coral checks with real helpers; all 15 Help examples; catalog,
  production build and all 18,073 Learn checks pass. Existing Learn reference
  SVGs retain their valid scoped provenance. Actual final six-pen browser SVG:
  A3 420 × 297 mm, 167 closed paths / 29,720 points in six pen groups, all
  coordinates match node output within SVG's 0.005 mm rounding. SHA-256
  `6df9cd990826851233c5ba3b33ee29d00a51b583f1133caba430cb070d4ffa04`.
  Actual A4 297 × 210 mm G-code in the 330 × 240 mm Servo Z profile, route
  optimization off: 30,586 lines, 167 pen-downs, five pen-change pauses, finite
  in-bounds motion, all XY travels with the pen up, no bounds warning. SHA-256
  `eeb5eb28035c7eb510fba655202426b8595890b9d0e22a80c5fbc5610a5770c3`.
  Local export files, source-hash manifest and UI capture are in
  `/tmp/muusia-coral-qa/`; review drawings in `/tmp/muusia-coral-pilot/`.
  No hardware was run. Next: Daniel's next node in this batch, then a single
  release integration, shared gate, commit/push and Claude project refresh.
  Keep the work-state claim until batch integration; Claude's uploaded snapshot
  still describes the released e81eff1 state, not this local work.

- **W / local node batch** 2026-10-04 Astra: extend the existing **Image** node
  (`image`), as Daniel requested, rather than adding another image-import node.
  Same uncommitted `codex/coral-node-batch` based on e81eff1; Coral is retained,
  APP_VERSION stays 2.110, total remains 305. New Render choices: Organic dots,
  Short strokes and Cross stitches. Organic dots offers Outline / Spiral fill /
  Concentric rings, seeded jitter and neighbour-aware circle spacing. Strokes
  follow a local image structure tensor, seeded flow or a fixed angle; shadow
  passes add parallel strokes, and cross stitches add the perpendicular family.
  New modes select 1–6 pens using nearest actual Pens colours or light-to-dark
  tone bands; grayscale-only old image data falls back to tone bands. Colour
  changes preserve geometry. Work/point limits distribute reduced detail across
  the whole fitted image, never truncate at one row. Dense filled work can thin
  noticeably; increase spacing, or start with the A4 Help presets.
  `imageMax: 640` uses the existing RGB intake seam; no engine/helper/exporter
  changes. Confirmed a real Choose image import, Save and reload: 640 × 640
  pixels, 409,600 grayscale values and 1,228,800 RGB values from the repository's
  existing portrait fixture. Earlier saved images keep their stored resolution
  until reloaded. The five earlier modes are byte-identical on a frozen baseline
  fixture; the original Trace Image alias sweep still passes. Mode-specific
  controls hide irrelevant fields. Baked the existing key through the lab/HMR
  route and deleted the verified lab copy; did not import a duplicate built-in.
  Added two Help templates (choose your own photo) and `tools/render-image-art.mjs`
  for six reproducible studies/patches from decoded image data. Local review is
  at port 5189; studies use the real browser-decoded photo, A4, 12 mm margins.
  Checked actual Focus views for dots, short strokes and colours. Node docs,
  search catalog and source bundle updated. Learn's first build correctly stopped
  at `image.levels: conditional field needs an explicit explanation`; added
  node-scoped visibility notes and updated the existing Image guide. Refreshed
  its real Scanline wave screenshot at default 1280 × 720, with per-capture
  v2.110/date/working-tree hash metadata. Existing Learn geometry is unchanged.
  Validation: 1,516 new Image assertions, original Image/Trace oracles, all 17
  Help templates, catalog and application build pass. Rebuilt Learn after its
  content/capture updates: all 18,105 checks pass, including both unchanged
  reference-export provenances. Browser six-ink dot SVG: A4 portrait, 4,870 paths,
  86,580 points, six pen groups; every point matches node output within 0.005 mm.
  SHA-256 `cd71c46eeb11ee75200338d0db8c58045714836618beede490310a02bc4d3190`.
  Browser G-code: A4 landscape within the 330 × 240 mm Servo Z profile, route
  optimization off, 106,091 lines, 4,870 drawing paths and five pen-change pauses;
  every point matches the wide-canvas node output within 0.005 mm, finite motion,
  all rapid XY moves pen-up, finishes pen-up, no bounds warning. SHA-256
  `2e9df76fbfc5d1e9efc9ce06bd77bbf3cde2fecb54d363472abc5349958220fa`.
  Evidence/manifest in `/tmp/muusia-image-qa/`, gallery `/tmp/muusia-image-art/`.
  No hardware run. No commit, push, publication or Claude upload in this turn.
  Next: Daniel reviews this second batch item or supplies the next one; integrate
  the final batch once, rerun the shared release gate, then refresh Claude.

- **W / local Image square extension** 2026-10-04 Astra: Daniel's staggered-square
  reference adds **Square weave** to the existing Image Render menu. Darkness
  controls square area; Square layout selects Staggered or aligned Grid. Jitter
  0 gives regular rows. Square fill offers Outline, a continuous serpentine Hatch
  fill, or Woven fill alternating horizontal/vertical hatches. Centreline bounds
  stay separate even at maximum jitter; physical ink coverage depends on pen
  width. The existing 1–6 pens, Source colours / Tone bands and point budget apply.
  No new node, engine or export contract. Lab/bake verified and lab copy removed.
  Added Image · Square weave in Help, English node/Learn controls and two review
  studies at `http://127.0.0.1:5189/#squares` (eight studies total). Existing Image
  Scanline wave capture still records its actual earlier source hash; it was not
  relabelled as a new screenshot, and its shown control layout is unchanged.
  Validation: 2,338 Image assertions including square area, staggering, bounds,
  hatch pitch, non-overlap, colour geometry and the byte-identical previous eight
  render modes; Image/Trace legacy oracles, all 18 Help examples, catalog, build
  and all 18,109 Learn checks pass. Real browser fresh load, Outline/Grid change
  and six-colour Woven fill checked. Browser SVG: 210 × 297 mm, 2,005 paths,
  41,053 points, six ink groups, every point within 0.005 mm of node output;
  SHA-256 `31da66c57f99414c11fce22e9c7f23d323dfdde36606f99c2f45ca36d2a638c2`.
  Browser G-code: A4 wide, 49,104 lines, 2,005 drawing paths, five pen changes,
  all XY rapids pen-up, ends pen-up, no bounds warning, point match within
  0.005 mm; SHA-256
  `af30f7232ba1691a27d6e646cfc394417b41e16a57783d5f5bbde4bfe03d5471`.
  Evidence: `/tmp/muusia-image-square-qa/verification.json`, both browser exports
  and actual UI capture. No hardware run. Same local `codex/coral-node-batch`,
  base e81eff1 and APP_VERSION 2.110; no commit/push/publication/Claude upload.
  Next: finish Daniel's node batch, integrate/version once, run the release gate
  and refresh Claude's project after the resulting commit.

- **W / local Image Drawing input** 2026-10-05 Astra: appended a blue **Drawing**
  Paths input to Image (port 1); Style stays at port 0, preserving old patch wires.
  Source Auto uses a connected drawing, otherwise the stored image; Image (file)
  and Drawing (wired) explicitly select either source. Empty connected drawings
  never fall back to stale photos. All nine render modes use this source seam.
  Pure node-local rasterisation, no DOM or engine/export changes: clipped round
  strokes with adjustable Drawing stroke mm, optional even-odd closed fills per
  source pen (including nested holes), source RGB from actual Pens, no pen-up
  connectors, original canvas placement inside the margin. Output Style remains
  separate. Dense drawings reduce the full raster from 640 toward 96 px rather
  than truncating source paths; the overlay uses the same adaptive fit. Very fine
  drawing details can disappear: increase Drawing stroke mm or reduce mark spacing.
  Added Image · Drawing to blocks Help example and two wired studies to the existing
  gallery (`http://127.0.0.1:5189/#drawing-blocks`, ten studies total). Verified the
  actual blue-wire drag from Lissajous into Drawing; output changed from 0 to 2,063
  paths, and changing source Freq X 3 → 5 changed it to 2,802, then restored it.
  Verified explicit Image (file) with no photo gives 0 and Auto restores the wire.
  Source-free old photo modes are byte-identical, including the prior Square weave.
  Validation: 93 Drawing-input assertions, 2,339 art/legacy assertions, Image/Trace
  oracles and all 19 Help examples. Catalog, app build and all 18,114 Learn checks
  pass. Image guide/conditional controls and actual 844 × 818 Focus PNG refreshed
  on 2026-10-05, recorded local source hash, unchanged Scanline wave geometry.
  Browser wired SVG: A4 wide, 2,063 paths / 31,669 points on Pen 0, all coordinates
  match the real graph within 0.005 mm; SHA-256
  `96386f84cc0cb7a724873dc848a4f410b3f135a72316824443ed1eb084929a5e`.
  Browser G-code: 39,937 lines, 2,063 drawing paths, 2,064 pen-up XY travels,
  ends pen-up, no bounds warnings, point match within 0.005 mm; SHA-256
  `d1a4b7c422b0f0f77233275ea24e3aa1bdf5640b094acf4c7e857751032ba7bd`.
  Evidence and current source hashes in `/tmp/muusia-image-input-qa/verification.json`.
  No hardware run. Same uncommitted `codex/coral-node-batch`, base e81eff1,
  APP_VERSION 2.110. No push/publication/Claude upload; finish Daniel's batch,
  integrate/version once, rerun release gate and refresh Claude after commit.

- **W / local Concrete Poetry motion** 2026-10-05 Astra: extended the existing
  `concrete` node, retaining its key, Region/Style ports and all four legacy
  layouts with byte-identical Motion Off output. Added Columns (1–4 columns,
  alternating outer anchors, left/centre alignment, `|` row phrases) and twelve
  real-geometry motions: Row squeeze, Word collapse, Wave, Breathing, Accordion,
  Row slide, Ripple, Orbit, Vortex, Swarm, Letter flip and Typewriter. Word collapse
  reflows an ordered subsequence such as THURSDAY 1 OCTOBER 2026 → THU 1 OCT 26;
  removed letters shrink away. Non-subsequence targets use whole-row compression.
  Timeline reads ctx.frameIdx / ctx.frameCount directly, Phase input is manual or
  wired, integer Cycles loops without a seam, lags distribute the movement, and
  Swarm is seeded. Margin clipping splits strokes without drawing connectors.
  Point budget is 112,000 before Style; dense/long compositions adapt size and
  retain a fixed glyph subset across frames. Region sets initial placement;
  moving letters may leave its outline. Single-stroke uppercase font retained.
  Added Poetry · Living columns / Living waves Help examples, animation/text tags,
  full node docs, catalog/source regeneration, and two copy-only corrections in
  App.jsx explaining built-in Timeline motion (no engine/export logic changed).
  Local review gallery: `http://127.0.0.1:5190/`, generated by
  `tools/render-concrete-motion.mjs`: 12 modes × 32 genuine computed SVG frames,
  play/pause/scrub and editable patches. Not fabricated screenshots or export proof.
  Validation: 831 focused assertions using actual helpers, all 5 layouts × 12
  modes, frozen legacy hashes, deterministic seeds, period/Phase equivalence,
  clipping, subsequence reflow, dense/long text limits and real Style input;
  21 Help examples; catalog, app build and 18,114 Learn checks pass. Lab source
  baked, body equality verified, graduated copy removed. Real browser fresh Help
  load, Play advancing at 36 frames, Focus and Phase 0.25 checked. Browser SVGs
  at frame indices 0 / 9: A4 portrait, 3,360 / 3,400 paths and 15,704 / 15,900
  points; every coordinate matches the node within 0.005 mm. Phase 0.25 SVG is
  byte-identical to Timeline frame 9/36. Capture SHA-256s:
  `0370400aeaa521f38f2167650838f108c1ab4e0eebf46d65f182277371f6df18`
  and `fe9c8a261c826cfcc43009beb7c13ea8abb14e07893706f2a47615365a4f65e1`.
  Evidence: `/tmp/muusia-poetry-qa/` exports, verification and actual UI JPEG.
  Multi-file download and hardware plotting were not exercised in this task.
  Still local `codex/coral-node-batch`, base e81eff1, APP_VERSION 2.110; no
  commit/push/publication/Claude upload. Finish Daniel's node batch, integrate
  and version once, rerun the release gate and refresh Claude after commit.

- **W / local Concrete Poetry Shift** 2026-10-05 Astra: on Daniel's follow-up,
  added **Shift** as the thirteenth motion in the existing `concrete` node.
  It permutes letters between fixed, uniformly spaced cells: **Rows**, **Columns**
  or seeded **Shuffle**. Every destination gets one letter; order changes in whole
  letter steps, with no disappearing-letter transition. Use Fill region for a
  full text field. Spaces, `|` and unsupported glyphs are omitted in Shift only;
  narrow letters are centred in their cells. Row lag applies to Rows, Amount is
  hidden for Shift. The stable glyph budget reserves the largest glyph cost per
  cell so changing letters cannot change the selected cells. Very dense text
  still follows the documented adaptive-size / fixed-subset limit.
  Added **Poetry · Shift field** to Help (22 examples total), expanded the local
  motion gallery to 13 × 32 computed frames, updated node docs and regenerated
  catalog/source bundle. Baked body equality checked, graduated lab removed.
  Validation: 1,139 focused assertions, including analytic row/column order,
  per-frame occupancy and letter-inventory conservation, seeded shuffle,
  periodicity, whitespace handling, A3 budget, all 5 layouts × 13 motions and
  frozen legacy output. Catalog, build and 18,114 Learn checks pass.
  Actual browser: fresh Help load, Play advancing at 36 frames, all three Shift
  patterns and Focus checked. Actual SVG exports at frame indices 0 / 9 are A4
  portrait, 2,289 / 2,276 paths, 10,028 / 10,024 points; all coordinates match the
  baked node within export rounding (0.005 mm). SHA-256s:
  `7e3feed95e3f2a2e689371e23c0c5c4208e378d910e54cbda2f8ce25fb7f1f94`
  and `fff305927133317e1b52e27651bd65633dc03b1d4dfe4aaa3a4981c405c1836d`.
  Evidence and source hashes: `/tmp/muusia-poetry-shift-qa/verification.json`;
  captures and actual Focus JPEG in the same directory. Gallery remains
  `http://127.0.0.1:5190/`, app `http://127.0.0.1:5186/`.
  Same uncommitted node batch, base e81eff1, APP_VERSION 2.110. No release or
  Claude upload yet; integrate/version and refresh Claude after the batch commit.

- **W / local Concrete Poetry Zoom** 2026-10-05 Astra: added **Zoom** as the
  fourteenth motion on Daniel's request: one N grows into a large N built from
  additional small Ns, keeping each small letter's physical size unchanged.
  Every character in a phrase uses copies of itself. Zoom uses a centred text
  block, spaces separate words, `|` starts a line; the existing Layout controls
  are hidden for this motion. **Max rows**, **Cell spacing ×**, and **Zoom cycle**
  control the cell grid and direction. **In & out** returns to one letter;
  **Zoom in/out** restart at their cycle boundary. Growth is in whole-cell steps.
  Timeline / Phase / Cycles work with the existing animation engine. Region
  centres the block and admits stamp centres inside it; page clipping remains
  optional. No glyph scaling, DOM, raster source or engine changes. Stroke-grid
  cells are deduplicated at joints; a 112,000-point reserve and bounded sampling
  stop extreme jobs without enlarging their small letters.
  Added **Poetry · Zoom letter / Zoom word** Help examples (24 total), updated
  docs/catalog/source bundle and the local gallery (14 motions × 32 frames).
  Validation: 1,581 focused assertions include fixed-size emitted N geometry,
  count growth, complete large-N rails/diagonal, O counter, no duplicate cells,
  words/lines, cycle directions, Region/Style, budget, input purity, all earlier
  motions and legacy hashes. Fresh browser Help load, 48-frame Play, both examples,
  all cycle controls and manual Phase checked. Actual SVG frame 0 / 24 captures:
  A4 portrait, 1 / 105 paths, 4 / 420 points; all coordinates match the built-in
  node within 0.005 mm. SHA-256s:
  `335c8d76e69b59d4767a120a3b15a539003245c8b09a2ab6928ef2ac310f151a`
  and `471c8348964cdeaaa75798df7765bd71d0b75e5bdbc58e4126ba89fafed1f53b`.
  Evidence, current source hashes and actual UI captures are in
  `/tmp/muusia-poetry-zoom-qa/`. Catalog, build and 18,114 Learn checks pass.
  Lab/built-in equality verified and graduated lab removed. Same local batch,
  base e81eff1, APP_VERSION 2.110; no commit/push/publication/Claude upload yet.
  Integrate/version once at the end of Daniel's batch and refresh Claude then.

- **W / local Ribbon Angular** 2026-10-05 Astra: extended the existing `ribbon`
  node on Daniel's sharp, multicolour ribbon reference. Kept Woven Ribbon separate:
  its lattice-based over/under gaps are a different tool from Ribbon's overprinted
  parallel bands. No third node or combined mega-node was added. **Shape Angular**
  offers seeded **Free folds**, regular **Zigzag**, and a closed **Star** route;
  straight segments meet at exact offset mitres or **Bevel** corners. **Corner
  limit** bevels excessive mitres, **Turns / Star points / Rotate** shape the
  route. **Angular fill** Lines uses individual filaments; **Stripes** uses real
  parallel strokes at **Pen pitch mm**, with **Stripe gap mm** between colour
  bands. **Colours** selects up to six explicit pens and also colours the existing
  Line/Ring filaments without changing their geometry. Original defaults and
  missing new fields preserve the old one-pen results exactly.
  Angular fits the full outer envelope within Margin, uniformly shrinking only
  if needed; width and pitch shrink together. Dense bands coarsen pitch under
  the point budget. Preview/export colours are opaque; real ink mixing depends
  on the pens/paper. Crossings intentionally keep both strokes, without weave
  occlusion. Existing Style port index 0 and node key retained; no engine edits.
  Added three Help examples: **Ribbon · Sharp stripes / Sharp zigzag / Star loop**
  (27 total examples), docs/tags and generated catalog/source. Six local review
  studies with editable patches: `http://127.0.0.1:5191/`, generated by
  `tools/render-ribbon-angular.mjs`; these are computed review artwork, not export
  evidence. App remains `http://127.0.0.1:5186/`.
  Validation: 352 focused assertions cover analytic offsets/closure, capped
  corners, all layouts/fills/joins and 1–6 pens, seeds, rotation, full envelope
  bounds, extreme budgets, Style and frozen Line/Ring hashes. Existing Ribbon
  validator and all 27 examples pass. Fresh real-app Help load, shape/layout/
  corner/fill controls and Focus checked. Browser SVG: A3 portrait, six matching
  pen groups, 92 paths / 1,288 points; SHA-256
  `1f82257372abd564d6d843d531e2bd8bb14b9570bdbb199c72aa47957d757d66`.
  The current machine profile is 330 × 240 mm: A3 G-code correctly warned of
  out-of-bounds moves. Recaptured the G-code verification at A4 landscape:
  92 paths / 1,012 points, six pens, five pen-change pauses, all travel pen-up,
  ending pen-up, no bounds warnings; SHA-256
  `7e73ebf85fbdb3c2138989e84e5e7a6f6104adc26edb57763e7e1f4afcc1f582`.
  Both verified exports match actual node coordinates within 0.005 mm. No
  hardware run or machine-setting change. Evidence/source hashes and screenshots:
  `/tmp/muusia-ribbon-qa/verification.json`. Catalog, build and 18,114 Learn checks
  pass. Lab body equality checked and graduated copy removed. Same uncommitted
  `codex/coral-node-batch`, base e81eff1, APP_VERSION 2.110. Finish the node batch,
  integrate/version once, then commit/push and refresh Claude under Daniel's scope.

- **W / local Ribbon palette** 2026-10-05 Astra: Daniel requested colours
  distinct from the reference. Ribbon's three Help examples and six local gallery
  studies now use Purple, Magenta, Gray, Teal, Green and Black (five in Star;
  the monochrome study stays Black). New node extra-pen defaults use the same
  colour family; the original one-pen Black default and saved pen choices remain.
  No geometry or global pen palette changes. Rebuilt gallery patches/SVGs and
  source bundle, checked the gallery visually, and passed 352 Ribbon assertions,
  all 27 Help examples, catalog/build and 18,114 Learn checks. The browser export
  hashes in the previous entry describe the earlier palette; no new machine
  export or hardware run was needed for this colour-only update. Still local on
  `codex/coral-node-batch`; include with the pending batch integration.

- **W / local Ribbon No crossings** 2026-10-05 Astra: added Angular layout
  **No crossings**, a deterministic seeded route that rejects collisions of the
  complete padded band, including its corner envelope. **Clearance mm** reserves
  space between non-adjacent spans; **Turns** is a maximum and crowded settings
  can produce a shorter route. Clearance shrinks with the width when page fitting
  is needed. The convex strip test prevents fold-backs; inner corners meet at a
  mitre, while Sharp/Bevel and Corner limit control outside joins in this layout.
  Existing layouts and legacy Line/Ring results are unchanged. Added **Ribbon ·
  No crossings** in Help (28 examples) and as the first local gallery study
  (seven studies). No new node or engine changes. Node source graduated through
  lab/bake and equality checked before deleting the lab copy.
  Validation: 496 assertions including an independent emitted-segment collision
  oracle across seeds/widths/corners, extreme crowded cases, full-band clearance,
  deterministic generation, bounds and legacy hashes; original Ribbon validator,
  all 28 Help examples, catalog/build and 18,114 Learn checks pass. Fresh app load,
  No crossings and Sharp/Bevel controls visually checked. Actual browser exports:
  A3 SVG 92 paths / 1,058 points, six pen groups, SHA-256
  `e2cfbfbffded3f8f55f4fed345f1e14f0c8df9e2dfb36ce7664d21806b276c91`;
  A4 landscape G-code 92 paths / 828 points, five pen-change pauses, all travel
  pen-up, ends pen-up, no bounds warnings, SHA-256
  `8510d5bc4315cc24e50b323ccef6ce50447bc5dfa59f6e57cd68d0b0f54381f2`.
  Both match actual node coordinates within 0.005 mm. Evidence/source hashes and
  app screenshot: `/tmp/muusia-ribbon-no-crossings-qa/`. No hardware run.
  Same local uncommitted batch on `codex/coral-node-batch`, APP_VERSION 2.110.

- **W / local Ribbon open turns** 2026-10-05 Astra: Daniel requested that
  No crossings need not turn inward. The route now starts near an edge, seeks
  open space with shorter spans, mixes left/right bends and limits repeated
  same-side turns and accumulated winding. The A3 example retains nine turns
  in an open meandering composition. Full-band clearance still applies. Added
  absolute corner-tangent reservations: tight opposite turns must leave enough
  span for the outside bevel and the next inside join. No new node/control or
  engine edit. Help/gallery copy and generated source/catalog updated.
  Validation: 760 Ribbon assertions (including mixed turn signs, bounded winding,
  collision/clearance and tight-corner regressions), legacy Ribbon checks, all
  28 examples and catalog/build/Learn pass. Fresh Muusia load and Focus checked.
  New browser SVG A3: 92 paths / 1,012 points, six pens, SHA-256
  `84330e2a2d74c8e601ec7baaf10efcc2ed20da2d6ee922313bb7174a7732c5eb`;
  G-code A4 landscape: 92 paths / 920 points, five pen changes, no bounds warnings,
  travel/ending pen-up, SHA-256
  `567ba119f74a2ef890a5b173c77584db377481533ca78f04c240257a6667610d`.
  Both match current node coordinates within 0.005 mm. Evidence and screenshot:
  `/tmp/muusia-ribbon-open-turns-qa/`. Previous No crossings captures describe the
  superseded inward-prone route. Lab/baked equality verified; lab removed.
  Same local uncommitted batch, no hardware run or publication.

- **W / Arc Mounds and completed node batch** 2026-10-05 Astra: added
  **Arc Mounds** (`arc_mounds`, gen/organic), Daniel's final node in this batch.
  Rounded overlapping bodies contain only curved pen paths, with analytic
  segment/ellipse foreground clipping and no opaque fills. Field and Single,
  physical width, fullness, overlap, seeded variation, arc flow/tilt, pitch,
  optional silhouette and 1–6 whole-body pens. Daniel's follow-up requested
  stronger size modulation and more sensual forms: **Size contrast** now spans
  small and large bodies; **Body curves / Curve scale mm** add soft asymmetry,
  fuller lobes and narrower waists through two boundary-pinned invertible shears.
  The warp preserves depth ordering and page bounds. Dense settings regenerate
  with coarser pitch/sampling for a full-page 110,000-point pre-Style budget.
  Lab/baked equality verified before lab deletion. Three Help examples added
  (31 total); docs/tags/catalog/source updated, 304 node files / 306 built-ins,
  191 generators. Six visual studies/patches: `http://127.0.0.1:5192/` generated
  by `tools/render-arc-mounds.mjs`. Fresh built-in app/Focus checked. Default A3
  drawing: 1,589 paths / 103,259 points; cold computation about 0.2 s locally.
  Validation: 309 Arc Mounds assertions cover analytic occlusion, rotated ellipse
  and page clipping, curve continuity, bounds/budget, no filled payloads, warp
  invertibility, size contrast, pen-independent geometry and actual Style.
  Browser three-ink SVG A3 matches actual geometry within 0.005 mm, SHA-256
  `f59df635666d49b08ec9887618189d44d35d07737babf8eb6171bec8b42c0a66`.
  A4 landscape G-code: 826 paths / 52,302 points including closed returns, three
  pens / two changes, no bounds warnings, travel and ending pen-up; SHA-256
  `ad8ed1fba1cb312e0cb925f89d7613472d38925cd39b6849faf6823cac95c42d`.
  Capture verification/source hashes and screenshot: `/tmp/muusia-arc-mounds-qa/`.
  No hardware run. Final batch regressions: Coral 178, Image art 2,339 + Drawing
  input 93 + original merge/rasterise checks, Concrete Poetry 1,581, Ribbon 760
  + original Ribbon checks, 31 Help examples, catalog/build and Learn.
  Daniel authorized commit/push after the node batch: deliver on
  `codex/coral-node-batch`, based on e81eff1. This feature-branch delivery includes
  Coral, Image art/Drawing input, Concrete Poetry's 14 motions, Ribbon Angular
  with open non-crossing routes, Arc Mounds, and the Image Learn update.
  Main/Pages remain unchanged; APP_VERSION stays 2.110 until final main/release
  integration, where it should be bumped once. Refresh the local Claude snapshot
  after the commit; do not claim a web-project upload. A later integrator should
  fetch current main, recheck the shared gate and refresh/upload Claude's project
  after release. Historical local entries above describe earlier batch stages.

- **W / Arc Mounds — Rolls** 2026-10-05 Astra: Daniel asked to retain the
  existing forms and add a more elongated option. **Form → Rolls** adds long,
  round-ended tubes with transverse ribs to the same node; **Soft bodies** is
  still the default, including patches without the new parameter. Original
  Field/Single hashes are frozen in the validator and unchanged. Rolls projects
  a capped cylinder, clips hidden strokes against exact capsule silhouettes,
  then applies the existing invertible body warp. Field/Single, size contrast,
  fullness, curve controls, 1–6 pens and Style all work in the new form.
  **Arc Mounds · Rolls** is Help example 4 (32 examples total); gallery study 2
  at `http://127.0.0.1:5192/#rolls`. Existing six studies remain unchanged.
  A3 example: 1,263 paths / 72,197 points. Lab/baked equality verified and lab
  removed. 451 Arc Mounds checks, 32 examples, catalog, build and 18,114 Learn
  checks passed. Fresh app: Field, Single and Focus inspected. Actual browser
  SVG A3 and G-code A4 landscape match current node coordinates within 0.005 mm;
  capture evidence/source hashes: `/tmp/muusia-arc-rolls-qa/`. SVG SHA-256:
  `e3ed83d63874789eb51e41ca78ef45957ee6083e4887f229cfe813314dfbdb9e`.
  G-code: 885 paths / 54,943 points including closed returns, no bounds warnings,
  travel/ending pen-up; SHA-256
  `ad3f216c7eea467a67f80b65455e17a9659391c5e29244f1a442b1f9c30e96e5`.
  No hardware run. This is a local follow-up to batch commit `3401f39` on
  `codex/coral-node-batch`; main/Pages and APP_VERSION 2.110 remain unchanged.
  **Delivery blocker:** automatic approval review rejected the earlier GitHub
  push as insufficiently explicit authorization for that repository/payload.
  An explicit permission question is pending; do not retry the push until
  Daniel answers. Refresh the local Claude snapshot after this commit; that
  preparation is not a verified Claude web-project upload.

- **2.111** 2026-10-05 Astra release integration, explicitly authorized by
  Daniel after the final Rolls review: promote `3401f39` and `ab5e48d` from
  `codex/coral-node-batch` to `main` in `Bambi8000/Muusia`, then publish via the
  existing Pages workflow. Remote main was still `e81eff1` when fetched; no
  concurrent changes or merge conflicts. The previous push-approval blocker
  is resolved by Daniel's instruction to commit and publish the full batch.
  Release includes **Coral**, **Arc Mounds** with Soft bodies and Rolls, Image's
  Organic dots / Short strokes / Cross stitches / Square weave and blue Drawing
  input, Concrete Poetry's 14 motions including Shift and recursive glyph Zoom,
  and Ribbon Angular with mixed-turn No crossings routes. Image's Learn guide
  and actual node capture are included; the other Learn lessons are unchanged.
  304 node files / 306 total built-ins / 191 generators / 32 Help examples.
  APP_VERSION 2.110 → 2.111; no export-engine or machine-profile change in this
  integration. Regenerated source/catalog/Learn metadata and updated local
  review galleries to link to public Muusia with a v2.111 requirement.
  Focused release checks: Coral 178, Image art 2,339, Drawing input 93,
  Image merge/rasterise regressions, Concrete Poetry 1,581, Ribbon Angular 760
  plus original Ribbon checks, Arc Mounds 451 and all 32 Help examples.
  Shared catalog/build/Learn gate passed (18,114 Learn checks). Actual browser
  export evidence for this batch is recorded in the preceding entries; the
  version bump does not alter their geometry. No hardware run.
  After push, verify the Pages run for the exact release commit and the public
  v2.111 app/Learn result. Refresh the clean local Claude project snapshot;
  a local snapshot is not a verified upload to Claude's web project.

- **W** 2026-10-05 Astra — **Portrait: continuous Scribble**. Daniel asked
  for looping, one-line photo portraits in the existing Portrait node, using
  his five references as visual direction. Added **Scribble** alongside the
  six existing modes; Tonal remains the default and old compute branches are
  unchanged. New controls: Scribble density, Loop size mm, Wander and Feature
  contrast. Existing image intake, Gamma/cutoff, Detail/Quality, Focus,
  Pen width/Ink strength, Margin, Seed and one Pen apply. No Analyze face or
  new model is needed. Legacy-only controls are hidden in this mode.
  Seeded irregular partial loops follow tonal gradients and spend a residual
  ink field. Cubic connecting strokes count as deposited ink too. Exactly one
  open path for a nonblank image, empty for white/cutoff-only inputs; crossings
  over white gaps are intentional to keep continuity. Bounded search/working
  geometry and whole-route simplification keep plain output <=118k points.
  Wired dashed Style may split the line. No engine/machine/export edits.
  Added the manual/spec extension, searchable catalog paragraph/tags, Help
  **Portrait · Continuous scribble** (33 examples total) and reproducible
  `tools/portrait-scribble-preview.mjs`. Local gallery:
  `http://127.0.0.1:5193/` (Vite dependency `http://127.0.0.1:5186/`), with
  Fine thread / Loose gesture / Ink in the shadows, local photo upload,
  editable patches and computed review SVGs. Existing repository photo
  fixture used for visual QA; no reference screenshot was traced.
  Validation: **209** focused Scribble checks including lab/baked parity,
  **96** legacy Portrait checks, all 33 examples; shared catalog → build →
  **18,114 Learn checks** passed. Graduated lab file removed. Actual fresh-app
  load shows Scribble controls and a single output; imported gallery patch
  matches. Actual browser exports checked point-for-point to <=0.005 mm:
  SVG A3 **1 path / 117,574 points / 88.05 m**; G-code A4 wide **1 path /
  99,579 points**, one pen-down event, zero pen changes, no bounds warnings,
  final pen up. A4 was used for G-code to fit the existing 330 × 240 machine;
  no hardware run. Evidence, full captured files and source hashes:
  `/tmp/muusia-portrait-scribble-qa/verification.json`.
  SVG SHA-256 `eac1d6b326686ec7817948f1e67716742facc8fc13352ba8d4ab2cc913f813e1`;
  G-code `0368f3147e29fb6f330c686121bc0d3bca5707eb21a537067618d152597284c6`.
  **Local, uncommitted review** on `codex/portrait-continuous-scribble`, base
  `34e8fcc7c560cc5e797ab89bfe47b6daae6c39dd`; APP_VERSION/main/Pages stay at
  v2.111. Review likeness with Daniel's own cropped photo next. On authorized
  integration, bump the release once, remove the ready claim, run the gates
  and refresh Claude's project after commit. Claude currently has the clean
  v2.111 snapshot; this uncommitted feature has not been uploaded there.

- **W** 2026-10-05 Astra — **Latest nodes and pen-change homing audit**.
  Added **Latest nodes** to the toolbar and **Shift+N** to the keyboard/Help
  lists. The searchable quick-add list contains all selectable nodes, ordered
  by the latest node-source update; dates include improvements to existing
  nodes. Arrow keys browse, Enter adds, Escape closes. Normal N/category/
  favorites menus keep their previous sorting. Unknown custom-node dates sort
  after recorded built-ins. Hidden/internal node definitions remain hidden.
  `tools/make-node-recency.mjs` records Git history plus local source updates
  in `src/defs/node-recency-data.js`; unchanged source hashes preserve their dates.
  Run it after future node edits. `validate-catalog` rejects stale/missing
  metadata, so the list cannot silently miss new node changes. Source history
  begins with the repository import for older nodes, not their invention date.
  Daniel confirmed **Viivain / Klipper + M0**. A read-only Moonraker config
  query on 2026-10-05 verified the actual running configuration: M0 lifts the
  pen, PAUSE_BASE saves the position, PLOT_START executes G28 and sets up the
  block/paper origin; the RESUME hook is PLOT_GO. Thus pen changes already
  re-home. Added this explanation beside Pause command in Machine Setup;
  **no extra G28, exporter change, profile migration or firmware edit**.
  The app text explicitly describes the supplied Viivain configuration,
  rather than claiming every machine's M0 does this. Drift is not diagnosed:
  homing before seating cannot prevent movement during seating or drift later
  within a long colour layer. No movement, printer command or restart issued.
  Validation: recency checks cover all **304** source definitions; real browser
  shows **302** selectable nodes, Portrait/Arc Mounds/latest batch first,
  search preserves recency, arrows/Enter add, empty results and Escape work,
  Shift+N works and typing in a project-name field does not open the menu.
  Actual exporter function checked with 1/2/6 pens: 0/1/5 M0 changes, each
  preceded by pen-up and settle; Travel Stop Pen change also emits M0.
  Shared catalog → build → **18,114 Learn checks** passed, including both
  unchanged reference-export provenance checks; no recapture was required.
  **Local, uncommitted**, sequential with Portrait on
  `codex/portrait-continuous-scribble`, base
  `34e8fcc7c560cc5e797ab89bfe47b6daae6c39dd`. APP_VERSION stays 2.111.
  On authorized integration, bump once for the whole release, remove ready
  claims and refresh Claude's project snapshot after the commit.

- **W** 2026-10-05 Astra — **Colour Scribble**. New `colour_scribble`
  generator in Organic & Flow, inspired by Daniel's four coloured-hatching
  references. Compositions **Knot / Burst / River / Islands** place bundles
  of parallel pen gestures; **Hatching / Arcs / Zigzags / Mixed** chooses
  their shape. Controls cover bundle count and line density, physical length
  and width, spread, size variation, disorder, curvature, wandering threads,
  rotation/centre, margin, seed and **1–6 independent pens**. Colour changes
  preserve every geometric point; all marks are open, unfilled vector paths.
  Per-bundle seeded random streams isolate placement from density/pen changes.
  Segment clipping respects the page margin without artificial boundary
  strokes. Sampling is budgeted across the whole composition (base output
  <110k points before Style); malformed numeric wires are bounded. Standard
  Style input and preview region/centre guides. No app/engine/export change.
  Four A3 landscape Help examples added (**37 total**), reference/tags,
  generated source/catalog/recency refreshed (**305 node files / 307 total
  definitions / 192 generators**). `tools/render-colour-scribble.mjs` creates
  four computed SVGs, editable patches and a local gallery at
  `http://127.0.0.1:5194/`. These review SVGs are separate from browser capture
  evidence. Graduated lab file removed after parity verification.
  Validation: **315** focused checks including lab/baked parity (**314** with
  the graduated lab removed); determinism, all 16 composition/gesture pairs,
  clipping, bounds, malformed/extreme parameters, style, colour invariance,
  source recency and all 37 examples passed. Fresh browser load, Help example,
  node selection, composition/gesture controls and Latest nodes verified;
  no browser console errors. Catalog → build → **18,114 Learn checks** passed.
  Actual browser SVG: A3 420×297, **1,455 paths / 29,692 points / six pen
  groups**. Actual G-code: A4 297×210 (fits the 330×240 default test profile),
  **1,455 paths / 29,618 points / five M0 pen changes**, no bounds warning.
  Both compared point-for-point with the node output, max error <0.005 mm;
  route optimisation was off. No hardware run. Files, hashes and source
  provenance: `/tmp/muusia-colour-scribble-qa/verification.json`.
  SVG SHA-256 `ed07753594c8ffee7259bae6d426748e105494f9d150e42999fec75281e7d587`;
  G-code `35235333f5e643f27a9b8ecd51ac16749a123803570b00268fbb1c6a7380d0e1`.
  **Local, uncommitted**, alongside Portrait and Latest nodes on
  `codex/portrait-continuous-scribble`, base
  `34e8fcc7c560cc5e797ab89bfe47b6daae6c39dd`. Version remains 2.111 until the
  final authorized release. Refresh Claude after integration, not from an
  unlabeled dirty tree.

- **2.112** 2026-10-05 Astra release integration, authorized by Daniel's
  “julkaise”. Integrates the three accepted W2026-10-05 changes above:
  Portrait's continuous **Scribble** mode, **Latest nodes** (Shift+N), and
  **Colour Scribble** (Knot / Burst / River / Islands; four gestures; 1–6 pens).
  Help contains 37 examples; the catalog contains 307 definitions from 305 node
  files. Existing Portrait modes remain compatible. Machine Setup explains the
  supplied Viivain M0 → PLOT_START → G28 behaviour; no exporter, machine profile
  or firmware change, and no physical homing/plot test was performed.
  Release prep renames generated recency metadata to
  `src/defs/node-recency-data.js` so Claude's flat project snapshot can also
  include `src/node-recency.js` without a filename collision. The recency
  generator suppresses expected missing-HEAD-file diagnostics for new nodes.
  APP_VERSION is 2.112; catalog, source bundle and Learn manifest regenerated.
  Focused release checks: 208 Portrait Scribble, 96 legacy Portrait, 314 Colour
  Scribble, 305 current recency records and 37 examples pass. Prior real-browser
  SVG/G-code captures and their checksums are recorded in the entries above;
  version/metadata changes do not affect those exporters. Shared gate passed:
  catalog validation → build → check:learn (18,114 checks, 28 English pages).
  Release base: `34e8fcc7c560cc5e797ab89bfe47b6daae6c39dd`. Completed claims are
  removed in this integration. The release task must push the integration to
  main, verify the exact Pages run and public 2.112 result, then refresh the
  clean Claude snapshot. Preparation alone must not be reported as an upload.

- **W** 2026-10-07 Astra — **Grid Hairs**. New `grid_hairs` generator in
  Organic & Flow. Independent cell width/height in millimetres, **Tufts /
  Crosshatch / Scatter / Flow**, line count, density and length variation,
  direction scatter, Flow scale, bend, cell gap, margin and seed. Optional
  exported grid with its own pen; **1–6 selectable pens** colour whole cells
  without changing geometry. Standard Style input and preview-only grid guides.
  Straight strokes are clipped analytically to their own cells; curved strokes
  use contained Bezier control points. Full cells are centred within the margin.
  Independent cell/hair random streams preserve existing strokes when density
  increases within budget. Extreme fine grids coarsen uniformly; generation
  budgets the whole field to 4,096 cells and 110k points before Style, rather
  than truncating midway across the page. No engine/helper/exporter changes.
  Four A3 Help examples (**41 total**), node reference, tags, catalog, recency
  and source bundle updated: **306 node files / 308 definitions / 193 generators**.
  `tools/render-grid-hairs.mjs` generates four computed SVG studies, editable
  patches and a gallery in `/tmp/muusia-grid-hairs/`. These are visual review
  outputs, not browser-export captures. Graduated lab file removed after parity.
  Validation: **267** focused checks with lab/baked parity; **266** against the
  baked source after lab removal. Tests cover containment, all patterns, seed,
  colour invariance, grid uniqueness, density continuity, bounds/budgets,
  malformed parameters and the actual Style helper. All 41 examples pass.
  Catalog validation → build → **18,114 Learn checks** passed. Fresh built-in
  browser load, all four patterns, editable cell dimensions, curved six-colour
  Flow and first place in Latest nodes verified. Default A3 Crosshatch produces
  **7,808 paths / 15,616 points / 56.35 m** of drawing.
  Actual browser-export text was read from the SVG and G-code panels and its
  geometry/pen assignments compared with independently computed node output.
  SVG Flow: **A3 420×297 mm, 8,729 paths / 87,290 points / six pen groups**;
  canonical rounded-geometry FNV-1a digest **fdece502** matches. G-code Flow:
  **A4 297×210 mm**, fits the default 330×240 mm profile without bounds warnings,
  **4,023 paths / 64,368 points / 4,023 pen-downs / five M0 pen changes**;
  canonical rounded-geometry digest **b31727cb** matches with route optimisation
  off. These digests compare geometry, not downloaded-file bytes or SHA-256
  provenance. No hardware movement or plot test. Preview restored to A3.
  **Local, uncommitted**, first node of Daniel's next batch on
  `codex/grid-hairs-batch`, base `fec272df737c684cfd6c0934ce024b9af662fce7`.
  APP_VERSION remains 2.112. Continue the requested node batch; bump once,
  commit/push and refresh Claude's clean snapshot only at its final integration.

- **W** 2026-10-07 Astra — **Image / Rams contour**. Adds the tenth Render
  option to the existing Image node, with no new node or engine changes. Long
  parallel strokes form a sculptural line relief from an imported photo or the
  existing blue Drawing input. Cell / spacing sets base pitch; Contour depth
  (mm) and Strength set relief, Contour angle rotates the field, Contour smoothing
  (mm) filters tone, and Gamma shapes it. White cutoff splits strokes around
  light regions unless Keep white background is enabled; Min stroke removes
  short fragments. One selected pen, existing Style input. Seed is hidden and
  unused. This is tonal geometry, not face recognition, automatic background
  removal or calibrated grayscale reproduction; plain light backgrounds work best.
  Implementation: bounded tone grid, physical Gaussian smoothing, monotone
  relief phase via pooled adjacent violators, then level-curve sampling and
  exact image-box clipping. Neighbouring lines stay ordered across sharp tonal
  transitions. Sampling and line count adapt over the full image, bounded to
  104k points before Style. All nine prior modes preserve their geometry.
  Two Help examples added (**43 total**): a photo template and ready wired
  Lissajous relief. Reference/tags/catalog/recency/source bundle updated. Learn's
  Image prose and six conditional-control notes are updated, with generated
  manifest/example parameters. The first build correctly rejected missing
  `image.ramsAngle` visibility documentation; this was resolved, not bypassed.
  Existing Learn example geometry and captured screenshots were not changed.
  Validation: **257** focused Rams checks with lab/baked parity, **256** after
  removing the graduated lab; **2,339** Image art checks (nine frozen geometry
  outputs), **100** Drawing checks, Trace Image alias oracles and all **43**
  examples pass. Catalog → build → **18,125 Learn checks** passed. Actual browser
  photo import, angled/deep relief controls, and the wired example were inspected.
  A fresh app reload and saved-patch load restore the same 192-path preview;
  the browser reported no console errors.
  Actual SVG panel: A3 297×420, **192 paths / 17,112 points**, Pen 0; canonical
  rounded-geometry FNV-1a **d3f012dd** matches independent node output. G-code:
  A4 297×210, **132 paths / 16,985 points**, **64166b98** matches; route optimisation
  off, default 330×240 profile, no bounds warning or pen changes. No hardware run.
  These are DOM geometry comparisons, not downloaded byte/SHA-256 captures.
  Source hashes, settings and results: `/tmp/muusia-image-rams/browser-qa.json`.
  `tools/render-image-rams.mjs` makes four review SVGs and editable patches from
  decoded photo data outside the repository; gallery at local port 5197. No
  personal photo is added to the repository. Preview app remains on port 5195.
  **Local, uncommitted**, second item after Grid Hairs in `codex/grid-hairs-batch`,
  base `fec272df737c684cfd6c0934ce024b9af662fce7`. APP_VERSION remains 2.112.
  Continue Daniel's node batch before the single final version bump, commit,
  push and Claude snapshot refresh.

- **W** 2026-10-07 Astra — **Primitive Image**. New `primitive_image`
  generator in Text & Image, inspired by Daniel's link to
  https://github.com/fogleman/primitive. Independent JavaScript implementation;
  no copied Go source, new dependency, server or engine edit. Seeded random
  geometric candidates + hill climbing minimise weighted pixel SSE. Triangles,
  Rectangles, Ellipses, Circles and Mixed; 150 shapes by default, capped at 300,
  three bounded search qualities. Fit resolution tops out at 88 pixels on the
  long side; image intake at 480. A per-image WeakMap caches only the latest fit;
  palette/shape/search/tone edits invalidate it, while rendering and Reveal do not.
  Unlike the original's opaque/translucent screen fills, the white-paper model
  uses multiplicative overprinted ink. Tone hatch / Cross hatch turn fitted
  coverage into real clipped pen strokes; Outlines is a separate geometric
  interpretation without tonal reproduction. One unique pen fits grayscale;
  multiple selected pens fit RGB to actual palette colours. Up to six selected
  inks, possibly fewer used when others do not reduce error. No opaque white
  erasing or promise of calibrated physical ink mixing. Coverage defaults to
  0.3 to leave room for later refinement. Pen width determines physical hatch
  spacing; app/SVG preview stroke width remains the existing standard and can
  look heavier than a thin real nib. Dense output uniformly widens spacing to
  stay under 100k base points before Style. Reveal uses full-fit spacing for an
  exact prefix even when coarsening, suitable for a Frame value wire.
  Added two image-choice Help templates (**45 examples total**), node reference,
  tags, catalog, recency and source bundle. **307 node files / 309 definitions /
  194 generators**. Prototype/baked parity passed before lab removal; built-in
  definition explicitly staged. Fresh app load, Latest nodes entry, saved patch,
  direct photo import, monochrome and six-colour previews inspected. Four review
  SVGs/patches at `/tmp/muusia-primitive-image`, generated by
  `tools/render-primitive-image.mjs`; gallery local port 5198. Photo data remains
  outside the repository. The defaults on the review photo reduce the fitting
  grid's SSE by 92.3%; this is a mathematical score, not a print quality claim.
  Validation: **238 focused checks** with prototype parity, **237** after lab
  removal; independent full SSE and polygon pixel replay, strict positive gains,
  all shapes/renders, source/palette changes, exact Reveal/count prefixes, Style,
  finite bounded paths and oversized-sheet budget (94,992 points). All **45**
  examples pass. Catalog → build → **18,125 Learn checks** green. Existing export
  reference captures remain valid; no Learn checks bypassed.
  Browser SVG: A3 297×420, **4,907 paths / 9,814 points / six pen groups**,
  canonical rounded-geometry FNV-1a **063b3570** matches independent output.
  G-code: A4 297×210, **3,326 paths / 6,652 points / five M0 changes**, digest
  **9c0ae09f** matches with route optimisation off, default 330×240 profile,
  no bounds warnings. Geometry read from the real export panels, not downloaded
  byte/SHA-256 captures. Settings and source hashes:
  `/tmp/muusia-primitive-image/browser-qa.json`. No hardware run.
  **Local, uncommitted**, third item in `codex/grid-hairs-batch`, base
  `fec272df737c684cfd6c0934ce024b9af662fce7`. APP_VERSION remains 2.112.
  Continue Daniel's batch, then one final version bump, commit/push and Claude
  snapshot refresh. No project upload or publication in this step.

- **W** 2026-10-07 Astra — **Shan Shui Landscape**. New `shan_shui` generator
  in Nature, using actual adapted geometry from Lingdong Huang's MIT-licensed
  https://github.com/LingDong-/shan-shui-inf at
  `9f754d2b2e73495db7883d4d4055a7b0903b0454`. Source provenance and full license
  are in `docs/MUUSIA-SHAN-SHUI-NOTICE.md`; the runtime definition also preserves
  the full license in the built app. Reuses PolyTools, Util, stroke/blob/texture,
  Tree, Mount, Arch, Man and water. No new dependency or App.jsx/helper edit.
  Replaces browser SVG serialization with real path/mask commands, infinite
  scrolling with three bounded compositions, and the global random/p5 noise
  code with local seeded randomness and the existing Muusia noise helper.
  Seeds reproduce the local node, not the upstream website's exact scene.
  River valley / Mountain range / Islands; controls for near/distant peaks,
  relief, vegetation, pagodas, fishing boats, ripples and rock texture. Fine lines
  follows brush centrelines; Brush outlines retains brush boundaries. Reverse
  painter-order clipping removes covered strokes behind white silhouettes;
  disabling Hidden lines exposes all strokes. No white paint or grey wash is
  exported. Sheet clipping splits paths rather than drawing border bridges.
  Up to six selected pens map to land/background/trees/buildings/water/boats,
  preserving geometry. Cache stores only the latest unstyled geometry; output
  clones keep consumer mutations isolated. Base output capped at 110k points
  with scene-wide path thinning for unusually dense settings, before Style.
  Prototype inspected in the real app through a saved patch with an embedded
  custom definition, then baked. Strict prototype/baked parity passed; lab copy
  removed after fresh built-in verification and the new node explicitly staged.
  Added three A3 Help examples (**48 total**), tags, reference, catalog, recency
  and source bundle. **308 node files / 310 definitions / 195 generators**.
  Validation: **264 focused checks** including prototype parity (**263** after
  lab removal), finite raw upstream geometry, deterministic output, no global
  mutation, independent occlusion/clip cases, meaningful controls, all layouts
  and line modes, six-pen geometry invariance, Style, cache and dense scenes.
  All 48 examples pass; catalog → build → **18,125 Learn checks** green, existing
  reference exports still valid. Fresh app: Latest nodes entry, three Help
  examples, live Mountain range change and built-in saved-patch load inspected;
  no console errors. Four actual SVG studies and editable patches are generated
  by `tools/render-shan-shui.mjs` at `/tmp/muusia-shan-shui`, local gallery 5199.
  Browser SVG: six-ink Islands, A3 420×297, **2,506 paths / 15,929 base points /
  548 closed paths / six pen groups**, rounded geometry FNV-1a **540d39df**.
  Browser G-code: A4 297×210, **2,484 paths / 14,690 base points / five M0 changes**,
  digest **705c743b**, route optimisation off, default 330×240 servo profile,
  no bounds warnings. Both match independently computed node geometry; closed
  paths repeat their first point in the digest (16,477 and 15,224 points).
  These are real export-panel geometry comparisons, not downloaded byte hashes.
  Settings/source hashes: `/tmp/muusia-shan-shui/browser-qa.json`. No hardware run.
  **Local, uncommitted**, fourth item in `codex/grid-hairs-batch`, base
  `fec272df737c684cfd6c0934ce024b9af662fce7`. APP_VERSION remains 2.112. Continue
  Daniel's batch, then one final version bump, commit/push and Claude snapshot
  refresh. No publication or project upload in this step.

- **W** 2026-10-07 Astra — **Ribbon / Organic**. Extended the existing `ribbon`
  after comparing Ribbon, Follow Lines and Smoke against Daniel's two flowing
  line-bundle references. No additional node, dependency, helper or App.jsx edit.
  Shape → Organic adds **Pleated** sheets with edge-on fold seams and **Channels**
  with filaments deflected around pockets. Bends/Wander set the route, Flares
  and Width variation shape broad swells and narrow waists, Fine tails tapers
  the ends, Edge ripple adds shared waviness and Fold turns twists the sheet.
  Pocket fill Open/Outline/Hatch uses actual pen paths; Pocket pitch is measured
  after page fitting. Optional 1–6 pens change layer assignment only. Whole
  geometry rotates and shrinks only as necessary to fit Margin. No opaque fill
  hides overlaps: pleated crossings overprint. Base filaments have a 90k-point
  budget, with separate bounded pocket geometry; dense hatching widens its pitch.
  Existing Line/Ring/Angular defaults and geometry are unchanged. Width's UI
  range now reaches 160 mm for broad organic sheets; its default remains 28 mm.
  Four A3 Help examples (**52 total**) cover broad pleats, open channels, real
  pocket hatching and six inks. Updated node reference, tags, catalog, recency
  and source bundle. Node totals remain **308 files / 310 definitions**.
  Validation: **1,545 focused checks**, including six frozen pre-change legacy
  geometry hashes, finite bounded output, determinism, parameter effects,
  independent pocket cross-sections, hatch containment, physical width/pitch,
  palette invariance and the real Style helper. Existing Ribbon and Angular
  validators pass (Angular **760** checks). All **52 examples**, catalog, build
  and **18,125 Learn checks** pass. Real app: conditional controls, updated
  Latest nodes date, Help loading and previews inspected; no console errors.
  Render tool `tools/render-ribbon-organic.mjs` uses the same Help examples and
  generates actual SVGs and editable patches in `/tmp/muusia-ribbon-organic`
  (local gallery port 5200). Broadened example settings after visual review.
  Browser export check: Ink pockets with six pens, SVG A3 297×420 gives
  **691 paths / 66,524 base points / 3 closed boundaries / six pen groups**,
  rounded geometry FNV-1a **4a8ee756** (66,527 points with closure returns).
  G-code A4 297×210 gives **370 paths / 53,498 base points / five M0 changes**,
  digest **9be4077a** (53,501 points), route optimisation off, default 330×240
  servo profile, no bounds warnings. Both match independently computed node
  geometry. These compare real export-panel geometry, not downloaded byte hashes.
  Source/settings hashes: `/tmp/muusia-ribbon-organic/browser-qa.json`.
  No hardware run. **Local, uncommitted**, fifth item in `codex/grid-hairs-batch`,
  base `fec272df737c684cfd6c0934ce024b9af662fce7`; APP_VERSION stays 2.112.
  Continue the batch, then bump once, commit/push and refresh Claude's snapshot.

- **W** 2026-10-07 Astra — **24–48 frame animation design audit**. Daniel asked
  for proposals for every existing node, not an animation implementation.
  `docs/animation-audit/index.html` is a local, searchable Finnish report with
  all **310 built-in definitions** (308 node files plus inline Group/Route,
  including four hidden definitions), actual control labels/source links,
  physical sheet workflow, implementation priorities and eight interactive
  previews. `proposals.tsv` is the authored review; `audit.json` records the
  source snapshot and full descriptors. Categories: 95 current-control
  candidates, 107 requiring careful trials, 58 proposed extensions, 47 workflow
  utilities and three legacy compatibility entries. These are design judgments,
  not 310 completed loop validations.
  - `tools/probe-animation-audit.mjs` ran the actual Lissajous, Grid → Wave,
    Grid Hairs, Iris, Murmuration, Plaid, Ribbon Organic and Concrete Poetry
    definitions at **24 and 48 frames**. All eight reproduce deterministically
    and return from virtual phase 1 to phase 0 within 1e-7 mm. Seven retain
    path/point structure; Concrete's clipped text changes between 90–98 paths
    and requires visual review rather than point-correspondence claims.
    Full-geometry lengths are recorded; preview-only simplification is 0.1 mm.
    Source hashes bind the probes to their node/helper versions.
  - `tools/build-animation-audit.mjs` verifies exact 310-key coverage, unique
    entries, referenced parameter keys, local links and probe source evidence.
    Browser checks passed for recipe selection, playback, 24/48 switching,
    search, status filter, all 310 rendered entries and sheet-time calculator;
    no browser console errors. No physical plots or animation export parity
    tests were performed. No app or node source changes, no version bump, no
    commit/push; prior uncommitted node batch remains intact.
  - Recommended next implementation: append a normalized **Loop phase i/N**
    output to Frame without changing existing ports; current `t=i/(N-1)` repeats
    the loop endpoint. Existing exact workaround uses rot ° / 36 / 10. Add
    preview fps, presets and seam inspection. First physical pilot: one-pen
    Grid → Wave, 24 frames, Frame Grid Animate / Map canvas / 4×3, two sheets
    (outer ANIMATE Frames = 2). Morph Layers already exists but has a 12-layer
    cap and a linear Sheets progression; extend it rather than add a rival node.
  - Concrete engine follow-ups identified but deliberately not fixed in this
    proposal task: `exportAllFrames` omits the normal `machine` evaluation
    context; frame-export buttons are disabled by the current empty frame even
    if later frames contain art. Verify both before a large plot batch. Existing
    frame ZIP export is already implemented; the older roadmap bullet below
    is stale. Base fec272df737c684cfd6c0934ce024b9af662fce7, APP_VERSION 2.112
    plus unpublished grid-hairs batch. No Claude web-project upload this turn.

- **W** 2026-10-09 Astra — **Six non-rotation animation examples**. Daniel
  wanted interesting motion across different nodes after trying Plaid's rotation.
  `docs/animation-examples/index.html` presents six interactive loops: Moire Disc
  Spiral → Zigzag Path travelling wave, two sliding Moire Discs, Grid → Lens,
  Text → Chop → Explosion reassembly, Concrete Poetry Shift, and a deforming
  Manual Blob Mesh. Includes six editable `.muusia.json` projects, four-frame
  contact sheets, playback/scrubbing, 24/36/48 selection, seam playback and
  pen-down distance estimates. All use one pen on a fixed 140×140 mm canvas;
  existing node implementations and the camera angles are unchanged.
  - `node tools/build-animation-examples.mjs` passes all six at 24, 36 and
    48 frames: deterministic nonempty geometry, finite points, page bounds,
    valid graph pins/parameters, at least six distinct frames, and virtual
    phase 1 matching phase 0 within 1e-7 mm. It extracts the actual App graph
    evaluator and SVG exporter. Only the virtual endpoint substitutes Frame's
    otherwise-clamped outputs; every stored frame uses the real Frame node.
    Preview simplification is 0.06 mm; downloaded projects use full geometry.
  - All six projects were loaded through the real browser UI. Eight real SVG
    export-panel captures (six starting frames plus Spiral and Blob midpoints
    at frame index 18/36) match path counts, point counts and ordered path-data
    FNV-1a. `browser-checks.json` binds captures to sources, selected engine/
    exporter scopes and patch hashes. Initial route-optimised captures changed
    path ordering; recaptured with Optimize route off rather than weakening
    the check. No downloaded-byte checksum, frame-ZIP or hardware claim.
  - Gallery selection, frame count, scrub, playback and seam controls checked
    in browser, with no console errors; local links and data checked by builder.
    Instructions use actual Load / ANIMATE / SVG × N labels. Frame count is
    not persisted by current project format; set it after loading. Existing
    machine profiles are preserved by these patches. See the audit entry above
    for outstanding generic animation-export engine work.
  - Local only at port 5201; base fec272df737c684cfd6c0934ce024b9af662fce7,
    APP_VERSION 2.112. No source change, version bump, commit, push or Claude
    upload. Keep with the existing uncommitted batch for eventual integration.

- **W** 2026-10-09 Astra — **Grid Hairs + Solids composite loop**. Daniel
  requested background noise with a rotating Solids shape. Added the separate
  `docs/animation-composite/` test and `tools/build-animation-composite.mjs`;
  no node or engine implementation changed. A 24 mm Grid Hairs strip repeats
  via Crop → Array, moves down one period via Move / Scale, then is cropped
  to a 120×120 mm window on a 140×140 mm page. Container keeps the background
  outside a 40 mm radius circle. Solids produces a 76 mm sphere with fixed
  X/Z tilt and a full Y rotation; Merge combines both branches. Both movements
  use Frame's rot ° output. The circular mask is specific to this sphere;
  adjust it when changing the foreground size or shape.
  - Local preview includes 24/36/48-frame playback, scrub, seam playback,
    independent layer visibility, the editable project, a first-frame SVG
    and a four-frame contact sheet. Preview switches do not modify the project.
    Graphs preserve the user's machine profile; set Frames after loading and
    select the final Merge. Seeds remain fixed; no random per-frame flicker.
  - Builder uses the real App evaluator and SVG exporter. All 24/36/48 runs
    pass graph contracts, determinism, nonempty finite one-pen output, bounds,
    both branches moving and foreground clearance. Virtual endpoint matches
    within 0.000391 mm (below Crop/Container bisection precision); comparison
    uses bidirectional stroke distances because resampling can insert a
    redundant collinear vertex. Sphere visibility and border clipping change
    path counts naturally: roughly 978–1052 paths and 6.02 m drawn per frame.
  - Real browser Load → Merge → Frames 36, Optimize route off: SVG export
    panel frame indices 0 / 18 match ordered path FNVs 50710267 / 670812ba,
    1024 / 994 paths, 7673 / 7672 points and 140×140 mm page. Capture provenance
    is bound to patch, node/helper hashes and selected evaluator/export scopes
    in `browser-checks.json`. Existing six-example captures remain untouched.
    Preview controls and layer toggles checked; app/gallery console clean.
    No frame-batch download, downloaded-byte checksum or physical-plot claim.
  - Local only on port 5201, base fec272df737c684cfd6c0934ce024b9af662fce7,
    APP_VERSION 2.112. Keep with the current uncommitted batch; no commit,
    push, publication or Claude snapshot refresh in this task.

- **L** 2026-10-09 Astra — **English animation studies in Learn**. Daniel
  requested the animation gallery and all earlier animation studies in the
  tutorials. Added three built Learn pages: six editable motion examples,
  Grid Hairs + Solids combined motion, and the full 310-node survey with eight
  interactive probes, readiness/category search, English TSV, Frame Grid
  production guidance and a measured-time calculator. Linked from the overview,
  tutorial index, global navigation, sidebar and relevant node guides. The node
  library's catalogue total now comes from CATALOG instead of the stale 298.
  - `learn/animation/` owns English prose/templates and the build/validation
    integration. Original Finnish studies remain intact under docs/. The six
    gallery project names are translated; every root graph and canvas is
    unchanged. The already-English composite patch, SVGs, measurements and
    original browser evidence are copied unchanged. Generated English provenance
    distinguishes source byte hashes, original compact-JSON capture hashes and
    published patch byte hashes. SVG record hashes describe ordered path data,
    not downloaded-file checksums.
  - The existing `check:learn` now includes animation translation coverage,
    preview/graph identity, dynamic assets and scoped source/capture checks.
    Gates use the relevant node/helpers and selected evaluator/SVG-exporter
    code, never all of App.jsx. The 310-node survey remains a dated snapshot;
    its full-App review fingerprint does not become a release gate. A change
    to a working example's tracked dependency needs affected browser recapture,
    not an overwritten hash. See learn/README.md for maintenance instructions.
  - Shared catalogue/build/Learn gate passed: 31 reachable English pages and
    19,497 general Learn checks, plus animation assertions for 310 translations,
    eight probes and seven projects. Browser checks covered navigation, gallery
    frame count/scrub/play/join, composite layer controls, all eight audit
    previews, search/readiness/show-all (310 results) and the sheet-time
    calculator. Existing 28 screenshots and two reference exports stay intact.
  - App version remains 2.112; base fec272df737c684cfd6c0934ce024b9af662fce7.
    Local preview at 127.0.0.1:5183/learn/. Seven foundation lessons and eighteen
    illustrated node guides are distinct from the three studies; this does not
    claim 310 finished guides, new app animation controls or physical plotting.
    Include the original study assets and English source in eventual batch
    integration. No commit, push, deployment or Claude snapshot upload here.

- **N + L** 2026-10-09 Astra — **Solids sphere ring seam repair**. Daniel
  spotted interrupted latitude lines in frame 08/36 of the Grid Hairs + Solids
  example. The hidden-back emitter treated a closed ring as a linear array,
  omitting its last-to-first edge and splitting visible arcs at that seam.
  It now starts traversal behind the sphere, visits every cyclic edge and
  clips crossings to the existing visibility plane. Transparent spheres and
  all five other solids retain their exact pre-fix geometry.
  - `tools/validate-solids.mjs` checks 350 sphere views, including all frames
    of 24/36/48 loops at three perspective settings, axis-aligned views and
    maximum ring density. Open endpoints must lie at the projected visibility
    rim; six pre-fix geometry hashes protect unaffected shapes/styles.
  - Rebuilt the original composite and its English Learn copy. Re-captured
    actual app SVG panels at indices 0, 7 and 18 in fresh headless Chrome via
    Playwright (in-app automation service was unavailable). Ordered path data,
    point counts and 140 mm square page match the offline evaluator/exporter:
    `9e6eb719` / `4bc4d452` / `6675cb91` FNV. The reported frame is now an
    explicit capture case in both composite and Learn validation. The original
    provenance check first rejected the stale Solids source hash as intended;
    fresh browser exports resolved it. No hash-only override was used.
  - Composite 24/36/48 loop, bounds, masking and real export checks pass;
    shared catalogue/build/Learn gates pass (19,497 general checks plus
    animation assertions). Visually checked frame 08/36 without the background
    in both previews; English frame-count switching and both layer toggles
    pass without browser errors. Updated catalogue, recency and source bundle.
    APP_VERSION remains 2.112 on base fec272df737c684cfd6c0934ce024b9af662fce7;
    this repair stays in the current uncommitted batch. No physical-plot,
    frame-batch download, commit, push or publication claim.

- **2.113** 2026-10-09 Astra — publish the completed art-node batch and
  English animation studies through the existing Muusia / Learn Pages site.
  Includes Grid Hairs, Primitive Image, Shan Shui Landscape, Image Rams contour,
  Ribbon Organic Pleated / Channels and the Solids sphere seam repair. Learn
  adds six motion examples, a combined two-motion example and the 310-node
  survey with eight interactive probes, linked from the existing tutorials.
  Three composite browser SVG captures include the repaired frame 08/36.
  All six affected node validators and the catalogue/build/Learn gate pass.
  Release baseline fec272df737c684cfd6c0934ce024b9af662fce7; completed claims
  are cleared in this integration. Reindeer/Murmuration is a subsequent task
  and is not part of this release. No physical plotting validation is claimed.

- **N** 2026-10-09 Astra — **Reindeer herd in the existing Murmuration node**.
  After publishing Learn, Daniel requested a moving ground herd drawn as dots,
  small circles or dashes. Behaviour now selects the unchanged Bird flock or
  Reindeer herd. Migration uses delayed following around a periodic winding
  route; Milling circulates with changing lanes/pace; Gather & roam contracts
  and spreads. A spatial hash finds close neighbours, with symmetric separation
  and attraction to each animal's moving target. This is a deterministic
  phase-driven social-force drawing model, not a biological simulation or a
  collision-free packing guarantee. Animals retain stable identities and sizes;
  they stay inside the margin without disappearing at edges.
  - Timeline uses frameIdx/frameCount, so Play and frame exports share the same
    geometry without repeating the endpoint. Manual accepts Time; the Help
    recipe uses Frame rot ° → Math ÷ 360 rather than Frame's endpoint-inclusive
    t. Marks are real pen paths: short nonzero Point strokes, closed Circle
    outlines and velocity-facing Dashes. New controls include Follow leaders,
    Preferred spacing and Neighbour avoidance. Bird-only controls are hidden
    in herd mode; old patches without Behaviour preserve their output.
  - Three Help examples and the editable local study at
    `docs/murmuration-herd/index.html` demonstrate movement, mark choice, count,
    radius, avoidance and 24/36/48 frame counts. The local study imports the
    actual node through the dev server; it is not part of the public Learn
    build yet. `tools/render-murmuration.mjs` refreshes three patches and SVG
    studies; the SVG studies are node renders, distinct from browser exports.
  - `tools/validate-murmuration.mjs`: 972 frame cases, exact endpoints,
    small-step seam continuity, identity/count, finite/bounded output, soft
    separation improvement (crowding energy 359.2 → 16.6), meaningful controls,
    evaluation-order independence and six pre-change bird geometry hashes.
    Browser review covered all three motions in the real app. Optional
    `--browser-captures` compared three actual SVG and Servo-A G-code exports
    at frame index 7/36 to node geometry at 0.01 mm, including circle closure,
    stroke order and pen-up rapid travel. Records are in browser-checks.json;
    no machine was run and no full frame-batch download is claimed.
  - All 55 Help examples and the catalogue/build/Learn gate pass (19,497
    general Learn checks plus animation assertions). Typical measured compute
    cost was about 5 ms at 220 animals and 15 ms at 800 on this machine.
    Generated catalogue, node-recency, source bundle and Learn manifest updated.
    Work is local and uncommitted on codex/murmuration-reindeer, based on
    3284fa7fdffde172f1ce6e4cfbcae3283105c634; version stays 2.113 until release.
  - Prior publication completed: 3284fa7 is on main, Pages run 37914151226
    succeeded, the public animation HTML and repaired composite browser record
    matched the built files, and the public app reports 2.113. A clean Claude
    snapshot was prepared at /tmp/muusia-v2.113-project-files before starting
    this node; it has not been uploaded to Claude in this task.

- **2.114** 2026-10-09 Astra — release the approved Reindeer herd update in
  the existing Murmuration node, based on
  `3284fa7fdffde172f1ce6e4cfbcae3283105c634`. Includes Migration, Milling and
  Gather & roam, Point/Circle/Dash marks, timeline loops, delayed following
  and local neighbour separation. Three ready-made patches are available in
  the app's Help examples. The editable `docs/murmuration-herd/` study remains
  a local development page; the public feature is in the main Muusia app.
  Existing bird geometry is unchanged. APP_VERSION is now 2.114; there is no
  export-engine or machine-profile change. The earlier 2.113 browser captures
  document the identical herd geometry and export scopes.
  Focused validation passes all 972 herd frames, six bird baselines and all
  55 examples. The ordered catalogue/build/Learn release gate passes, including
  19,497 Learn checks and the animation study checks. No physical plotting
  validation is claimed. The completed claim is cleared for integration;
  verify this release's exact Pages run and public version after pushing, then
  refresh the clean local Claude project snapshot.

- **N** 2026-10-09 Astra — Frame Grid / Liike light registration markers,
  local on `codex/light-frame-markers`, based on
  `d61d989779195e361b13f2a1ce38e7ccadb05319`. Version remains 2.114; not
  committed or published. Adds opt-in **Light outlines** to the existing
  Frame Grid: four outline squares and two diagonals forming an X at top-left.
  Marker centres remain 20 mm from sheet edges. Legacy/missing markerStyle
  retains Hatched squares and photo_trace compatibility. At 15 mm the marker
  geometry changes from 114 strokes / 1713.3 mm to 6 strokes / 282.4 mm
  (about 84% less ink distance, excluding travel; no measured plotting-time claim).
  - Matching Liike Whole sheets marker-style choice, preview, detection,
    registration labels, settings invalidation and project persistence. Old
    project files default to hatched. Outline detection checks complete borders
    and a unique top-left X; wrong, incomplete, mirrored or ambiguous marks
    require manual placement. Very faint 0.2 mm strokes under severe simulated
    lighting/perspective can need manual placement. Whole sheets uses photo
    order; printed-number recognition remains an Individual frames feature.
  - Help example **Frame Grid · Light A4 markers** provides one frame per A4
    landscape sheet, 24 frames, margin 30, gap/clearance 0, marker size 8,
    frame numbers on, cell frames/corner dots off. Existing ready animations
    need only the matching marker style on both sides, with sheet settings
    kept consistent. Updated node documentation and Liike README.
  - Validation: all 151 Liike tests pass, including 23 new real-node outline
    geometry/detection cases (rotation, perspective, noise, lighting, missing
    borders/X and persistence); Liike types/lint, Frame Grid validator and all
    56 examples pass. Ordered catalogue → build → check:learn passes with
    19,497 Learn checks plus animation assertions. Generated catalogue,
    recency, node source bundle and Learn manifest refreshed. The rebuilt
    tracked `public/liike/index.html` must accompany the eventual release.
  - Fresh isolated browser loaded the Help example and exported actual SVG
    and Servo-A G-code: all 135 paths match node geometry, SVG exactly at
    0.01 mm rounding, G-code within 0.006 mm with closures/order preserved
    and no pen-down rapid travel. The exported SVG raster was imported through
    the built Liike UI; all four corners and the TL X were found automatically,
    with no browser page errors. Evidence: `/tmp/muusia-light-export-checks.json`.
    SVG SHA-256 `dd866a46fbbb77765a53bff8cd86ada3b93ef1426a9967cfc279af1f14963ae4`;
    G-code SHA-256 `5e8792a2a42f69700a8c76e3bf6cc4a2170805057d3666e280e848b22166e47e`.
    No physical plot or real-camera photograph has been tested. The user's
    open public animation was not modified. Ready for local review and a
    paper/photo trial before relying on a 48-sheet production run.

- **2.115** 2026-10-09 Astra — approved joint release of Muusia and Liike
  Light outlines registration. Integrates the preceding local entry, based on
  `d61d989779195e361b13f2a1ce38e7ccadb05319`. The only App.jsx change is the
  version stamp; export semantics and machine profiles are unchanged. Includes
  rebuilt `public/liike/index.html`, updated node metadata and the A4 Help
  example. Existing browser captures document identical geometry under 2.114.
  Final-tree checks passed: 151 Liike tests, Liike types/lint, Frame Grid and
  56 examples, then catalogue → build → 19,497 Learn checks plus animation
  assertions. The completed claim is cleared in the release commit.
  Verify the exact Pages run and both public app builds after pushing.
  Refresh the clean Claude project snapshot after commit, replacing changed
  copies. The snapshot exporter now also includes `LIIKE-README.md`, so the
  companion app's capture modes and marker settings are documented there.
  Claude's project manifest was inspected and still described 2.112/fec272d;
  refresh all snapshot files changed since that baseline, not only this release.

- **2.116 — Murmuration tracking and pen passes** 2026-10-11 Astra —
  based on `b6744ba81089cb377c9d2d5fb77838a98d07151b`, branch
  `codex/murmuration-pen-passes`. Publication authorised by Daniel on 2026-10-11.
  - Murmuration can highlight a stable 1-based animal ID in a selected pen,
    including bird trails and styled strokes. Missing IDs highlight nothing.
    Fixed camera, no ground and highlight Off preserve all six legacy bird
    baselines and the existing herd. Follow group / Follow animal move the
    camera over a seeded world-fixed Sparse dots / Short dashes texture. The
    route is periodic, ground uses the base pen, and the page window clips
    off-screen strokes. Seed and Animals should remain fixed through a loop.
  - ANIMATE → Export order → All frames by pen writes one monochrome job per
    nonempty pen/frame to numbered pen folders, with a README and manifest of
    all frames (null for absent marks). Geometry/page coordinates are retained;
    marks/numbers are not copied into the highlight pass. The normal combined
    frame export remains available. Each job keeps machine start/end, homing
    and configured service actions; there is no inter-colour change inside a
    single-pen file. Batch evaluation now receives the active machine context,
    matching preview. Export errors are visible and duplicate exports disabled.
    ANIMATE was separated from the Machine Setup header so its controls no
    longer collapse machine settings or squeeze the heading into a side column.
  - Added `src/frame-export.js`, `src/murmuration-scene.js`, the Help example
    “Murmuration · Follow one reindeer”, and a local comparison at
    `docs/murmuration-tracking/index.html`. The example uses 24 A4 landscape
    sheets; for 48 set both Frame Grid Total frames and ANIMATE Frames to 48.
    Physical paper stops/jig, fixed origin/scale/orientation and ordered sheets
    are essential for the second pass. Liike photo alignment cannot place paper
    on the plotter. No physical plotting was performed.
  - Validation: 972 legacy/herd frames + six historical hashes; 864 tracking /
    camera / ground frames, including exact endpoint closure and clipping;
    48 × 2 pen split/order/empty-frame checks; 57 Help examples; 62 machine checks;
    export-provenance regression tests. Ordered catalogue → build → check:learn
    passes (20,555 Learn checks plus animation studies). Fresh app UI exports cover
    24 × 2 SVG, G-code and DXF jobs; the capture validator records checksums and
    source hashes in `docs/murmuration-tracking/browser-checks.json`.
  - Learn now has a nineteenth guide, `learn/nodes/murmuration/index.html`,
    containing the English live comparison at `#camera-comparison` and the
    two-pass paper instructions at `#pen-passes`. Added an actual Focus PNG,
    reproducible stills/control reference, single-node patch and unchanged
    24-sheet study patch. The existing Rolldown dependency bundles the actual
    node for static hosting; no development `/src/` URLs are published. The
    node library, guide navigation, overview and tutorial index link the guide.
    Browser checks cover playback, bird/reindeer, frame count, ground and
    isolated pen previews. Learn now has 32 pages and 29 actual PNG captures.
  - Both Learn reference SVG exports were recaptured through the actual app,
    External SVG workflow and recorded settings. Bytes remain unchanged.
    Provenance now covers the new frame-export module and export-order state;
    no whole-App freshness gate. Existing PNGs/historical hardware checks are
    not refreshed. Browser captures retain their actual 2.115 working-tree
    provenance; the 2.116 change after capture is the version label only.
    The release clears its completed work claim. Verify the exact Pages run
    and public app/guide, then refresh the clean Claude snapshot including both
    new app modules. Preparing snapshot files does not itself upload them.

- **W — Microbes node, local review** 2026-10-11 Astra — based on
  `9fd9c4eedfef3c0796823d5763ea63d5c9e0eb77`, branch `codex/microbes`.
  - New Creatures generator `microbes`: Cell, Coccus, Rod, Spiral, Amoeba,
    Ciliate and Mixed. Count 1 centres a single specimen; counts up to 120,
    size/variation, scattered or grid layout, single/double membrane, interior,
    cilia/flagella and 1–6 selectable whole-organism pens. Size is requested
    body size before fitting, not guaranteed final physical size in a crowded
    field. Disjoint reserved disks keep complete specimens inside the margin
    throughout motion. Stylised forms; all output is actual plotter geometry.
  - Still / Drift / Breathe / Swimming, Timeline or Manual Time. The phase
    repeats without a duplicate exported endpoint. Identity, point topology
    and pen assignments are stable; fractional motion strength also has a
    smooth seam. No simulation history, no new engine/helper/export contract.
  - Prototyped through Node import, inspected, baked, checked for parity and
    removed the graduated lab file. Fresh built-in app load and Help examples
    verified. Four examples and downloadable patches plus a live local study
    at `docs/microbes/index.html`; `docs/microbes/build.mjs` regenerates patches
    and actual node-derived SVG studies. Catalogue now has 311 nodes (309
    module files); generated search, recency and source bundle updated.
  - Validation: 1,008 animated frames across forms, layouts and 24/48 counts;
    deterministic geometry, disjoint bounds, stable topology, smooth seams,
    extreme wires, actual Style, pen/geometry independence, 61 Help examples.
    Default compute averages about 0.6 ms locally, 297 paths / 6,566 points.
    Actual browser SVG and G-code export text for frame 19/24 matches every
    rounded point, closure, A4 page and six pen groups. Evidence and hashes:
    `docs/microbes/browser-checks.json`; optional capture check is part of
    `tools/validate-microbes.mjs`. No physical plotting. The in-app batch export
    button completed but its ZIP was not available for inspection; no verified
    batch-download claim. Existing batch exporter code is unchanged.
  - Ordered catalogue → build → check:learn passes (20,555 Learn checks).
    Existing Learn guides and reference exports are unchanged. The development
    study is not yet a published Learn guide. APP_VERSION remains 2.116; no
    commit, push, publication or Claude snapshot refresh for this local work.
    Next: Daniel's visual review, then integrate into the requested node batch
    and assign the next release version at integration. Keep the work claim
    ready until then.

- **2.117 — Microbes and its animated Learn guide** 2026-10-11 Astra —
  integrates the Microbes work above from base `9fd9c4e` after Daniel's visual
  approval and explicit request to add tutorials and publish. This release
  supersedes the local-only status of the preceding W entry.
  - New Microbes generator plus four Help examples: six forms, one specimen or
    a spaced field, 1–6 pens and Still/Drift/Breathe/Swimming with smooth 24/48
    frame loops. 311 built-ins / 309 source modules. No machine/export changes;
    the only App.jsx edit is APP_VERSION 2.116 → 2.117.
  - English `learn/nodes/microbes/index.html#living-study`: a shared live player,
    four downloadable studies, full controls, three specimen comparisons and a
    genuine first-frame Focus screenshot. Explicit A4 paper-preset and ANIMATE
    instructions, Frame Grid one-sheet-per-frame and All frames by pen workflow.
    Links from overview, tutorial index and library. Learn now contains 33 pages,
    20 illustrated node guides, 30 PNG captures and 40 editable patch downloads.
  - Validation: 102,301 focused Microbes checks / 1,008 animated frames, all 61
    Help examples, then ordered catalogue → build → check:learn (21,656 checks).
    Shared export provenance remains valid without recapture. The new Learn
    check verifies four downloads against both their source files and current
    Help graphs, and checks bundled player controls/static hosting.
  - Real browser review: imported Learn fixture, selected A4 wide and 48 frames,
    Focus capture in v2.117; player play/pause changes paths, preset/specimen
    selection, 24/48 controls, monochrome and scrubbing work. At 390 × 844 the
    page has no horizontal overflow. No browser errors. Earlier single-frame
    SVG/G-code evidence stays dated v2.116 development. No physical plotting or
    inspected Microbes batch ZIP is claimed.
  - Release owner publishes this tested tree to main/Pages and checks that exact
    commit's deployment. Refresh the clean Claude snapshot after integration;
    a local snapshot is not a Claude web-project upload.

- **W — typography reuse audit (local research)** 2026-10-11 Astra —
  base `39fef7d` / v2.117, branch `codex/typography-audit`, requested by Daniel
  to assess the existing node collection for typography. No app implementation
  or publication is part of this task.
  - English interactive report at `docs/typography-audit/index.html`; all 311
    built-ins screened into eight reuse categories, including 14 existing text
    tools. Twelve specimen SVGs and editable Muusia patches use actual node
    computations. `build.mjs` regenerates these and records current source
    hashes. `proof.html` is the visual contact sheet.
  - Priorities: retain character / word / line identity and counter-aware face
    outlines; use graph presets for Lettering materials; add custom marks to
    Stitch Type; extend Concrete Poetry with whole-glyph motion; improve Ribbon
    Type alphabet coverage and Text on Path envelope bending. Coral, Microbes
    and Murmuration letter formations remain later algorithm experiments.
  - Focused probes executed 18 distinct nodes. Twelve graphs pass parameter /
    pin checks, non-empty finite geometry, valid pens and repeat determinism.
    Container's polygon-union region fills counters (nested rings and actual
    Lettering O); Hatch Fill preserves both. Pattern Fill preserves the nested
    counter, as does Image's filled Drawing input (per-pen nesting). Wind Tunnel
    and Zen Garden also need care around holes. Concrete Poetry gates glyph
    centres rather than clipping complete glyphs. Morph Layers clamps to 12
    layers: a 48-frame probe gives 12 distinct outputs, frame 12 = frame 48.
  - All twelve specimens visually reviewed in the browser; inventory category,
    search and evidence filters checked. Report scripts and local links checked.
    These are direct node-compute research renders, not browser-export or full
    app-import validation. No physical plotting or complete 311-node regression
    claim. App source, public Learn pages and Claude snapshot are unchanged.
  - Work claim stays ready for Daniel's choice of first typography prototype.
    This research can later be adapted to Learn, but is not yet a Learn lesson.

- **2.118 — custom Stitch Type motifs and complete typography Learn section**
  2026-10-11 Astra — integrates the typography research from base `39fef7d`.
  Daniel selected **Stitch Type: own drawing as a letter building block**, and
  authorised publication with a tutorial covering every existing text tool.
  This release supersedes the preceding local-only W entry.
  - Stitch Type adds a blue **Motif (optional)** input at port 1; Style stays at
    port 0. Auto / Built-in / Wired motif, Letter / Core / Edge / Halo / All
    rings, aspect-preserving cell fit, angle, seeded turn/size/position variation,
    and Region pens / Source pens. Empty Auto retains legacy output. A complete
    source drawing is one mark; dense motifs share a detail budget across all
    cells. Existing built-in presets and unwired geometry remain unchanged.
  - Help adds **Stitch Type · Letters made of cells**, Microbes → Stitch Type
    INK: 424 paths / 67,840 points. Baked source replaces the graduated lab.
    311 definitions / 309 modules / 62 Help examples. App.jsx changes only
    APP_VERSION 2.117 → 2.118; no shared engine, machine or exporter change.
  - Learn adds three pages: `typography/`, `typography/nodes/` (all 14 text
    tools, each illustrated, all controls), and `typography/research/` (the
    earlier 311-node survey and 12 specimens, clearly dated v2.117). Seventeen
    current projects plus twelve original study projects. Concrete Poetry's
    real node powers a live 14-motion preview with 24/36/48 frames, Shift and
    fixed-letter Zoom. Links from home, tutorials, library and global navigation.
    Learn totals 36 pages / 69 downloadable patch files. Fourteen text references
    are sections within one page, separate from the twenty classic node guides.
  - Focused checks: frozen legacy Stitch Type geometry, valid pins, finite and
    deterministic paths, immutability, region/source pens, rotation-safe cell
    bounds, all five cell targets, point budgets and Style; existing Stitch
    validator and all 62 examples pass. Shared ordered catalog → build →
    check:learn passes (23,510 checks, plus typography checks / 216 motion frames).
    Old reference-export source scopes remain valid without recapture.
  - Actual browser evidence: new INK Focus screenshot, plus complete SVG and
    G-code of the compact I / Pixel 1 variant (32 paths / 5,120 points, pen 6,
    200 × 140 mm). Checksums/source hash in `learn/typography/capture.json`;
    SVG points/closures and G-code drawing segments match the real node at
    export precision, with route reordering allowed and rapid moves pen-up.
    Development header was v2.117 when captured. No physical plot or calibrated
    hardware claim. These G-code bytes are evidence, not public machine presets.
  - Browser review: all 14 illustrated text examples, all reference sections,
    live Shift geometry change, Zoom frame selection and 48-frame counter,
    research search and links; no browser errors. Final release uses existing
    Pages workflow; integration owner verifies the exact release SHA and live
    app/tutorial. Refresh the clean local Claude snapshot after integration;
    a local export does not mean the Claude web project has been uploaded.

- **2.119 — Type Studio and interactive typography tutorial** 2026-10-11 Astra — base
  `b33f833`, branch `codex/type-studio`; Daniel chose one node for the ten
  numbered treatments in `docs/typography-audit/index.html#specimens`:
  01, 02, 03, 04, 05, 07, 08, 10, 11 and 12. Original titles are retained in
  Type treatment. Text, source size, composition scale, alignment and margin
  are common; only the selected treatment's controls appear.
  - `src/defs/type-studio.js` composes actual existing nodes. It is shared by
    the built-in wrapper and the Learn playground. No source drawing algorithm
    or engine code was copied or altered. Falling Characters uses Gravity's
    existing `_layout` for individual glyph stamps, or its compute for whole
    words. Mode 07 accepts a blue Motif input and ring/source/single-pen choices.
  - Built-in-only composition exception: the lab object was promoted by adding
    explicit ESM imports. The stock bake tool only exposes core helpers and
    rejected `typeStudioParams`; it cannot bake this adapter unaided. The actual
    built-in module passed validation and a fresh real-app load. The unusable
    lab-only copy was then removed. Future changes belong in the adapter/wrapper;
    do not import it as a competing custom node or duplicate dependency code.
  - Ten Help starters, catalog/tags/recency, source bundle and node reference.
    Release totals 312 built-ins / 310 node modules / 197 generators /
    72 Help examples. APP_VERSION 2.118 → 2.119; no engine/exporter change.
  - Typography lesson: real editable preview, conditional controls, reset,
    downloaded project, real Focus screenshot and fifteenth text reference.
    Preserve all twelve historical study recipes. Learn now has 36 pages /
    80 patch files (28 current typography, 12 historical and 40 prior).
  - Focused validator checks ten treatments, deterministic geometry, parameter
    effects, pen assignment, fit, long/empty/unsupported text, invalid input,
    shared-algorithm parity, custom motif, Style and point budgets: 558,235
    assertions passed. Ordered catalog → build → check:learn passed with
    23,574 shared Learn checks plus typography/animation checks. Browser
    review exercised all ten app/tutor treatments, text retention, pen changes,
    reset and an actual downloaded INK project (mode 07, 752 paths). No browser
    errors. All ten drawings were visually inspected.
  - `docs/type-studio/` records the real 01 / Contour type Help example:
    14 paths / 4,055 points on 200 × 140 mm. Complete browser SVG and G-code
    match every output path/segment at export precision; rapid moves keep the
    pen up. Source/file checksums and the original recipe are recorded. Machine
    A was the browser default; no hardware was run. Evidence files are not
    plotting presets. The focused validator also rechecks these exports.
  - Inherited limits: 08 only a–z, at most eight lines; 10 uses Concrete Poetry's
    centre-based region test. Fine details can shrink when fitting; larger than
    420 mm working surfaces use bounded resolution. No automatic timeline
    motion; green value wires can drive numeric controls.
  - Daniel approved publication. Regenerated catalog/source bundle/Learn outputs
    and cleared the work claim for integration. The release owner pushes main,
    verifies the exact Pages run and public app/tutorial, then refreshes the
    clean local Claude snapshot. No Claude web-project upload is implied.

- **2.120 — Preview test crop with margins** 2026-10-12 Astra — based on
  `9424d7d2359e85759a5108998f2a19c82ee95604` (v2.119). Daniel asked for
  an A4/A3 test piece of an A2 drawing at its original physical scale.
  - **Test crop** lives in the normal, large (Space) and Focus previews. Four
    presets: A4 210 × 297 / 297 × 210 and A3 297 × 420 / 420 × 297 mm.
    Drag the highlighted frame, click outside it to recenter, or enter X/Y.
    It stays inside the full canvas; a larger-than-canvas preset disables
    test exports instead of silently scaling. Zoom-aware drag uses mm.
  - Daniel's follow-up adds **Margin mm**, 10 mm by default, adjustable on
    all four edges. The outer frame shows the actual paper; the dashed inner
    frame and live drawing-area dimensions show what will be plotted. A4
    with 10 mm margins stays a 210 × 297 mm paper with a 190 × 277 mm
    drawing area. Margin is clipped from the sample, never fitted or scaled.
    SVG/DXF/G-code retain the full paper dimensions and inset path positions;
    the route simulators use the same inset geometry. Filenames include the
    margin. Negative/oversized input is clamped to a valid drawing area.
  - Dedicated **SVG / DXF / G-code test 1:1** downloads clip the evaluated
    paths and translate the chosen rectangle to sample-paper coordinates.
    They never resize or reevaluate the drawing. Exact segment intersections,
    closed-loop seam continuity, pen layers and interpolated point depth are
    preserved. Route optimization applies after clipping. Guides and the
    selection frame are preview overlays only. Use actual size / 100% in the
    receiving plotter program.
  - Focus exports the watched node, including a locked watch while editing
    another node. Its route simulator and the large-preview simulator use
    the sampled paths when the crop is active. An empty crop reports an
    inline message and downloads no empty drawing. External SVG profiles
    keep test G-code disabled and explain using SVG instead.
  - The full canvas, graph evaluation and ordinary exports remain unchanged.
    Crop selection is temporary preview state, reset when loading a patch
    or example; it is not saved as a drawing node. Measure and magnet placing
    modes are exclusive with crop interaction. No machine defaults or
    commands were changed; no hardware was run.
  - New `src/preview-crop.js`, `src/preview-crop-controls.jsx` and focused
    `tools/validate-preview-crop.mjs`; `src/App.jsx` adds overlay, controls,
    dedicated download handlers and Help copy. APP_VERSION and README advance
    2.119 → 2.120. Catalog, source bundle and Learn outputs were regenerated
    with their existing tools. Node totals remain 312 built-ins / 310 modules.
  - Focused geometry checks passed, including a known 210 mm line, source
    immutability, exact intersections, loop seams, pens, point depth and
    maintenance markers. Real Chrome tested four paper presets, actual
    SVG/DXF/G-code downloads, metric dragging under zoom, large preview,
    locked Focus watch, empty crop and External SVG gate. Ordinary SVG and
    saved patch still retain the 420 × 594 mm source. No browser errors.
    The actual **Hiljainen napa** gallery patch was also sampled as A4.
  - Ordered catalog → build → check:learn passed (23,574 shared Learn
    checks plus typography/animation checks). Existing reference export
    provenance remains valid; the ordinary exporter scopes were unchanged.
    Margin checks cover 0, 10, 12.5, 15 and 20 mm in actual browser downloads;
    inset SVG/DXF coordinates and G-code draw moves leave the edge area
    blank. Large simulator controls also fit a 768 px high viewport.
  - Follow-up Y-direction audit: Daniel's LATU screenshot had **Y+ points
    up** enabled but the file header had no **Y flipped** marker. Muusia's
    canvas uses Y down; ordinary and test G-code both respect the machine
    profile's **Flip Y (machine Y up)**. LATU's switch changes only display,
    not file coordinates. Actual asymmetric browser exports checked both
    profile states on a 594 × 420 source, A4 crop at X0/Y123 with 10 mm
    margins, and nonzero machine origin. The LATU parser confirms that
    Flip Y on gives the matching Y-up view and uses sample H=297, never
    source H=420. SVG stays identical. No exporter fix or automatic profile
    override is needed; choose the profile direction to match the machine.
    Evidence: `preview-crop-proof/orientation-qa.json` and actual downloads.
    Browser evidence and source/checksum snapshot are in this chat's
    `preview-crop-proof/` artifact directory. `git diff --check` passed.
  - Daniel authorized publication on 2026-10-12. Release integration owns
    the final validation, commit and push to main, removes the work claim
    in that commit, verifies its exact Pages run and public v2.120 controls,
    then refreshes the clean local Claude snapshot. No web-project upload
    or machine run is implied. Galleria artwork work resumes separately.

- **2.121 — Direction Passes** 2026-10-13 Astra — based on
  `3bc85dc5e767370cc37619698420e5dc52d27cee` (v2.120). Daniel wants an
  existing drawing, including many scattered grid islands, separated into
  horizontal and vertical G-code files for a manually rotated tool. Tip count,
  spacing and footprint are explicitly outside this task; the tool turns 90°
  about its centre between files and input geometry defines the drawing.
  - New `direction_passes` modifier / penout, **Direction Passes**. One Drawing
    input; Preview, Horizontal, Vertical and Other path outputs. Segment angles
    select a pass; adjacent segments stay joined. Corners split, closed-loop
    seams merge within the same direction, and wholly single-direction closed
    paths retain their closed flag. Original positions, sizes, pens, point depth
    and repeated XY/depth points are retained; a split path's stop marker is
    emitted once. No randomness, straightening or geometry compensation.
  - Angle tolerance defaults to 0.1°, bounded below 45° to avoid ambiguous
    diagonals. Preview All/H/V/Other only changes output 0; actual pass outputs
    always remain complete. Other directions are exposed and never silently
    removed. A custom-node prototype was imported and verified in the real app,
    then baked, checked, explicitly staged, and removed from nodes-lab. The
    built-in file is now the implementation source.
  - New `src/direction-pass-export.js` and `src/direction-pass-controls.jsx` plus
    a dedicated App action/pane. Individual H/V/Other G-code files or a single
    ZIP with `01-horizontal.gcode`, `02-vertical.gcode`, optional
    `03-other.gcode`, README and manifest. Empty passes have no file. Routing
    occurs independently within each pass. Automatic per-stroke brush rotation
    is disabled for these manual passes; profile origins, Flip Y, pen-lift,
    feeds, pen changes and start/end snippets remain active. No machine defaults
    or ordinary exporters were changed. No hardware was run.
  - Test crop pass ZIP uses the same physical sample rectangle and margins for
    every pass. Full, Focus and large views expose the downloads; a locked Focus
    watch uses its source. External SVG profiles cannot generate pass G-code;
    choose a Preview direction and use normal SVG export in that workflow.
  - Catalog, tags, recency, source bundle and node reference updated. Editable
    Help starter **Direction Passes · Grid islands** is Grid → Move / Scale →
    Array → Direction Passes on 297 × 210 mm; 49 H / 63 V / 0 Other strokes.
    Source totals: 313 built-ins / 311 node modules / 77 modifiers / 73 examples.
  - `tools/validate-direction-passes.mjs` checks 250 directed-segment conservation
    trials, deterministic output, source immutability, seam joins, tolerance,
    depth, repeated points, stops, preview independence, manifests, empty passes,
    sample coordinates and the actual Help geometry. Prototype and baked browser
    runs downloaded real G-code and ZIPs. Every point of 58 H / 60 V strokes was
    compared with the source through LATU's parser, including origin X5/Y7,
    Flip Y and an A4 1:1 crop with 12.5 mm margin. Other-file retention, Preview
    independence, External SVG gate, Focus and large preview were exercised.
    No browser errors. Evidence is in this chat's `direction-passes/` directory.
  - Focused validators/lint and ordered catalog → build → check:learn passed.
    Existing Learn references remain valid (23,574 shared checks plus the
    typography and animation checks). The generated Learn manifest's version
    and sourceCommit changed; legacy exporter provenance did not need recapture.
    The final v2.121 browser check also passed before release integration.
  - Daniel approved publication on 2026-10-13. APP_VERSION and README advance
    2.120 → 2.121; generated outputs are refreshed for the final release gate.
    Integration removes the completed claim in the release commit, verifies
    that exact commit's Pages run and the public app, then refreshes the local
    Claude source snapshot. Do not import a competing custom node into the
    baked app. Deployment evidence belongs in the chat's artifact directory.

- **2.122 — Muusia Guide** 2026-10-14 Astra — based on
  `aad97135011837efe49f17bb0a2f25f1b8b1c506` (v2.121). Daniel chose an
  internal Muusia-only guide without a model subscription or external service.
  - New `src/muusia-guide.js` supplies deterministic reference lookup, topic
    search, selected-node inspection, graph diagnostics and plot preparation.
    `src/muusia-guide.jsx` renders a live non-modal side panel opened by **Guide**
    in the top bar. English content reuses the existing node catalog and the
    twenty authored Learn node recipes. Search includes common Finnish terms;
    out-of-domain queries return no matches instead of an invented answer.
  - Selected node follows the actual editing selection: description, dynamic
    input/output pins, peer navigation, evaluated numeric wires, stored values,
    per-node slider maxima and mode visibility. Group inputs are labelled as
    parent bindings. Custom definitions and their display predicates are read
    safely, without running node compute functions again.
  - Check patch scans the current level for missing endpoints/ports, mismatched
    data types, duplicate input wires and data/parameter feedback loops. It
    does not assume free optional inputs are failures or claim that an empty
    drawing identifies its cause. A soloed empty Direction Passes preview is
    distinguished from an empty source drawing. Open groups to inspect their
    internals; this is not a recursive whole-document diagnostics report.
  - Prepare a plot reuses the existing Test crop and Direction Passes controls,
    preserving the active profile and original geometry. Drawn XY extents use
    the actual paper, origin and Flip Y; samples use their own height. A pass
    ZIP check covers all three directions regardless of Preview. Locked Focus
    watch and ordinary selected-node export sources are named separately.
    Start/end, maintenance moves and physical tip footprints are outside this
    path-coordinate comparison. No machine commands are sent by the guide.
  - Search can read a topic, select an existing node or explicitly add a node
    through the normal app action, with Undo. It never rewrites the patch while
    explaining it. Nine local step-by-step guides cover basics, wires, empty
    previews, samples, manual direction passes, Y/origin, pens, export and
    animation. Esc from the guide, including its search field, closes it.
  - App changes are limited to the entry/panel, navigation and Machine Setup
    scroll anchor. Ordinary exporters, node computation and machine profiles
    are unchanged. `tools/project-files.mjs` also includes `learn/content.mjs`
    as `learn-content.mjs`, so the source snapshot contains the guide's shared
    knowledge. README documents the local feature. No new node/count change.
  - Focused validator exercises all 311 node modules, live values and fallback,
    custom/group pins and predicates, optional inputs, invalid wires, loops,
    domain search, immutable app data, exact clipping and sample Y coordinates.
    Real browser checks exercised settings updates, peer navigation, search,
    sample G-code downloads (A4 landscape, margin 12.5, origin X5/Y7, Flip Y),
    pass ZIPs, offline guidance, byte-identical ordinary SVG before/after reading,
    Add/Undo, External SVG, diagnostics, group bindings and a narrow viewport.
    Evidence is in this chat's `muusia-guide/` artifact directory. No hardware
    was run. Focused lint and catalog → build → check:learn passed; the existing
    Learn reference exports remain valid, including 23,574 shared checks.
  - Daniel approved publication on 2026-10-14. APP_VERSION, README and the
    node-reference header advance 2.121 → 2.122. Integration regenerates the
    outputs, runs the final release gate and removes the completed claim in
    the release commit, then verifies that exact commit's Pages run and public
    Guide. Refresh the clean local Claude source snapshot after the commit;
    this does not imply a web-project upload. Release evidence belongs in the
    chat's `muusia-guide/` artifact directory.

- **W — Lattice Type built-in preparation** 2026-10-14 Astra — based
  on `a1988aeaa0ffe610b564f2b43e22777816c9af4b` (published v2.122).
  - New `lattice_type` generator in Text & Image, inspired by Daniel's five
    lattice-lettering references. Original orthogonal skeleton alphabet:
    A–Z, genuine lowercase a–z, digits, basic punctuation and Ä/Ö/Å. Case is
    retained; unsupported characters become `?`; 128 characters and `|` rows.
    Broad bowls round while short diagonal staircases retain lattice joints.
  - Crossbars skip already covered stem segments and merge overlapping spans.
    Dots are actual outline circles / chord hatching, not visual-only fills.
    Uniform fill/style coarsening retains every character under 115k points.
    Width, size, roundness, crossbar reach, dot radius/gap, tracking, line gap,
    alignment, margins and optional separate stem/crossbar/dot pens. Entire
    geometry, including projecting decorations and descenders, shrinks to fit.
    Existing typography nodes, helpers, engine and exporters are unchanged.
  - Prototype imported through Node ⇣ in the real app, then baked. Baked
    validator passed; graduated lab removed; ignored built-in explicitly staged.
    Fresh app load and Help → Lattice Type · Transit lattice verified without
    a competing custom definition. Default A4 landscape: 1,756 paths / 9,235
    points. Outline + Separate pens: 468 paths / 6,659 points, three SVG/G-code
    pens. Real exported SVG and G-code segment multisets match computed geometry
    after 0.01 mm export rounding, including circle closure and routing.
  - Focused validator: 123 cases; focused lint clean; all 74 Help examples pass.
    Shared gate passed in order: catalog (314 entries), build, check:learn
    (23,574 checks). Existing Learn exports remain valid. Documentation, tags,
    search catalog, recency, source bundle and Learn manifest updated. Totals:
    **312 node modules / 314 built-ins / 198 generators / 74 Help examples**.
  - Actual UI screenshot, vector/PNG specimens, editable projects and real
    browser exports with SHA-256 proof are in this chat's `lattice-type/`
    artifact directory. Browser export-panel content was saved in full chunks;
    truncated intermediate G-code was removed. No physical plotting performed.
    Standalone local build and dirty source snapshot are supplied for review.
  - Preparation kept APP_VERSION 2.122 and left publication for Daniel's
    review. Daniel subsequently approved the v2.123 integration recorded below.

- **2.123 — Lattice Type** 2026-10-14 Astra — Daniel approved publication of
  the ready lattice-lettering node. Integration advances APP_VERSION, README
  and node reference from 2.122 to 2.123. All 314 built-ins / 312 node modules /
  198 generators / 74 Help examples included. Generated catalog, recency, source
  bundle and Learn manifest refreshed. Final focused validator, examples, lint
  and ordered catalog → build → check:learn passed; existing Learn capture
  provenance remains valid. The ready W entry above records visual and real
  SVG/G-code evidence. Release commit removes the completed claim. Push is
  followed by exact-commit Pages and public Lattice Type/Help verification;
  refresh the clean local source snapshot after that commit. Evidence and
  standalone release build belong in this chat's `lattice-type/` directory.

- **W — parameter visibility audit (local preparation)** 2026-10-15 Astra —
  based on `f074284b4514f16e7b8121fc5b891018cf732720`. Audited all 312 node
  modules / 3,884 parameter descriptors. Reviewed UI applicability rules now
  cover 382 controls in 150 nodes through 292 rules, including Retro Mesh,
  Truchet, Contours, Warp, Video Test,
  math, image inputs, pen palettes and optional feature controls.
  - `src/defs/parameter-visibility.js` composes reviewed predicates into the
    built-in registry. Original compute/overlay functions, parameter keys,
    defaults, options and saved values remain intact. Authored `showIf` rules
    are retained except palette count predicates adjusted to compute rounding.
    Custom definitions are unchanged; predicate errors fail open.
  - Node cards use evaluated parameter values. Inactive wired inputs retain
    only their numeric port and connection explanation; sliders disappear.
    Promoted group controls follow the child's mode. Guide uses the same
    applicability contract and omits unwired inactive current settings.
  - `tools/audit-parameter-visibility.mjs` inventories descriptors and source
    branches. `tools/validate-parameter-visibility.mjs` validates keys,
    descriptor/function preservation, selector combinations, feature toggles,
    live wiring and output invariance when changing newly hidden values.
    Source review avoids hiding parameters which indirectly affect fitting,
    sampling density or other modes. Synthetic image/audio/SVG/point-cloud/map
    fixtures exercise file branches without user files.
  - Focused validation: 250,037 predicate cases and 10,304 hidden-value output
    comparisons across 150 corrected nodes; guide validator and focused lint
    pass. Browser evidence confirms Retro Mesh Hourglass/Laser floor controls,
    inactive wired Terrain, live Terrain 0/1 changing Seed visibility, and
    Truchet Tiles/Loop, Contours terrain/waves, Warp corners/lattice and Video
    Test Card Siemens star/colour bars. Actual browser Retro Mesh Laser floor
    SVG and G-code match unchanged source geometry at export precision (28
    paths / 1,917 points; routing order and reversal allowed); SHA-256 evidence
    is saved in `export-proof.json`. Real captures and reproducible patches are in this
    chat's `parameter-visibility/` artifact directory. No hardware plotting.
  - All 74 Help examples and ordered catalog → build → check:learn pass;
    Learn reports 23,574 checks and existing export/capture provenance remains
    valid. APP_VERSION remains 2.123 during preparation. A standalone local
    build and dirty source snapshot are supplied; the claim is ready.
    Publication/version bump requires Daniel's release instruction.

- **2.124 — mode-specific parameter controls** 2026-10-15 Astra — Daniel
  approved publishing the ready parameter visibility audit. Retro Mesh and
  149 other nodes hide controls unused by the selected mode or feature;
  hidden values are preserved. Inactive numeric wires retain a compact port
  row for disconnecting. Node cards and Guide follow evaluated wired values;
  promoted group controls follow the child's mode. All 314 built-ins / 312
  modules / 74 examples remain available, with unchanged compute/export
  geometry. The W entry above records source review, 250,037 predicate cases,
  10,304 output invariance comparisons and actual browser/export evidence.
  Integration advances APP_VERSION to 2.124 and regenerates catalog/source/Learn.
  Focused visibility/guide validators, all 74 examples, focused lint and the
  ordered catalog → build → check:learn gate pass (23,574 Learn checks).
  Existing capture/export provenance stays valid; the integration commit
  removes the completed claim.
  Verify the Pages run for the release commit and public Retro Mesh controls;
  refresh the clean source snapshot after committing. Artifacts are in this
  chat's `parameter-visibility/` directory.

- **W — 3D Spikes built-in preparation** 2026-10-15 Astra — based on
  `470a2cd3f1e5c8d83f6fa3b4773e624b219d96b3`. New generator `spikes3d`,
  Structural folder, takes existing mesh and style pin types and produces
  projected 2D pen paths. No engine, helper or machine changes.
  - Capsule/Sphere/Torus/Cube bodies, wired normalized mesh and direct ASCII/
    binary STL intake (existing Mesh Slice parser, max 120k triangles).
    Seeded area-weighted triangle samples grow along interpolated or flat
    normals. Lines, six-sided Spikes and Straws; variable length/cone spread,
    normal reversal, orthographic camera and independent host pen.
  - Host-only raster depth clipping retains the exposed ends of back-facing
    strokes; straws do not occlude each other. Silhouette or reduced wireframe
    is optional. Requested size/length shrink uniformly to fit the margin.
    Emitted stroke reservoirs distribute dense-budget thinning across the
    drawing; styles stream in bounded chunks with adaptive gap and preserve
    straight-stroke endpoints. Output stays below 115k points and never writes
    pressure Z. Authored showIf rules expose only applicable controls.
  - Focused validator passes 125 initial lab cases and 130 final baked cases:
    real normal directions, area-weighted sampling, all modes/bodies, actual
    Blob Mesh, ASCII/binary STL equality, malformed meshes/files, immutable
    seeded output, camera changes, pens, extreme wires, bounds and dense styles.
    The dense-cone regression ensures thinning retains axes rather than
    selecting only base rings. The graduated lab copy has been removed.
    Three Help examples give 77 examples total. Node inventory is 315 built-ins /
    313 modules / 199 generators. Catalog/tags/recency/source bundle refreshed.
  - A fresh browser load and Help example loading verify the built-in node.
    Browser also verifies the capsule, Straws diameter controls, actual STL
    loading and Blob Mesh Surface wiring. Wired blob SVG and G-code are captured and
    equal baked geometry at export precision: 1,382 paths / 2,764 points.
    Real screenshots, three loadable patches, export proof and local build
    belong in this chat's `spikes3d/` artifact directory. No hardware plotting.
  - Focused lint, guide validator, all 77 examples and ordered catalog → build
    → check:learn pass (23,574 Learn checks; existing capture/export provenance
    unchanged). APP_VERSION remains 2.124 while prepared locally. A standalone
    build and dirty source snapshot are supplied, and the claim is ready.
    Release requires Daniel's publication instruction.

- **W — Frame Bang and checkbox wires (local preparation)** 2026-10-15 Astra —
  based on `470a2cd3f1e5c8d83f6fa3b4773e624b219d96b3`, continuing alongside the
  ready 3D Spikes work. No publication yet; APP_VERSION remains 2.124.
  - Frame keeps its original five output indices and appends Bang (index 5)
    and Toggle (index 6), ordinary green 0/1 value outputs. Rates 1/1 through
    1/32 presets, Custom Every N frames, or seeded Random Chance %. Displayed
    frame 4 is the first hit at 1/4. Bang pulses for one frame. Toggle derives
    parity from the selected fixed pattern prefix, so scrubbing/exporting need
    no mutable playback state. Keep rate/chance/seed fixed during Toggle loops;
    an even hit count returns to its starting state. Seed hides at 0/100%.
  - App evaluation accepts value wires for check descriptors and converts
    finite values below 0.5 to false, at least 0.5 to true. Wired checkboxes show
    evaluated states and disable manual edits; stored manual values survive.
    Expanded/collapsed cards expose ports and inactive wired settings retain
    their connection rows. ParamRow displays descriptor defaults for missing
    old saved settings, including legacy Frame nodes with empty params.
  - Parameter bindings through group inputs now reach the same evaluator path,
    for numeric and checkbox targets. Group-level checkbox inputs are marked
    wired in cards and Guide. Guide validates checkbox ports and explains the
    threshold. Node API, reference, README, Frame Learn controls and one Help
    example updated; 78 Help examples total, 315 built-ins unchanged.
  - `tools/validate-frame-bang.mjs` runs 1,903 cases, including the actual AST-
    extracted app evaluator: five-port compatibility, fractions, custom/random,
    prefix parity, arbitrary scrubbing, thresholds/fallback, immutable saved
    values, group binding, Guide and actual Spikes geometry. Browser verifies
    pulse at frame 4 and Off at 5, Toggle held at 5, Random repeatability,
    native port connection/disconnection and restored manual checkbox state.
    Both actual SVG × 16 and G-code × 16 ZIPs match all frame geometries.
  - Changed numericParams/evalLevel required fresh Learn reference captures.
    Both were downloaded again through the actual in-app browser: single
    physical-test SVG, and Stack → Pens SVG ZIP with Red hidden, margin 0,
    mirror/numbers/drill off. Bytes match prior references exactly. Provenance
    records fresh selected source hashes and the actual unchanged A — Servo Z
    G-code workflow/profile context. Historical G-code checks and PNGs stay
    untouched; no hardware execution. See learn/README.md and this chat's
    `frame-bang/` artifacts for captures, example patches and export proof.
  - Animation freshness also required eight gallery and three composite real
    SVG-panel recaptures. All ordered path signatures, point counts and page
    dimensions match. Original builders rerun with historical empty Frame
    settings preserved; all seven patch graphs and geometry stay unchanged.
    Their browser records now identify current selected evaluator/Frame sources.
  - Focused 1,903-case validator, Guide, all 78 Help examples, focused lint and
    ordered catalog → build → check:learn pass (23,581 Learn checks). Initial
    build failures identified missing conditional-control explanations and the
    old five-output assertion; both updated without weakening coverage. The
    animation freshness failure was resolved through the actual recaptures.
    Standalone build and verified dirty source snapshot supplied in this chat's
    `frame-bang/` artifacts. Claim ready; not published. Existing ready Spikes
    preparation remains in the checkout and travels with the combined build.

- **W — Bang inputs on every checkbox (local preparation)** 2026-10-15 Astra —
  based on `470a2cd3f1e5c8d83f6fa3b4773e624b219d96b3`, continuing the ready
  3D Spikes and Frame Bang preparation. APP_VERSION stays 2.124; not published.
  - Existing common check support audited across all 298 check descriptors in
    162 modules plus hidden inline Route. Extended `numericParams` to give each
    multi-list option a check descriptor and stable indexed value port, e.g.
    `p:tests[0]`. Test Card's 12 Tests choices bring coverage to 311 inputs in
    163 built-ins. Original array parameters and saved manual choices remain;
    each wire edits only its own choice in the evaluated copy. Group bindings
    use the same path. Custom multi descriptors inherit the same mechanism.
  - Expanded cards render one live checkbox/port per choice; collapsed cards
    expose them too. Inactive wired choices retain disconnect rows. Guide
    recognizes indexed ports and reports each live boolean and source.
  - Test Card no longer silently re-enables Line weight sweep when all tests
    are Off. Missing legacy tests still use its old fallback. Animation batch
    buttons now accept empty paths frames so Bang-off previews can export a
    loop with later drawing. Non-path outputs and External SVG G-code gating
    retain their restrictions. No serializer or machine-profile changes.
  - Expanded focused validator runs 2,527 cases, including every checkbox's
    real evaluator dispatch, group binding, immutable/manual fallback and Guide
    recognition; real Test Card and Spikes geometry tested separately. Test
    Card validator, Guide and parameter-visibility audit pass. Native UI
    verifies all 12 new ports, pulse, held Toggle and actual drag connection /
    disconnection. SVG and G-code ×16 downloaded from blank frame 5; every SVG
    path and G-code drawing coordinate matches computation, including blanks.
  - Two reference SVG downloads and all 11 historical animation SVG-panel
    comparisons recaptured through actual UI after evaluator changes. Bytes /
    ordered path signatures and all seven graphs stay unchanged. Refreshed
    selected provenance and original builders; no hardware execution.
  - Ordered catalog → build → check:learn passes (23,581 checks). Updated local
    standalone build and verified dirty source snapshot supplied. Artifacts in
    this chat's `bang-all-checkboxes/` directory; earlier ready work preserved.
    Claim ready; publication still requires Daniel's release instruction.

- **W — 2D to 3D · Inflate (local preparation)** 2026-10-15 Astra —
  based on `470a2cd3f1e5c8d83f6fa3b4773e624b219d96b3`, alongside the ready
  Spikes and Bang work. New `inflate3d` modifier; APP_VERSION stays 2.124.
  - Closed source outlines define an even-odd planar region, independent of
    winding. Holes and disjoint islands are retained; open paths are ignored.
    Exact segment-distance/sign queries feed an adaptive grid, relaxed Poisson
    interior field and clipped triangle fans. Depth % and Roundness swell the
    skins, with inflated or flat back. Zero/subprecision depth is a flat sheet.
    Fine gaps need detail. Inputs above 6000 points / 256 contours are refused;
    complex input lowers effective detail to cap distance-query work.
  - Output 0 Drawing and 1 Silhouette are projected, fitted 2D paths. Output 2
    Mesh follows the existing centered, longest-dimension-1, 1e-4 triangle
    contract and is independent of preview camera/size/style. Quantized thin
    rim faces are repaired by tiny shared XY lattice adjustments only if all
    incident face windings stay valid; Z and flat backs remain unchanged.
    Mesh feeds actual 3D Spikes and Mesh Slice without an engine change.
  - Surface grid chains each lattice line separately to reduce lifts. Mesh
    edges / Silhouette, optional outline, hidden-line removal, camera, preview
    size, margin and pen controls. Hidden lines use front-face culling plus a
    conservative raster-depth neighbourhood. Dense edge sampling uses one
    pattern regardless of occlusion state. Styles are applied to joined paths;
    adaptive gaps and bounded simplification keep projected output within 90k
    points. Silhouette and drawing share placement. No machine Z moves.
  - Three Help examples: rounded rectangle pillow, a true hole, and a five-lobed
    inflated shape feeding Spikes. 81 examples total; 316 built-ins (314 files).
    Catalog/tags/recency/reference/source bundle/README updated. Prototype was
    imported with Node ⇣, inspected, baked and the graduated lab file removed.
    Fresh built-in browser load verifies depth zero and its conditional fields,
    hole and direct Mesh → Spikes connection. Actual three SVG downloads and
    pillow/spikes G-code downloads match every path / draw coordinate (0.01 mm).
  - Focused validator passes 83 cases of deterministic immutable geometry, manifold edge
    pairing and outward volume, concavity/holes/islands, both backs, thin bodies,
    flat sheets, normalization, camera separation, budgets/styles, real source
    nodes and consumers. Guide, examples and 2,531 Bang/engine cases pass.
    Focused lint and ordered catalog → build → check:learn pass (23,581 Learn
    checks, existing reference export/capture scopes unchanged). Standalone
    build and verified dirty source snapshot supplied. Claim ready; local-only
    artifacts in this chat's `inflate-3d/` directory; no hardware execution.

- **W — 2D to 3D / four more modes (local preparation)** 2026-10-15 Astra —
  based on `470a2cd3f1e5c8d83f6fa3b4773e624b219d96b3`; prior ready Spikes,
  Bang and Inflate work preserved. APP_VERSION remains 2.124; no publication.
  - Extends the existing `inflate3d` definition, now named **2D to 3D**, with a
    Mode selector: Inflate, Extrude, Tubes, Ink height, Depth map. Existing
    input/output indices and normalized Mesh contract remain unchanged.
    Missing saved mode means Inflate. Complete pre-change evaluator output
    hashes for all three Inflate examples (including downstream Spikes) match.
  - Extrude reuses the sampled even-odd planar region, adds constant-height
    caps and wound vertical side walls, retaining holes/islands. Zero depth
    gives an open sheet. Inflate retains its original relaxed geometry.
  - Tubes uses arc-length sampling of open/closed paths with ring/rail preview,
    source-mm diameter/step, polygonal cross-sections and optional open-path
    caps. Closed paths have no seam. Tube components are separate, without a
    Boolean union; tight bends and crossings may self-intersect. Subprecision
    diameters are refused. Sampling adapts to a triangle-work budget.
  - Ink height integrates Gaussian ink along arc length, so re-tessellating
    the same stroke does not change relief and overlapping ink builds higher.
    Source-mm footprint, buildup, base, tonal exponent and smoothing controls.
    Narrow sub-cell ink footprints broaden for stable sampled output.
  - Depth map uses existing `fileImage` intake and `node.data.img` (160 px long
    side); image aspect/orientation retained, light high by default with Dark
    is high reversal. Bilinear sample -> optional smoothing/tonal exponent ->
    closed relief with flat base. Wave study is a file-free Help demo. Image
    pixels survive Save/Load and mode switches. No App/helper/API change.
  - All modes reuse camera/fit, hidden-line removal, style and bounded pen
    drawing output; cameras never deform Mesh. Mode-specific controls hide
    irrelevant settings. New checkboxes get existing Bang inputs automatically.
    Updated catalog/tags/recency/node reference/source bundle/README. Four new
    Help tutorials; 85 total examples, still 316 built-ins / 314 source files.
  - Validator: 217 cases when also given the original saved baseline fixtures;
    mesh structure/normalization, outward edge pairing/volume on ordinary
    solids, extrusion holes/walls, tube loops/open caps, ink buildup and
    re-tessellation, image tones/aspect/inversion, inactive params, bounded
    workloads, frozen inputs, actual evaluator and Spikes/Mesh Slice consumers.
    Existing Inflate 83 cases pass; Bang/engine 2,535 (315 checkbox inputs),
    Guide, all 85 examples, visibility predicates and focused lint pass.
  - Actual browser verifies all four mode previews/controls and Mesh -> Spikes.
    Loaded a real PNG: all 6,912 frozen darkness samples match source pixels.
    Saved/reloaded, switched modes and saved again: exact graph/image equality.
    All four actual SVG/G-code downloads match every ordered path, path-start
    and draw coordinate at 0.01 mm. A fresh app reload loads the new Depth map
    tutorial through Help. No hardware execution.
  - Ordered catalog -> build -> check:learn passes (23,581 checks); tracked
    Learn reference scopes unchanged. Standalone HTML copied byte-for-byte
    from dist and verified dirty project snapshot supplied in this chat's
    `2d-to-3d-modes/` artifacts. Browser policy blocks file: URLs, so the HTML
    itself was not opened through automation; fresh UI testing used the dev
    app at its existing localhost URL. Claim ready; integration/release remains
    a separate user-authorized step.

- **2.125 — 3D surfaces, spikes and animation triggers** 2026-10-15 Astra —
  Daniel authorized publication of the combined ready work above.
  - Adds **3D Spikes** (procedural/wired/STL surfaces; Lines, Spikes, Straws)
    and **2D to 3D** (Inflate, Extrude, Tubes, Ink height, image Depth map).
    Projected drawing/silhouette outputs export as pen paths; real normalized
    Mesh connects the 3D tools. Existing Inflate and five Frame clock outputs
    retain their geometry and port order. Mode-dependent controls and eleven
    additional Help examples bring Help to 85, with 316 built-ins / 314 files.
  - Frame appends periodic/seeded-random Bang and held Toggle. All 315 checkbox
    inputs in 164 built-ins, including individual Test Card choices, accept
    value wires with group support, live states and manual-setting restoration.
    Animation batch exports work when the selected first frame is blank.
  - Release checks: 130 Spikes, 83 Inflate, 217 four-mode/baseline cases,
    2,535 Bang/engine cases, Frame export, Test Card, Guide, 85 Help examples
    and focused lint pass. Real browser path/mesh/file intake/export evidence
    is retained in the preparation entries; no physical machine execution.
    Both reference downloads and 11 animation comparisons were recaptured
    when the evaluator changed, preserving original geometry and graphs.
  - APP_VERSION/README advance together to 2.125. Catalog/recency/source bundle
    and Learn outputs regenerated. Ordered catalog -> build -> check:learn
    passes, including all 23,581 Learn checks. Completed preparation/release
    claims removed in this integration. Publish through the existing main
    Pages workflow, verify its exact release commit and public version, and
    refresh the committed project-file snapshot after integration.

- **W — animated 3D Spikes lengths and browser title (local preparation)**
  2026-10-15 Astra — based on `8865eb2e17c961e2f2dcefd531fc5e7b3456b975`.
  - Adds Length modulation Off/Wave/Noise/Pulse to the existing Spikes node.
    Per-root object-space fields shorten each original seeded length. Depth,
    axis, spatial size and phase controls; Pulse has smooth band width.
    Noise samples a seeded closed phase orbit without consuming placement RNG.
    Off/missing settings and depth zero preserve published coat geometry.
  - Manual phase accepts Frame rot °; automatic Timeline reads the existing
    frame context and runs 1–8 whole cycles per loop. Seed/count/body/length/
    spread/camera held fixed preserve roots and fit. Active modulation fits
    the entire unmodulated coat, including zero-length spikes, instead of
    recentering/rescaling each animated frame. Applies to all mark/body modes,
    including wired meshes and STL. Only applicable controls are shown.
  - One Help example wires Frame -> Modulation phase ° and explains automatic
    Timeline. 86 examples total; node count unchanged (316 / 314 files).
    Catalog/tags/recency/reference/source bundle/README regenerated/updated.
    `index.html` title is now exactly **Muusia**; checked on a fresh browser
    load and in the standalone build. Package name is an internal identifier.
  - 398 focused modulation cases pass, including frozen published default
    fingerprints, per-root variation, exact phase wraps, Noise seam continuity,
    actual Frame evaluator / Timeline equivalence, stable roots and host fit,
    zero troughs, finite extremes, mesh/STL and dense styles. Original Spikes
    130, Inflate 83, 2D modes 214, Bang/engine 2,535, Guide, all 86 Help examples
    and focused lint pass. No new engine/helper/export changes were needed.
  - Actual browser verifies Frame-driven phase, automatic Timeline Play/Stop,
    Wave/Noise/Pulse visibility and title Muusia. All 24 actual SVG and G-code
    frame downloads match every computed path/start/draw coordinate at 0.01 mm.
    Artifacts/proof and loadable Frame/Timeline patches live in this chat's
    `spikes-length-modulation/` folder. No hardware execution.
  - Ordered catalog -> build -> check:learn passes (23,581 checks); tracked
    export references/animation fixtures unchanged. Standalone build, verified
    dirty project snapshot and separate index template supplied locally.
    APP_VERSION remains 2.125; claim ready, not published. Browser automation
    uses the dev app because file: URLs are blocked by its URL policy.

- **2.126 — animated spike lengths and Muusia tab title** 2026-10-15 Astra —
  Daniel authorized publication of the prepared modulation/title changes.
  - 3D Spikes Length modulation offers Wave, seeded Noise and Pulse with depth,
    object axis, spatial size and phase. Manual phase accepts Frame rot °;
    Timeline provides automatic whole-cycle animation. Original sample roots
    and full-coat fit stay fixed while lengths vary. Off/missing settings and
    depth zero preserve v2.125 geometry. Help adds Travelling lengths (86 total).
  - Browser title changes from plotter-patcher to exactly **Muusia** in the
    app template and standalone build. APP_VERSION/README advance to 2.126.
    Catalog/tags/recency/reference/source bundle and Learn outputs refreshed.
  - Release reruns 398 modulation cases, 130 original Spikes cases, Guide,
    all 86 Help graphs and focused lint. Ordered catalog -> build ->
    check:learn passes, including 23,581 Learn checks. The preparation's real
    24-frame SVG/G-code downloads check all ordered paths and drawing/start
    coordinates; their capture remains labelled with its development version.
    No machine/profile/exporter changes or hardware execution.
  - Completed author/release claims removed at integration. Publish through
    the existing main Pages workflow; verify the exact commit, public title,
    new Help example and live Frame phase. Refresh the clean committed source
    snapshot and retain the index template alongside it after integration.

- **2.127 — Mold animated growth** 2026-10-15 Astra — Daniel approved
  publication. Base `38b8b9cb061e9c5f8c6f2e13eb438e9b85d82ca3`.
  New `mold` generator offers Mold (merging lobed growth fronts,
  fixed age contours and maturing spore loops) and Mycelium (persistent branching
  hyphae with outward growth, crowding checks and partial growing tips).
  - Timeline reads the existing frame context directly, from 2.5% germs to
    mature growth; one-frame/no-clock contexts show full growth. It deliberately
    restarts rather than forming a seamless loop. Manual Growth % ignores the
    clock and can receive Frame t through Math ×100. No playback history/cache
    is required; scrubbing and reordered frame exports reconstruct the same
    seeded drawing. Full extents and margins remain fixed across frames.
  - Mode-only controls use native showIf; Growth rings and Spores checkboxes
    inherit the existing Bang/Toggle inputs. Style input and seeded extent
    overlays use the standard contracts. Geometry is 2D plotting, not a mesh
    or machine-Z simulation. 95k pre-style point budget, 14k hypha segments.
  - Two Help patches demonstrate the modes (88 examples total); animation
    panel help now lists all current direct-Timeline families. Catalog/tags,
    source bundle and recency regenerated; 315 node files / 317 built-ins.
  - `tools/validate-mold.mjs`: 132 seeded growth/clock/bounds scenarios plus
    analytic circle contours, persistent completed hypha segments, stable
    spore centers, meaningful/hidden controls, Style and Help invariants.
    All 88 Help graphs and focused lint pass. Ordered catalog → build →
    check:learn passes, including 23,581 Learn checks. Actual Play advances
    Mycelium from 20 initial paths to 728 paths at frame 18/24.
    Typical mature A4 compute measured about 12–21 ms in the local Node run.
  - Real development-app UI exports: 24 SVG and 24 G-code frames per mode.
    Every ordered SVG path/closure and all 415,178 G-code start/drawing/end
    coordinates match pure node output (route optimization off, profile A,
    origin 0/0, flipY off). Capture at development v2.126; no physical plotting.
    Evidence: `mold-growth/export-verification.json` and real UI screenshots
    in this task's visualization directory. APP_VERSION/README advance to 2.127.
  - Release reruns the focused validator and all Help graphs, then the ordered
    catalog → build → check:learn gate. Completed claim removed at integration.
    Publish through main Pages, verify the exact commit and public examples,
    and prepare a clean committed source snapshot. Claude upload is a separate
    operation; a local snapshot does not update the Claude project.

- **2.128 — Type Studio → 2D to 3D** 2026-10-16 Astra — Daniel reported
  blank Tubes for `12 / Text made of text` and poor conversion in other
  treatments and approved publication after the local fix. APP_VERSION/README
  advance to 2.128.
  - Root cause: entire sources above 256 paths / 6000 points were silently
    refused. The reported No Signal source has 395 paths / 1318 points.
    Intake now accepts 30000 paths / 120000 points. Shared `2d3d-source.js`
    allocates tessellation across the complete drawing, preserves real letter
    corners even with a large Tube step, and keeps caps inside the triangle
    budget. Sources whose minimum geometry cannot fit are still refused.
  - Inflate/Extrude add Path interpretation Auto / Closed outlines / Stroked
    paths and source-space Stroke width mm. Auto chooses strokes for open or
    dense sources; select Stroked paths explicitly when animating/changing
    density. Stroke sweeps keep closed glyph loops hollow; overlaps are
    separate solids, not Boolean unions. Existing ordinary filled-region
    baselines remain byte-identical. Ink height refines thin footprints within
    its bounded grid. Depth map behavior is unchanged.
  - New Help graphs: 3D Typography · Text tubes and 3D Typography · Extruded
    pen strokes. For tiny lettering use approximately 0.5–1 mm Diameter;
    6 mm can obscure gaps even though all source geometry is now accepted.
  - Checks: 75 typography→3D cases across all ten Type Studio treatments,
    83 baked Inflate cases, 220 multimode cases, 558235 Type Studio checks,
    all 90 Help graphs and focused lint pass. New cases include exact corner
    retention, full source intake, closed/outward stroke solids, physical
    width/depth, depth zero and the real graph evaluator.
  - Actual development UI: reported source with original 6 mm / 90° settings
    is nonempty; readable A2 0.5 mm tube view and A4 Hairline Extrude inspected.
    Every coordinate in two SVG exports (3030 / 9026 paths) and 32220 A4
    G-code travel/draw coordinates matches pure node output at export precision.
    Route optimization off, machine A, origin 0/0, flipY off; no hardware run.
    Evidence: `typography-3d-fix/export-verification.json`, actual patch/export
    files and UI screenshots in this task's visualization directory.
  - Ordered catalog → production build → check:learn passes (23581 checks).
    New Help names use the 3D Typography prefix: Learn's numbered Type Studio
    fixture family intentionally remains the original ten treatment examples.
    Release repeats focused validation and the ordered catalog/build/Learn gate,
    removes the completed claim and publishes through main Pages. Verify the
    exact deployment commit and public example before reporting publication.
    A fresh committed source snapshot is prepared; Claude UI upload is separate.

- **2.129 — Move / Scale motion** 2026-10-16 Astra — Daniel requested subtle
  relative motion of two Moire Discs, implemented in the existing transform.
  Daniel approved publication together with Moving Lines. APP_VERSION/README
  advance to 2.129 for the joint release.
  - Motion Off preserves static output, including six v2.128 origin/nonuniform
    scale fingerprints and old patches with no new params. Sway, Orbit and
    Breathe animate translation and/or proportional scale around the existing
    origin. Static Move offsets remain the movement centre. Travel is an
    amplitude in mm; Scale swing multiplies both X/Y scales without changing
    their ratio. No clipping or auto-fit is added.
  - Timeline follows ANIMATE using frame index / frame count and integer Cycles;
    the last sample avoids duplicating the first. Manual ignores the clock and
    scrubs Phase °, including a green Frame rot ° wire. Phase also offsets
    Timeline. Only relevant controls are shown; custom-origin fields are now
    hidden for the other origins. Guides use the same frame and resolved paths
    as geometry to show the origin and centre trajectory.
  - Help: Move / Scale · Moire orbit (fixed ring disc plus a 3 × 1.5 mm orbit)
    and Moire counter-motion (two 2°-separated hatch discs, opposite Sway phases).
    Both A4 examples stay within 12 mm margins throughout the loop. Use 48
    frames for preview/export, Cycles 1 and Scale swing 0 for subtle translation.
    ANIMATE/Help copy and the Learn transform guide document the new motion.
  - `validate-move-scale-motion.mjs`: 158 cases for legacy output, analytic
    quarter-phase positions, loop sampling, scale anchors/ratio, hidden-control
    invariance, immutable inputs, metadata, actual Help evaluator and Frame wiring.
    Existing Direction Passes trials, all 92 Help graphs and focused lint pass.
  - Actual development UI: Play progressed from frame 2 to 19 of 24. Breathe
    hides Travel controls; both moire examples inspected. Actual 24-frame SVG
    and G-code ZIP downloads have 24 distinct poses; all 643488 SVG points and
    646560 G-code start/draw/closing coordinates match node output at 0.01 mm.
    Route optimization off, machine A, origin 0/0, flipY off; no hardware.
    Evidence lives in this task's visualization directory `move-scale-motion/`.
  - Move / Scale is tracked by the physical-plot Learn reference. Downloaded
    the original five-path A4 fixture again through the real UI: SVG bytes are
    identical, and scoped source provenance is refreshed. Historical G-code
    evidence/screenshots remain unchanged. Learn's old static transform image
    is explicitly labelled as predating Motion controls; conditional references
    explain every new hidden field.
  - Regenerated Learn fixture files explicitly add Motion Off defaults; the
    physical SVG was recaptured after regeneration so its exact patch checksum
    matches. Rebuilt the original animation-composite with its existing tool,
    exported the full 36-frame SVG ZIP through the actual UI, and compared all
    278381 points. Historical comparison signatures and all 24/36/48-frame
    geometry are unchanged; composite browser provenance is refreshed. The
    six unaffected gallery captures are untouched.
  - Final ordered catalog → production build → check:learn passes (23596
    checks). Release repeats both focused validators and all 94 Help graphs,
    then the ordered gate, before integration on base 7085586.

- **2.129 — Moving Lines (same release)** 2026-10-16 Astra — Daniel requested a second
  animation node, referencing davidope's Instagram post DeiGVCAjeUg, then
  explicitly corrected the scope to **only lines, no eyes**. The implementation
  contains no eye, ring, vortex or closed-path generator. Default output is
  straight moving open segments; travelling waves are optional via Amplitude.
  Included with Move / Scale motion in Daniel's approved joint release.
  - New standalone `moving_lines`, Generators / Organic & Flow. No data/Style
    inputs; one Paths output. Own Streaks/Continuous selector, track count,
    angle, physical arc-length segment/gap, seeded length variation/stagger,
    wave amplitude/wavelength/row phase, direction, clock, cycles/phase and pen.
    Timeline uses frame index / frame count; Manual accepts Frame rot ° through
    Phase. Integer cycles loop without a duplicated endpoint. Continuous
    straight lines are deliberately static, and unused clock/wave/streak
    controls hide. Margin clips after rotation with no per-frame fit.
  - Uniform work limits keep all tracks: curve samples, effective wavelength
    and minimum pattern period adapt to the full field. No point-prefix
    truncation. Only open paths are emitted, preserving stroke direction.
    Lab prototype and baked source match; the graduated lab copy was removed.
    Inventory: 318 built-ins / 316 files, 201 generators / 77 modifiers.
  - Help: Moving Lines · Passing streaks and Moving Lines · Travelling waves.
    Both work directly with ANIMATE; use 48 frames for a smoother preview.
    `validate-moving-lines.mjs` passes 595 lab and baked cases, including
    analytic straight positions/lengths/phase shifts, sine tracks, complete
    finite clipped fields, hidden controls, loops, real evaluator and Frame
    wiring. All 94 Help graphs and focused lint pass.
  - Actual development UI verifies hidden wavelength controls at amplitude 0
    and hidden streak controls in Continuous mode. Both examples exported as
    actual 24-frame SVG and G-code ZIPs: all 21884 straight and 295777 wave
    coordinates match node output in each format, with 24 distinct poses per
    example. Every exported path is open. Route optimization off, profile A,
    origin 0/0, flipY off; no hardware. Evidence and UI screenshots are in
    this task's visualization directory `moving-lines/`.
  - Ordered catalog → production build → check:learn passes (23596 checks),
    including Move / Scale changes. Release removes both completed claims and
    publishes main through Pages. Verify the exact deployment commit and both
    public examples before reporting publication. Refresh the committed source
    snapshot; this does not upload files to the Claude project.

- **2.130 — dense stroke 3D repair** 2026-10-16 Astra — Daniel reported blank
  Organic Rings → Torn → 2D to 3D Inflate / Auto (screenshot at 17:26).
  On A4, the exact parameters give 6095 paths / 47246 points; on A2, 8788 /
  67142. Ordinary tube rings for every small dot would require about 748k /
  1049k triangles before any extra sampling, above the 120k mesh limit.
  - `2d3d-source.js` turns closed marks no wider than Stroke width into compact
    solid stamps, avoiding inverted, self-overlapping tiny loop sweeps. Inflate
    uses a faceted bipyramid (or flat-backed version); Extrude uses a capped
    four-sided prism. Footprint extents include the requested stroke width.
    Marks retain their source positions; overlaps are separate solids.
  - Adaptive RDP tolerance is used only when the complete curve allocation
    exceeds the remaining budget, capped at one eighth of the physical stroke
    width. Normal feasible curves retain the previous corner tolerance. Flat
    sheets reserve their actual two-face segment cost. Every nondegenerate
    curve/mark receives geometry; only already-zero-length Torn fragments are
    ignored at intake. Minimum geometry must still fit the finite mesh cap.
  - Overloaded Tubes uses the same fallback at its Diameter, preserving side
    count, step and cap settings. Normal tube/region output baselines remain
    unchanged. Ink height / Depth map are unchanged. Tiny stamps are deliberately
    faceted, and Roundness primarily shapes the swept curves at this density.
  - Reported A4/A2 Inflate now yields 100984 / 115528 triangles; Extrude yields
    112612 / 115500. The A4 valid source allocates 5989 marks + 104 curves (two
    zero-length Torn fragments); A2 allocates 8665 + 122 (one zero-length).
    New Help graph: Surface study · Torn organic rings, at the reported settings.
    Depth 42% is very tall for thin strokes; try 4–8% for a shallow line relief.
  - `validate-dense-stroke-3d.mjs`: 28 cases, reported A4/A2 graphs in four modes,
    complete allocation, physical approximation bound, outward closed isolated
    stamps, flat backs/sheets and adaptive tube controls. Existing 83 Inflate,
    220 multimode and 75 typography cases pass; all 95 Help graphs and lint pass.
  - Actual development UI reproduces and inspects Depth 42% and 4%. Real A4
    SVG/G-code exports at the original 42% contain 27455 paths; all 58513 SVG
    points and 58573 G-code start/draw/closure coordinates match node output.
    Route optimization off, profile A, origin 0/0, flipY off; no hardware.
    Evidence: `dense-stroke-3d-fix/` in this task's visualization directory.
    Captures were made on local v2.129 / base 7fc30e4. Daniel authorized
    the joint v2.130 release with the Merge repair below; final ordered
    catalog → production build → check:learn passes (23596 checks).

- **2.130 — complete Merge outputs (same release)** 2026-10-16 Astra — Daniel's supplied
  `debug nodes.muusia.json` reproduces missing Organic Rings halo dots and the
  entire BG Fill → Negative Space branch after Merge. Both node computations
  were correct. `evalLevel` silently replaced every >120k-point output with a
  path-count-scaled prefix; this reduced the 9,473-path / 148,512-point Merge to
  just 7,654 paths / 58,991 points, losing the later source details and branch.
  Removed that global post-compute truncation. Nodes still bound generator work;
  graph evaluation, grouping and export now preserve complete existing outputs
  and payload fields. No source node, rendering approximation or export
  coordinate semantics changed. The Node API documents this distinction.
  Repro fixture `tools/fixtures/merge-complete.muusia.json` contains only the
  supplied graph/canvas, with its output id repaired to the actual Merge (114);
  no machine/profile data is committed. `tools/validate-merge-complete.mjs`
  checks the real evaluator, both input orders, pen separation, every closed
  dot loop, an individual >120k-point path, metadata and actual SVG/G-code
  coordinates. Browser SVG exactly matches all 9,473 ordered paths; G-code
  matches all 157,241 drawing/travel/closure points at 0.01 mm plus the saved
  profile's pen-up return to origin. Route optimization off, Flip Y on,
  zero origin, original saved Viivain Gentle profile; no hardware.
  Actual UI artifacts and screenshot: local visualization `merge-complete/`.
  Since evalLevel is tracked, both Learn reference exports were actually
  recaptured (physical SVG and both Stack sheet bytes unchanged), along with
  all six animation studies and the composite as 36-frame SVG ZIPs. All 252
  frames match the current evaluator/exporter exactly. Capture records updated
  only after this comparison; historical Learn screenshots/G-code remain
  historical. Existing ready dense-stroke 3D work remains in the same tree.
  Validation: reported-patch/export regression, 2,539 Frame/Bang engine cases,
  BG Fill validator, 95 Help graphs and 28 dense 3D cases pass; ordered shared
  release gate passes: catalog, build, 23,596 Learn checks. Existing lint
  warnings in App are unchanged; new regression validator has none.
  Daniel authorized publication of both repairs as v2.130. Claude project files
  will be prepared as a clean committed local snapshot after integration;
  preparing these files does not upload them to the Claude web project.

## Hard-won pitfalls (keep)

- Extracting a function into helpers.js must take its module-private
  dependencies with it. `parseSVG` moved in C0 but `M_ID`/`parsePathD` and
  friends stayed in App.jsx as dead code; the ReferenceError surfaces only
  when a user loads a file (undetected from the C0 split until v2.105). Vite does not
  cross-module-check free identifiers. Any helper that is only reached via
  `onFile`/user action needs a Node validator that actually calls it.
- A GRADUATED LAB FILE IS NOT A SHIPPED NODE, AND A BAKED NODE IS NOT A
  DOCUMENTED ONE. `bake.mjs` writes `src/defs/nodes/<key>.js` and the lab file
  is deleted by hand afterwards; if the new file then misses `git add`, nothing
  complains. The app keeps working for the rest of the session because Node ⇣
  registered the def in memory, the validator keeps passing in baked mode, and
  the loss only surfaces when the node is missing from the palette after a
  refresh or a deploy. v2.89: hands was validated at 84 checks, committed as
  "add hands validator, drop graduated lab file" with the node itself absent,
  and the source survived only as a chat attachment — `nodes-lab/` is not even
  gitignored, the file was simply never staged. Its doc batch was then deferred
  by one session and forgotten too, so the node sat in the build untagged until
  the next release's patch reported one node missing from TAGS.json. After every
  bake: `ls -l src/defs/nodes/<key>.js`, `git add -f` the explicit path, read
  `git status --short` for the `A` line, and run the doc batch in the same
  sitting.

- SENTINELS IN dist MUST BE STRING LITERALS. Vite minification renames every
  local identifier, so `grep -c someVarName dist/index.html` returns 0 even
  when the feature is in the build (v2.81: `rArrow` greppd 0, feature was
  fine). Grep dist for GUI text or another string literal ("Unlock watch",
  a node key, a param label); identifiers are only valid sentinels against
  `src/`.
- A LAB FILE IS NOT IN THE BUILD. Node ⇣ registers a custom node in the running
  session only, so a node developed that way works perfectly for weeks and is
  absent from `dist` — no validator can catch it, because the node is fine. Bake
  before shipping, and grep the built `dist/index.html` for the node KEY as part
  of the release check, not just for the version string.
- When one table has to live in two files, make a validator PARSE the second
  copy and compare it to the first. Controller's layout table sits in the node
  (which pin is which) and in src/live-input.jsx (which control writes which
  param); a drift between them wires a pin to the wrong control while every
  other test stays green. Mutation-test the comparison itself, or you have only
  added a check that always passes.
- Giving each value its own natural unit sounds tidier than one shared unit and
  is usually the opposite. Controller briefly stored degrees, press counts and
  0/1 in separate per-control parameters, which forced Out min..Out max to apply
  to some layouts and not others and needed a parameter per control. Collapsing
  everything to normalised 0-1, mapped once by compute, removed a third of the
  node and made the range, the snap, the keyboard nudge and the panel readout
  one code path.
- A NORMALISING FIT silently converts a size control into a density
  control. Chain fitted its drawing to the margin box, so Link size never
  changed the drawing at all — it only changed how many hatch rungs were packed
  in before the scale-down, which reads as a density knob and was reported as
  "the size parameter is broken". Fit must SHRINK ONLY (`Math.min(1, ...)`),
  and any spacing quoted in millimetres has to be divided by that shrink or it
  is not the millimetres the label claims.
- Drawing the SAME rng() TWICE inside one route is how an orthogonal generator
  grows diagonals: Circuit computed a corner's displacement and then recomputed
  it for the point that had to share the coordinate. Finite, in bounds, in
  budget, and wrong — only a render caught it. Any node whose premise is a
  constraint (right angles, symmetry, planarity) needs that constraint asserted
  directly; and never CLAMP a point back into the box, because clamping x and y
  independently moves a corner off its own axis. Reject the route instead.
- Offsetting a curve along its own normal AMPLIFIES the source curve's faceting
  by the compression ratio at corners, until the error rivals the spacing
  between offset points and the offset edge steps backwards. The fix is density
  in the raw construction plus an arc-length resample, not a bigger tolerance.
- A canal surface's boundary circle is NOT perpendicular to the tangent where
  the radius varies: it is pulled back by r·r' and shrunk by sqrt(1 - r'^2).
  Drawing the naive circle puts the surface inside its own neighbouring spheres,
  the visibility test correctly calls those points hidden, and the tube renders
  as torn shreds (Knot Tube). Related: sample a parametric spine by ARC LENGTH
  before estimating curvature — where a Fourier or Lissajous parametrisation
  crawls, the samples bunch and the curvature estimate explodes, pinching the
  tube at a bend that is not sharp.
- Clamp ORDER matters when several bounds apply to one array: smoothing can
  RAISE a value, so a curvature clamp has to be reapplied after it, while a
  Lipschitz sweep only lowers and can safely come last. And a generous floor
  (`Math.max(0.25, ...)`) placed outside the clamp silently overrides it
  exactly where the clamp mattered most.
- An oracle can be wrong in the node's favour AND against it. Knot Tube's
  envelope test first measured penetration into the whole union of spheres and
  failed the correct code, because two strands of a knot fuse on purpose and a
  point of one buried inside the other is a correct picture of a merged solid.
  Narrowing the window did not fix it either. The right test was the analytic
  envelope condition (F = 0 and dF/ds = 0), which is immune to fusion — when an
  oracle fails, ask whether it is measuring the invariant or something adjacent.

- Era-patch INSERTIONS can land inside the anchor's enclosing scope and stay
  syntactically valid: a function expression dropped into an array literal
  turns the next template-literal element into a tagged-template CALL — the
  build passes while the host function dies at runtime and the inserted
  function never reaches module scope (the v2.50 toDXF/toSVG incident).
  Review `NEW + anchor` vs `anchor + NEW` on every insertion edit, and give
  every extract-and-run validator a smoke test of the neighbour function.
- Era-patch changes to App.jsx can VANISH silently if a later session
  rewrites App.jsx from an older base (the v2.44 DRO regression: module file
  survived, integration gone). Cheap insurance: after any session that
  touches App.jsx wholesale, grep for sentinel strings of past era patches
  (e.g. `DroPanel`). Re-running an era patch is correct ONLY when its target
  has demonstrably reverted to the unpatched state — the OK/MISS anchor
  report is the proof either way.
- Version bumps via `sed` fail SILENTLY when the assumed current version is
  wrong (the "v2.45" mislabel: the repo had moved to 2.52 in other sessions,
  sed matched nothing, and the feature shipped under an unbumped version in
  a mislabeled commit). The `grep -o 'APP_VERSION = ...'` line after every
  bump is not decoration — READ its output before building. Between chats
  the repo moves: verify version numbers in command sequences against the
  working copy, never against the previous session's state.
- Validator auto-switch PREFERS BAKED: re-opening a lab file for an
  already-baked node and running the validator silently tests the OLD baked
  node — the v2.54 session saw 14 "failures" that were just the new tests
  hitting the 2.47 bake. The `[lab]`/`[baked]` tag on the first output line
  is the tell — READ it. Bake before validating whenever the lab file is a
  reincarnation of a baked key.
- Browsers do NOT overwrite downloads (`name (1).ext`) — irrelevant post-C0 for
  code, still true for any downloaded file.
- Param descriptor FIELD NAMES are engine contract, not convention: a select
  param uses `options`, NOT `opts`. The inspector renders
  `def.options.map(...)` unguarded, so a wrong field name throws the moment
  the node's param card paints — and React unmounts the whole tree, i.e. the
  app goes WHITE the instant the node is added from the palette (v2.63
  Sheets). Worse, a hand-written validator can PASS the broken node when it
  asserts against the same wrong assumption; the v2.63 validator checked
  `sel.opts` and reported ALL OK. Read the field name out of an existing
  `src/defs/nodes/*.js` (or the inspector's renderer in App.jsx) before
  writing any descriptor, and make the validator assert the real field —
  same rule as the real-helpers rule, applied to descriptors.
- Injected helper RETURN SHAPES bite the same way: `fontStrokes` returns
  `{strokes, width}`, not an array. `for (const s of fontStrokes(...))`
  throws on a non-iterable and whites out the app (v2.62 Stack View sheet
  numbers). There is no error boundary in App.jsx — ANY throw inside a
  module's render or effect takes the entire UI down, so a feature that
  "crashes the browser" is almost always a contract typo, not a
  performance problem. Prove new helper use in a Node harness that imports
  the REAL `src/defs/helpers.js` before shipping.
- `bake.mjs` requires the lab file to BEGIN literally with `({` — a header
  comment above the literal fails the precheck with
  `SKIP <key>: expected ({ ... }) wrapper` (v2.63 Sheets). Documentation
  comments belong INSIDE the object literal, as the first thing after `({`.
  Same family as the IIFE rejection: the precheck is textual, not a parse.
- React overlays must HIDE, never UNMOUNT, cached-canvas content: a
  per-sheet visibility checkbox that renders `cond ? null : <div>` drops the
  canvas element, and when it remounts the draw effect does not re-run
  (visibility is not in its deps), so the sheet returns BLANK (v2.63 Stack
  View). Use `display: "none"`. Any `useEffect` that paints into a ref'd
  canvas has this hazard wherever conditional rendering can unmount it.
- NODE_HELP-style strings may contain escaped quotes: regex-replacing doc strings
  needs `(?:[^"\\]|\\.)*`, plain `[^"]*` breaks on `\"`.
- Chain-walking regexes over `else if (M === "...")` must anchor on the quoted
  string, not `\([^)]*\)` — option labels contain parentheses.
- Test assertions must not measure pinned endpoints when checking smoothing.
- `import.meta.glob` order = filename order; palette groups sort alphabetically.
- macOS Quick Look scales tall SVGs to window width and shows only the top —
  judge exported tiles in a browser tab or by validator, never by space-bar
  preview (a "slicing bug" in 2.30 investigation was exactly this illusion).
- Custom-node sandbox (NODE_HELPERS) must list every helper the NODE-API
  documents — a missing one fails silently as an empty node.
- Validator harness helpers must be verbatim copies of src/defs/helpers.js —
  stubs or drifted snippets pass in lab mode and fail (or worse, silently
  under-test) in baked mode. When lab and baked runs disagree, diff the
  harness helpers against helpers.js first.
  - helpers `hash2`/`noise2` REQUIRE the seed argument: a 2-arg call computes
  `undefined + x` -> NaN -> bit-ops -> ALWAYS 0, silently. Eighteen call
  sites in the v2.55 session produced constant-offset "jitter" and dead-
  straight "worms" before this was caught - the user literally described
  the bug ("copies of each other with a small offset") before the code
  audit found it. The tell: noise-driven variation that looks like a
  CONSTANT shift. Every hash2/noise2 call gets a seed, no exceptions.
- Node ⇣ collision guard refuses imports for already-baked keys (by
  design, the truchet lesson) - iterating a baked node happens via
  bake + dev-server HMR with the lab file as the working copy, never via
  browser import. Symptom of forgetting: "the slider does nothing" while
  editing the lab file - the browser is running the old bake.

## Roadmap / ideas

**Viivain multimaterial platform:** [VIIVAIN-ROADMAP.md](VIIVAIN-ROADMAP.md)
contains the full tool/material backlog, twelve combined-process examples,
shared parameter model, hardware development and Muusia process planning.
The proposed five-phase order is liquid manipulation → surface manipulation →
advanced tool control → digital printing → adaptive generative processes.
Keep the released Brush / Ink Decay software MVP separate from pending physical
mounting, ink/Z/drying measurements and fan/duct construction. The existing
multi-tip brush change and wet-media vacuum workflow below complement this plan.

Frame-sequence export as single ZIP · per-pen time estimates · value ports on
promoted group params · multi-tip brush tool change (servo) · zoned vacuum table
workflow for wet media · registration marks for mega sheets · SimView zoom ·
GitHub nodes library curation · surface compute errors on the node card
(engine currently swallows compute exceptions silently) · built-in Truchet
"Chain strokes" opt-in backport (def false to keep old patches byte-identical;
see Truchet Multiscale).


### W — 2026-11-12: Viivain manual pens and raised macro controls

Installed macro page run button above parameter scroll (minimum height 72 px),
Macros home item third, group grids top aligned. Kept pen menu and all saved
pen/holder XY offsets. Both touchscreen and Mainsail Pens page omit Automatic;
installed PEN_MODE rejects AUTOMATIC and load always selects manual mode.
Updated actual-machine needle macros: calibration requires 3 mm below and 5 mm
above paper; lift work Z5 F300. Needle active at startup with calibration invalid
prevents existing delayed PREPARE. Restart verified ready, unhomed, print_time 0;
no physical movement issued. Need home, paper XY zero and needle surface zero
before next job. Stored offsets checksum unchanged. Backup in
output/needle-test/viivain-baseline-backup-20261112/.
Hardware source remains local in the older primary checkout; do not overwrite
current main with the full primary diff.
Liike pending changes separately integrated and published at 73118d3, Pages
run 43294386022 succeeded. Public Liike byte-identical to tested build. Latu and
Print older local copies already superseded by current public versions.
Liike 170 tests/typecheck/lint, Latu 75, Print 7, machine 62 and Learn 37914 passed.

### W — 2026-11-12: Surface Composer architecture review

Phase 1 is complete; implementation plan in
[MUUSIA-SURFACE-COMPOSER.md](MUUSIA-SURFACE-COMPOSER.md). Reuse existing mm-based
graph evaluation, preview and vector exporters. Preserve Mega Canvas / Roll
paths; transform new strip paths into local coordinates and reuse
`cropTestPiece` instead of adding another rectangle clipper. Model paper width,
printable width/offset and physical gap separately. Prototype order: geometry,
image mapping, editor, project persistence and individual/ZIP PNG export.
Existing `buildZip` is text-only; use the existing fflate dependency for PNGs.
512 dots / 72 mm / 203 dpi are inconsistent inputs; calibrate before physical
production. Latest Print already emits 256-row ESC/POS blocks but still limits
each job to 4096 rows, so long strips need a later job-contract extension.
Fetched origin/main 73118d335153e76fb051fc75f99eee44866c2ac7 (App 2.177);
primary HEAD remains 6f5c0dff60c65765b2ae340446eafabe339c3250 (local App 2.131).
Do implementation in a new worktree from current main, preserving primary work.
Mega Roll (14 cases), Mega Canvas and Preview Crop validators pass on both local
and fetched-upstream sources. Docs-only, no app/hardware changes or publication.
Next task: `src/surface-composer.js` and focused geometry validator, then UI;
follow the plan's browser-export/provenance gates when integrating app changes.

### W — 2026-11-12: Surface Composer geometry foundation

Architecture and implementation plan: [MUUSIA-SURFACE-COMPOSER.md](MUUSIA-SURFACE-COMPOSER.md).
Local branch `codex/surface-composer`, based on 73118d335153e76fb051fc75f99eee44866c2ac7,
in `/private/tmp/muusia-surface-composer-20261112`; primary checkout preserved.
New `src/surface-composer.js`: validated serializable metric strips, centre-based
clockwise rotation, reversible local/global transforms, paper/printable corners,
path Image Mapping via existing cropTestPiece with depth/path metadata preserved,
parallel tiling at arbitrary angles, independent Z/print ordering, paper hit tests,
physical bounds and material consumption. Physical/printable width, printable
offset and paper gap are separate. No sheet-length cap; allocation guard 4096 strips.
New validator: 18 tests pass, including 200 round trips, analytic diagonal clips,
loop seams/depth/maintenance, stable IDs, actual paper gaps, hidden/overlapping
paper and bad input. Existing Preview Crop, Mega Canvas and Roll validators pass;
focused oxlint, catalog, build and 37,914 Learn checks pass. Initial build attempt
used an older dependency tree missing pdfjs-dist; isolated npm ci fixed it without
changing package files. No App/UI/export/profile changes or version bump.
User offered the online Epson: one 512x660-dot calibration receipt with 400-dot
X/Y spans sent through existing Print service, job 6b696c5b77ab4fc8afef7c54495dde8f
reported done. User measured both 400-dot spans as 56.6 mm: about 7.067 dots/mm
(179.5 dpi), implying a 72.45 mm width for 512 dots. Scale measured on paper;
paper width and printable offset still unmeasured. This is NOT a new Surface UI
export. Measurement saved per printer; generic material defaults unchanged.
Next: shared content placement and raster mapping (plan step 2), then visual
editor and project/PNG export. No publication or hardware configuration changes.
Local geometry commit: `ad1747ee62da5c51e03e5a69ccc1e493519cd00e`; prepared source snapshot in
`/private/tmp/muusia-surface-composer-snapshot-20261112` (not uploaded).

Side calibration follow-up: original 100 mm reference test measured left 4.6 mm /
right 3 mm. Balanced raster columns 1..499 (instead of 1..510) printed via existing
USB service, job a8af9b342a3f4de0ba8c72b995aca72c. User confirmed BOTH margins
as 4.6 mm. Use this verified symmetric crop for the later Epson profile; do not
assume a centred 512-dot area or promise a 4 mm left edge. No printer settings
changed; exact paper width remains inferred and the 100 mm span was not separately
reported. Calibration artifacts and shared work state contain the measurements.

### W — 2026-11-12: Surface Composer content placement and raster mapping

Plan steps 1 and 2 now complete on `codex/surface-composer`; new
`src/surface-render.js` shares one aspect-preserving content placement between
evaluated vector paths and original RGBA pixels. Source/global/strip coordinates
stay separate. Reuses stripTransform and cropTestPiece; preserves path depth,
pens and maintenance metadata. Contain/cover, source rotation, white outside the
source/surface, alpha-over-white and nearest/bilinear sampling are explicit.
Raster plans report requested physical size, actual pixel extent and X/Y density
separately. Paper-area output retains blank unprintable margins; printable-only
output starts at the strip's printable offset. Immutable geometry snapshots and
absolute row coordinates yield identical pixels for arbitrary block partitions.
Memory guard: 1,048,576 pixels per RGBA block, width at most 16,384 pixels; no A-size
length cap. Two-metre test uses measured 400/56.6 dots/mm, 512x14135 raster rows.
Existing receipt server is unchanged and still limited to 4096 rows per job.
Focused validator has 16 passing tests; geometry's 18 tests and Preview Crop pass.
Focused oxlint, catalog, production build and all 37,914 Learn checks pass.
Actual raster diagnostic (not an editor screenshot) in local visualization
artifacts `surface-mapping-proof`: source, 12 individual PNGs, composed comparison
and parameters. No app UI, version bump, public release or additional printing.
Next: plan step 3, visual editor and graph/image selection; then persistence/PNG
export. Reuse this module rather than fitting a source independently per strip.
Local content-mapping commit: `557745f4de8a65ab8b69f65b9c0022817b1a1743`.

### 2.178 — Surface Composer visual editor and project persistence (local)

Toolbar Surface Composer opens `src/surface-composer.jsx` / scoped CSS: graph
output or original PNG/JPEG/WebP image, fixed metric surface, vertical/horizontal/
diagonal generation, preserved manual layout, paper drag, orange rotation handle
(Shift 15°), blue length handle (anchored start), numeric strip/material fields,
independent Z/print order, visibility, add/duplicate/remove, labels/reference,
zoom/pan/fit and local Undo/Redo. Drag drafts stay inside the component; graph
evaluation memo depends on source and dimensions, never individual strip movement.
Reuses existing evalLevel via `surface-session.js`, including nested group bindings.
SVG content is defined once and clipped by the same physical/printable corner
geometry; preview-only minimum line weight and optional dense-path thinning.
Existing Mega Canvas / Roll controls are reachable from mode tabs and unchanged.
Versioned surface session saves in normal project JSON, including original image
(8 MB / 25 MP limit), source node/group path and edited strips. Missing surface
resets on old project loads; Help examples also reset it. Invalid field is rejected
before changing the graph. Default nominal 80 mm paper uses 4.6 mm side margins;
exact paper width remains unmeasured. PNG/strip printing UI is not implemented yet.
Validation: 44 focused tests (18 geometry, 16 raster, 10 session with ACTUAL App
evaluator + Grid/Value/group bindings), focused oxlint, catalog, build, all 37,914
Learn checks. Existing tracked evaluation/export scopes unchanged; no capture
hashes bypassed/updated. Build-generated Learn manifest bumped to 2.178.
Actual browser: graph and original-image sources, diagonal layout, pointer move,
move zoomed, rotation/length handles, numeric values, invalid material recovery,
visibility, duplicate/remove and keyboard Undo, legacy Roll transition, old-project
reset. Save/Load/Save preserved complete 34-strip surface exactly; source PNG
byte-identical; underlying graph unchanged. Browser warning/error log empty.
Editor screenshot and 23-strip freeform demo saved in local visualization directory
`surface-editor`. Dev app runs at http://127.0.0.1:5192/; browser marked deliverable.
Local only, no push/publication or printer/config changes. Next: individual PNG
and full PNG ZIP/manifest exports using existing block renderer. Run the shared
gate and real browser download checks for that integration.
Local editor commit: `68348718c05d7058ba23b259d41e790722dc36e9`.

### 2.179 — Surface Composer roll budget and selective printing (local app)

Surface & paper shows total visible-strip metres plus editable per-strip feed/cut
allowance, compared with roll length minus manually entered used paper and reserve.
Defaults: 80 m roll, 1 m reserve, 20 mm allowance. No paper sensor or automatic
used-roll accounting is implied. Sticky footer repeats total and fit/shortfall.
Print / continue defaults to ONE chosen strip/range. Select any visible strip and
start/end mm; original global artwork mapping stays fixed. A completed partial
range advances its cursor; a completed strip selects the next, without sending it.
User starts that next strip after cooling. Consecutive remaining-strip printing is
an explicit transient checkbox for short work; never saved/restored. Stop after
current cancels preparation or subsequent jobs, not a running physical strip.
New surface-production.js owns budget/ranges/cursor/validated persisted settings;
surface-print.js uses actual App evaluation or original image, calibrated scale
400/56.6 dots/mm, safe columns 1..499 and bounded raster blocks. One 2 m strip is
ONE job, never separate queue jobs per block. Nominal 80 mm profile; actual paper
width remains unmeasured. Pending UUID stored before send, idempotent request,
unknown network result retained; reload recovery checks only, never auto-resends.
Layout Undo preserves production records; busy UI prevents edits during a run.
Existing local server gains /api/strip-capabilities and /api/strip-jobs, raster
512 x <=65535 rows, <=6 MB request, idle queue/Clock-off check and same USB worker.
Initialise once, 256-row ESC/POS chunks, selected cut only at end. Normal receipt
4096-row limit unchanged. Terminal image history bounded to 32 MiB.
Print service installed on print.local with old SHA verified, empty active queue
and Clock off, Python compile check, atomic replacement and user-service restart.
Backup /home/print/muusia-print/server.py.before-surface-20261113-001303. New caps,
USB ready and queue 0 verified. No physical print or printer/config/macro change.
Validation: 51 focused JS tests (18 geometry/16 raster/10 session/7 production),
9 Python tests incl HTTP idle/idempotence/Clock/cache and byte-exact 2 m/one-cut
ESC/POS; focused lint, catalog, build and 37,914 Learn checks passed. No tracked
export scope/provenance bypass. Actual browser dry-run: 2000 mm image -> 14135
rows as one job, 450–550 mm range -> 707 rows and same-strip cursor 550, explicit
two 100 mm graph strips -> two jobs; four jobs/four cuts, no extra default job.
Budget shortfall/fit, save/load, and unchecked consecutive on reload verified;
browser warnings/errors empty. New long-strip hardware output awaits paper test.
App/screenshot/saved project at http://127.0.0.1:5192/ and local visualization
surface-production directory. Live service deployment receipt there too.
APP_VERSION and generated Learn manifest 2.179. Local app only, no push/publication.
Next: individual PNG and full PNG ZIP/manifest exports using existing block
renderer, then appropriate browser download checks and the ordered shared gate.
Local production commit: `eca08e316660b32b796a93c8de46e11ec87725d3`.

### W — 2026-11-13: Surface Composer 3 m physical test

At Daniel's request, loaded a prepared 80 x 3000 mm image-mapping project in
local 2.179 with three end-to-end 1000 mm strips. Continuous wave/diagonal,
10/100 mm ruler, part numbers, crosshairs and eight-tone patches; wide reference
lines at 10/990 mm per part (980 mm span). Each strip sent individually through
the ACTUAL Surface Composer UI to live USB service. Three 512 x 7068-row jobs,
cut after each, all server done. User explicitly confirmed cooling readiness
before parts 2 and 3. No automatic next job; final cursor 1000 disables resend.
Jobs: f139efc8a83847cfa10d363930c439ae, 9a5e19ef16f645329f23f66918c7b52f,
698a979715664e4abfd13e362b29514f. User's final paper-quality and dimensional
measurements still pending; server done alone does not establish those.
Reproducible original PNG, initial and actual browser-saved after-print project,
job receipt and real UI screenshot in local visualization surface-3m-test.
No source change, version bump or publication.

### 2.180 — Surface Composer PNG and ZIP/manifest export (local)

Export PNG saves one selected WHOLE visible strip or all visible strips in print
order as a ZIP with manifest.json. Full physical paper with white margins or
printable-only crop; measured Epson density default, optional 150/300/600 dpi.
Preserves original image colours, graph pen colours and fixed global mapping;
0.3 mm graph strokes. Physical print start/end cursor and job records unchanged;
no printer API call. Manual single-strip cooling default remains unchanged.
New surface-export.js reuses existing geometry/raster plans; streams bounded RGB
scanlines through fflate zlib into CRC-checked PNG chunks, then optional ZIP.
No full-height canvas. New surface-source.js is exact extraction of existing
print source preparation, shared by both paths; print module re-exports old name.
PNG pHYs density plus UTF-8 iTXt exact geometry; ZIP manifest includes stable IDs,
visible numbers, independent print/Z order, positions/angles/corners/material
widths, filenames, pixels, density, physical target and rounded raster extents.
PNG paper metres exclude production feed/cut allowances. Print at actual size,
fit-to-page off. Resource budgets: 100 MP/strip, 250 MP/run, 128 MiB output,
existing 16384 px width/1048576 px RGBA block limits. Oversize fails explicitly;
Cancel checked between blocks, no partial file. Busy UI prevents geometry edits,
physical prints and close during export; Cancel remains available.
Validation: 58 focused JS tests incl 7 PNG/ZIP tests with independent CRC/inflate
reader, colour/alpha/margins/density/UTF8, ordering/hidden/overlap/rotation,
100000-row streaming, cancellation and bounds. Focused lint, catalog -> build ->
37914 Learn checks passed; no existing export provenance hash/capture changes.
ACTUAL browser downloads: 1 m full PNG 566x7068; three-part ZIP matching standalone
PNG byte-for-byte; printable-only 501x7068; 10 m PNG 566x70672; red Grid 0/45/137
angle ZIP (three 566x1838, hidden fourth excluded). Independent reader verified
all chunks/ZIP CRCs/headers/manifest; >23000 red pixels per graph PNG, blank side
margins. Opened actual 45-degree output for visual inspection. Browser cancellation
and oversize 600 dpi rejection passed. Actual browser Save after export preserved
surface exactly incl image source, hidden paper, cursor and job record. No console
warnings/errors. No paper printed, service/config changes, push or publication.
APP_VERSION and generated Learn manifest 2.180. Real UI screenshot, actual files,
saved projects and verification.json in local visualization surface-png-export.
Dev app http://127.0.0.1:5192/. Next: generative Fan/Radial/Progressive/seeded Random
layouts in existing strip model, then Independent Content and assembly map.
Local PNG export commit: `5b8a8d2bcdbb29258ebcc14ec751f3aae6feb768`.

### 2.181 — Unified Mega Canvas/Roll editor and freeform papers (local)

Mega Canvas and Roll tabs now stay inside Surface Composer, reusing the SAME
paper objects, global content mapping, editor controls/handles and zoom/pan.
Freeform layout checkbox or any paper movement/rotation/resize enables manual
geometry. Regular sheets/roll strips are starting layouts; Generate is explicit
and undoable. Paper dimensions/count/seam are draft generator settings; generated
settings are stored separately. Roll piece length affects exports without
splitting physical paper objects. Blue screen-width dashed lines show piece
boundaries through rotated papers. Full printable width follows edited paper
width when originally full-width. Number fields commit the actual input value on
blur/Enter, avoiding a stale value during rapid input/focus changes.
New surface-layouts.js builds/validates legacy pitches and composition metadata.
Projects add surfaceLayouts version 1 with independent Sheets/Roll sessions;
original surface remains Strips. Missing field initializes on first open from
old canvas/mega fields. Invalid slots reject before loading graph; inconsistent
grid geometry becomes freeform, invalid generated geometry rejects. Tab changes
preserve source, paper geometry and production records. Old mega fields retained
for regular compatibility. Compact graph-panel launcher replaces duplicate UI.
New surface-vector-export.js calls ACTUAL existing sliceMega/sliceRoll for regular
output. Freeform uses shared clipPathsToStrip and cropTestPiece in paper-local
coordinates, retaining pen/depth/maintenance; existing slicers supply production
marks, fontStrokes supplies correct paper/piece labels. Existing SVG/DXF/G-code
engines receive per-paper/per-piece W/H, no fitting or machine-axis rotation.
Selected/all papers export as one file or current ZIP; 8192-piece/128 MiB guards.
Image sources use shared PNG. Source SVG is full artwork, NOT an assembly map.
PNG manifest adds layoutFamily; sheet PNG names and ZIP names identify family.
Sheets display count, area and combined length; rolls keep metre/roll budget.
Machine work-area overflow is shown. Direct Epson panel only Strips or nominal
80 mm Roll; manual single-strip cooling workflow unchanged. No physical commands.
Legacy selected-graph animation batches and magnet-jig exports remain available
for matching regular layouts. Freeform/different-source layouts use their dedicated
exports, and the regular jig controls are hidden, so stale regular-grid files
cannot be downloaded. Freeform animation batches and magnet-jig files are future
work. Existing tracked export functions/state/event attributes unchanged; source
provenance records compared against 5b8a8d2 and equal; no capture hash bypass.
Validation: 66 focused JS tests incl 8 new composition/export checks using actual
App slicers, metadata/depth/rotation/continuity/short pieces/persistence/invalid
inputs. Existing 14 Roll cases, portrait Mega and Preview Crop passed. Focused
lint clean (App retains existing warnings); catalog -> build -> 37914 Learn pass.
ACTUAL browser: old-project import, four regular sheet SVGs byte-identical to
old UI, sheet drag/24-degree rotation and Undo/Redo; regular reset/Undo; Roll
14-degree rotation, move and 1050 mm length, 400 mm parts with 250/150 mm ends;
200 mm parts: 11 G-codes with 50/150 mm ends; selected Roll six DXFs; four sheet
SVG/DXF/G-code files, both PNG ZIPs and original image-mapped sheet PNG.
Independent artifact check mapped 5757 actual SVG vertices back to original
source grid within SVG rounding tolerance and checked Roll boundary matches,
G-code local bounds and DXF extents. Save/Load/Save retained all three complete
sessions, original PNG bytes and root graph exactly; no browser warnings/errors.
Actual screenshots, downloads, demo project and verification.json in local
visualization surface-mega-roll. App 2.181 at http://127.0.0.1:5192/; not pushed or
published. No printer-service/config changes or physical output in this phase.
Next: Fan/Radial/Progressive/seeded Random layouts, Independent Content and
assembly map. Freeform animation batch export is a separately bounded follow-up.
Local unified editor commit: `db7af97bea78531b9234feaccd6a92f461aac003`.

### 2.182 — Fan/Radial/Progressive/seeded Random arrangements (local)

Arrange papers now works in all three existing paper families. Uses visible
papers in print order, preserves stable ID/list/Z/print order, widths/printable
margins and source. Settings alone are drafts; Arrange applies one undoable
freeform pose change and fits the camera only. Existing Generate controls define
paper count/sizes first. Hidden papers do not move. No source fit or physical
resizing except explicit Random length variation. Manual editing remains intact.
New surface-arrangements.js: Fan shared pivot with centred spread, Radial start/
sweep without a duplicate full-circle endpoint, Progressive horizontal centre
spacing + angle step, Random centre bounds + angle range + saved uint32 seed.
Random uses existing mulberry32 with stable per-ID hash; hiding another paper
cannot reshuffle the rest. Optional ABSOLUTE min/max paper lengths are sampled
without cumulative reapply drift; position/angle draws independent of length
checkbox. New variation advances seed modulo 2^32 and applies in one Undo step.
Optional arrangement settings persist independently in surface and both
surfaceLayouts sessions; old files retain geometry and receive UI defaults.
Invalid settings reject before graph changes. Print range resets to 0/end on
arrange; pending print record retained. No automatic print or continuation.
APP_VERSION/generated Learn manifest 2.182. Existing graph/export helpers,
machine profiles, server and tracked export source scopes unchanged.
Validation: 74 focused JS checks incl 8 new arrangement tests: analytic fan top
centres, full/partial radial angles, print order, progressive steps, seeded
bounds/repeat/hidden-ID invariance/absolute lengths, immutable material/production,
all-family roundtrip, fixed-source mapping, 4096 papers and invalid parameters.
Focused lint, catalog -> build -> 37914 Learn checks passed. No provenance bypass.
ACTUAL browser: all four presets on sheets; Fan Undo/Redo 24 ->135 ->24 ->135;
Random repeat saves identical; seed +1 and Undo; hide paper 4 and arrange keeps
others exact. Progressive Roll and Radial Strips keep independent per-family
settings. Actual Save/Load/Save retained all three sessions and root exactly.
Downloaded 4 Fan SVGs, 4 Random SVGs, 11 Progressive Roll SVGs, 3 Radial Strips
PNGs and 4 Random sheet PNGs. Independent check reprojected 6916 actual SVG
vertices onto original source grid within SVG rounding tolerance; PNG metadata/
dimensions matched saved paper geometry. No console warnings/errors. No new
physical print/plot, service changes, push or publication.
Real screenshots, saved per-preset/all-family projects, actual downloads and
verification.json in local visualization surface-arrangements. Dev app remains
http://127.0.0.1:5192/. Next: Independent Content, then assembly map; freeform
animation batches and magnet-jig files remain separately bounded follow-ups.
Local arrangements commit: `6f1d448238ff01c884e9212f37274784de316813`.


### 2.183 — Independent Content, assembly PDF and detachable end labels (local)

Implementation base: `6f1d448238ff01c884e9212f37274784de316813`, branch
`codex/surface-composer`, feature worktree `/private/tmp/muusia-surface-composer-20261112`.
Primary checkout's existing work is preserved. No push or app publication.

All three Surface Composer paper families support per-paper Independent Content
and mixed mapped/independent papers. Graphs use original physical W/H and the real
engine with optional ctx.surface, including bound groups. Resume crops the original
full-paper evaluation. Image sources repeat with their own aspect-preserving fit.
Surface Context is a new math node (11 numeric outputs); its prototype was actually
imported with Node import, tested, baked, and lab source removed. Example:
`docs/examples/surface-context-assembly.muusia.json` (Paper # -> Grid vlines).

Assembly PDF contains actual graph/image artwork, visible paper IDs and print/layer
order, A/B/C/D body corners, dimensions, every pair's centre dX/dY/distance, nearest
edge gap/overlap, bearing and rotation delta. Roll includes explicit machine-piece
indices, ranges and start A/B coordinates; labels are included once at the tail.
Numbers, registration, dimensions, pair tables and PDF artwork are configurable.
Limits: 128 visible papers, 1M artwork vertices, 8192 machine pieces, 128 MiB output.
Diagrams are scaled; coordinate tables use mm (2 decimal places).

End labels default Off, with Attached and Tear-off options. Body origin, pitch and
size never change. PNG and paper vector exports append the label; SVG cut paths
remain separate files, not automatic G-code drawing moves. SVG bridge width is
editable; Epson's left bridge is fixed by its cutter. Paper totals include label
length and a separate adjustable mechanical-feed estimate for thermal output.
Print service supports optional tearAtRow: body -> GS V 66 0 partial cut -> label
-> final cut, in one atomic queue job. One strip and manual cooling remain default.
Print service backup: `/home/print/muusia-print/server.py.before-end-label-20261113-015304`.
Installed SHA256: bab43255b82d13b40046f492d5f6313897dc51275866da58cc135d8430b12248.

One actual UI/live USB test: `34ce718bdd2740b8b2c6395bfdc9f558`, 100 mm range
of original 260 mm strip + 32 mm label; raster 512 x 934, tearAtRow 707. Service
reported done; UI advanced cursor to 100 mm and stopped for cooling. No second
job. Physical bridge and blank feed gap await user's optional measurement. Do not
claim physical tear quality or exact feed length has been verified. Live job history
can export its raster preview; replay the full label/cut setup from Surface Composer.

Validation: 86 focused JS tests, Surface Context contract, 10 Python Print tests,
focused lint, catalog (359 modules/361 registered nodes), production build and
37914 Learn checks passed. Existing tracked svg-workflow/physical-plot export
source records are unchanged. Actual browser validated mixed modes/Undo, graph
1/2/3/4-line PNGs, SVG/DXF/G-code files, rotated image PDF, optional annotations
off, Roll piece ranges and exact Save/Load/Save equality. Final seven-page PDF
rendered with Poppler and visually inspected. Build uses pdf-lib 1.17.1.

Artifacts: `/Users/daniel/.codex/visualizations/2026/11/12/01a1d172-3f43-72a0-91d6-0585656a8b60/surface-assembly/`
contains actual assembly.pdf, rendered pages, real browser projects/exports,
composer.jpg, validation.json and physical/service records. APP_VERSION and Learn
manifest 2.183. Follow-up: physical inspection; optional freeform animation batches
and freeform magnet jigs.

Local implementation commit: `a4a324ee7d70ee10ff05121dc1aef3e30ba9d44c`. Clean snapshot refreshed and all copied hashes verified. No project upload or publication.


### 2026-11-13 — End-label left bridge physically confirmed

Daniel inspected the short USB test `34ce718bdd2740b8b2c6395bfdc9f558`
and confirmed: “Lappu jäi vasemmalta kiinni” (the label remained attached at
the left edge). This verifies the intended left attachment for the tested
body/label partial-cut sequence. Bridge width and the blank gap from cut to
first text were not measured. Keep the editable extra cutter feed at its
20 mm estimate; no scale, margins or cutter settings changed. No additional
print was sent. Implementation remains local 2.183 at `a4a324e`.


### 2.184 — Visible edge-angle arcs and degrees (local)

Base: `38fb61b9c3812cf29b390432f5447579e41c34cc`, branch `codex/surface-composer`.
Daniel requested angle arcs at the paper-edge junctions in the Assembly overview,
using the supplied annotated screenshot. `src/surface-angles.js` finds physical
edge intersections and measures the visible opening sector between identified
paper edges (AB/BC/CD/DA), respecting layer order and hidden papers. A lower
background paper does not erase visible seams; upper papers hide covered edges.
These openings differ from the signed paper rotation delta in the existing table.
Parallel/disjoint edges have no invented intersection, and flat 180-degree
boundaries do not acquire an angle arc. The user's layout has six visible openings:
87.4, 97.1, 28.9, 92.6, 61.1 and 144.0 degrees.

Shared settings add optional `assembly.edgeAngles` (default true, validated boolean).
The preview shows magenta arcs and degrees; they pause during pointer gestures and
recompute on release. `Edge angle arcs + degrees · preview / PDF` toggles the marks,
independently of dimension and relation tables, and persists in project files.
The PDF draws arcs, extension/leader lines, degree labels and paper-pair/J IDs at
the real junctions. A legend identifies both measured edges. More than six junctions
adds a complete junction table with angles and vertex coordinates. PDF labels use
one decimal degree; the existing two-decimal rotation/distance tables remain.
No artwork, paper pose, output raster or print service changes. No physical print.

Validation: 93 focused JS tests (six new analytic geometry/occlusion/rotation/
parallel/persistence tests and a dense-junction PDF appendix test); focused lint,
catalog, production build and 37914 Learn checks passed. Existing tracked export
source records unchanged. Actual browser verified toggle off/on, rotation/Undo,
and exact Save/Load/Save equality. Actual seven-page browser PDF rendered and
visually inspected; all six labels and edge identities extracted from the PDF.
App and generated Learn manifest 2.184; local only, no push/publication.

Artifacts: `/Users/daniel/.codex/visualizations/2026/11/12/01a1d172-3f43-72a0-91d6-0585656a8b60/surface-angles/`
contains assembly-angles.pdf, page PNGs, the real composer screenshot, toggle-off
PDF, project round-trip files and validation.json. Physical left end-label bridge
remains confirmed by Daniel's prior test; blank feed gap remains unmeasured.

Local edge-angle implementation commit: `5097233b1aa88af4c0df08dd79d28dfe6b89db74`. Clean source snapshot refreshed and all file hashes verified.


### 2.185 — Measured Epson end-label feed allowance (local)

Base: `5097233b1aa88af4c0df08dd79d28dfe6b89db74`, same feature worktree.
Daniel supplied annotated IMG_3525.jpeg for physical USB test
`34ce718bdd2740b8b2c6395bfdc9f558`: paper start -> artwork line 23 mm;
artwork line end -> partial cut 2 mm (explicit green-gap measurement);
partial cut -> label text top 18 mm. The test graph starts its line at local
8 mm and the label number starts at local 3 mm. Thus both start measurements
indicate about 15 mm of blank feed before the raster. Additional material for
one internal body/label cut is about 2 + (18 - 3) = 17 mm. This is a derived
allowance, not an X/Y scale measurement or exact total paper-length measurement.

Machine-readable provenance: docs/MUUSIA-EPSON-END-LABEL-CALIBRATION.json.
New assembly defaults use cutterFeedMm 17 instead of the previous 20 mm estimate.
Explicit saved values remain intact; the active Strips test project's value was
updated to 17 through the actual UI and saved. Existing ordinary per-strip
start/final-cut allowance stays 20 mm; label length is still counted separately.
The body raster, source scale, clipping, cut commands and server are unchanged.
Mechanical blank start/tail material lies outside the artwork body coordinates;
trim feed material to body dimensions when assembling. No new print was sent.

Validation: 94 focused JS tests, focused lint, catalog, production build and
37914 Learn checks passed. The new budget test verifies a 3 mm saving per internal
cut relative to the former estimate, no duplicate accounting, saved overrides, and
unchanged label geometry. Real UI verified 17 mm and preserved the 100 mm resume
cursor; the saved project and measurement photo are local artifacts under
`/Users/daniel/.codex/visualizations/2026/11/12/01a1d172-3f43-72a0-91d6-0585656a8b60/surface-end-label-measurement/`.
APP_VERSION/generated Learn manifest 2.185. Local only; no push or service update.


### 2026-11-13 — Surface Composer 2.185 publication authorized

Daniel explicitly requested publication. origin/main is
`73118d335153e76fb051fc75f99eee44866c2ac7` and is an ancestor of the tested
feature implementation `4f7b2cf80c0d2554b9bfd19d017ec3e147346159`; no source
merge is needed. Release includes unified Mega Canvas/Roll/Strips, generative
arrangements, independent per-paper content, long single-strip printing with
manual cooling, PNG/vector exports, Assembly PDF with visible edge-angle arcs,
and the measured Epson end-label allowance.

Pre-publication checks repeated: 94 focused JS tests, Surface Context contract,
10 Python Print service tests, focused catalog, production build and 37914 Learn
checks passed. Public release workflow is deploy.yml on main; publication must
be verified against its exact commit/run and the actual public app. No additional
physical output. Primary checkout's unrelated dirty work stays untouched.


### 2.185 — Surface Composer published and publicly verified

Published release source: `9d5624e4146c330a21fc24b2e9e12ebee462ae22`.
Exact GitHub Pages run `43397200074` completed successfully (build and deploy):
https://github.com/Bambi8000/Muusia/actions/runs/43397200074
Public app: https://bambi8000.github.io/Muusia/

Actual public browser displayed v2.185 and Surface Context. Loaded the portable
public smoke project, opened all three paper families and verified independent
content, all six degree-labelled edge arcs, the 17 mm feed allowance and
consecutive printing Off. Exported a seven-page Assembly PDF from the PUBLIC app;
all six angle values and edge identities were verified in its contents. Exported
a 707 x 1188 PNG with the expected single red body line and appended label.
No physical print was sent during release verification.

Public index.html SHA256 is byte-identical to the locally tested production app.
Public Learn returns HTTP 200. Preflight: 94 focused JS tests, Surface Context
contract, 10 Python Print tests, catalog, build and 37914 Learn checks passed;
GitHub's own build and Learn gate also passed. Public screenshot, actual PDF/PNG,
fixture and release.json: surface-publication in the thread artifact directory.
Primary checkout's unrelated work remains intact. Completed publication claim
removed. Source snapshot must be refreshed after this final documentation commit.

Final publication documentation commit `5f4ec588289641971973aa070750ecfa4be74309` also deployed successfully in exact Pages run `43397745018`; public app SHA256 remains byte-identical to the tested production app.


### 2026-11-13 — Long Ribbon, Kaisla and 80 × 1000 mm preset (primary checkout)

Implemented in `/Users/daniel/plotter-patcher`, whose app is v2.131, separately
from the newer `codex/surface-composer` worktree. No commit, push, live service
installation or physical print was made in this task. Preserve the pre-existing
working-tree changes.

Ribbon adds Shape Long with Line/Pleated/Channels, orientation, physical repeat
periods and tail distance. `src/defs/ribbon-long.js` bounds lateral room without
shortening the spine, samples the full length and coarsens extreme requests
uniformly below 100k points before Style. All older Ribbon hashes remain intact.
Kaisla is a new Nature generator: full-height tapered stems, bounded sway/lean,
physical joints/leaves and optional feathery/cattail heads, below 120k points.
Four real Help examples and matching SVG/editable projects are under
`output/long-rolls/`; toolbar preset is Receipt 80 mm × 1 m.

User also authorized extending this checkout's normal receipt route. Shared
`src/receipt-format.js` sets width 512 and max height 65535. Thermal rendering
uses 1024-row strips for long receipts, preserving the original one-canvas
raster for <=4096 rows. LATU parses full-length JSON/ESC/POS and previews in
1024-row canvases. Local minimal `print-server/server.py` accepts corresponding
Base64 body sizes and keeps its existing initialize-once, 256-row ESC/POS,
one-final-cut transport. The actually deployed Pi server has more recent
Surface Composer/end-label/package features: DO NOT replace it with this
checkout's older minimal server. A live update must port the normal receipt
limits into that version while preserving its idle/Clock/strip safeguards.
Normal receipt width-fit is still not calibrated 1:1: 80 × 1000 mm -> 6400 rows
(about 903 mm at 180 dpi). The calibrated Surface Composer is a separate route.

Validation: 62 long-roll geometry cases (1/3/10 m, both orientations, narrow
canvases, extreme budgets), 1545 Organic + 760 Angular Ribbon checks and legacy
Line/Ring checks pass. All 103 example structures, catalog/recency, focused lint,
77 LATU tests and 3 Python server tests pass. Python HTTP/USB-output test writes
only to a temp file; long ESC/POS checked byte-for-byte up to 65535 rows.
`tools/validate-receipt-browser.html`: 10 real-canvas checks pass, including
10 m line continuity, long animation export and old short-receipt pixel identity.
Actual UI: preset shows 80 × 1000; Help loads both nodes; Kaisla 512 × 6400 export
opens in LATU as six 1024-row canvases plus 256 rows, visible head details.
Main and LATU production builds pass. Learn validation has two pre-existing
SVG provenance failures from the already-modified `src/machine.js` (svg-workflow
and physical-plot captures); these unrelated capture records were not rewritten.


### 2.189 publication verified

Implementation commit 73d7cef153bf61362b6fa233553bf3681b03f048 was pushed to
origin/main. Exact Pages run 43411850913 succeeded (build, 37914 Learn checks and
deploy). Public Muusia displays 2.189; Size preset sets 80 x 1000, both new Ribbon
and Kaisla Help examples load. Public Ribbon Long produces 32 paths / 26432
points; public Kaisla three-metre cattails produces 137 paths / 39851 points.
Actual public DOWNLOAD RECEIPT FILE yields 512 x 19200 rows. Browser console has
no warnings/errors. No physical print or Pi service install occurred.

Public app SHA256 7543b18bdfe1ccbe27d3551c7e4048d255197f1e667596119f5fa8c33df5011d
and public LATU SHA256 86b1956e75939b598af1baed461f5486b984330557bdc4622938dfa63d80fe91
match the local tested production files exactly. Public Learn returns HTTP 200.
Screenshot, actual public receipt and release.json are under the chat artifact
directory long-rolls-publication. Clean local source snapshot at
/private/tmp/muusia-long-rolls-snapshot-20261113: 93 files checked against their
manifest SHA256s; refresh it after this documentation commit. It is not uploaded.
The original primary checkout remains dirty and older; its other work is intact.


### 2026-11-13 — Live Print long receipt size limit fixed

Daniel reported "Print failed: Request body is too large or empty" after the
2.189 publication. Actual print.local service still used MAX_HEIGHT 4096 and
MAX_BODY 400000. Verified its server/dashboard/native/package source hashes
match the published version exactly before the four long-receipt edits.
Installed the already-tested 2.189 server and dashboard changes with an idle
queue, Clock off, backups and automatic rollback on failed readiness.
Backup: /home/print/muusia-print/before-long-receipts-20261113-125854; previous
job history and available receipt data were preserved there before restart.

Installed server SHA256 ad40c2572f18d210b12133a770dc9c12816b080a5aef7e0304d4aa0674b65ee5;
dashboard SHA256 b80d51a3e1c6c318975bb0bd73e9486858df66399e5c3dcb15d2ebab0f3edac9.
Native fonts, Print packages, Surface guards and cut behavior were unchanged.
Service is USB-ready, queue 0, Clock off. Actual running normal POST /api/jobs
accepted 19200-row and 65535-row body sizes past its body-size guard; deliberately
invalid cut values stopped both probes before queueing. Valid /api/inspect calls
accepted both complete receipts and preserved every bitmap byte. Largest request
5592419 bytes. No jobs were created and no physical print was sent.
Evidence: print-long-runtime-fix/runtime.json in this chat's artifact directory.
The user can retry PRINT RECEIPT without a new app publication.


### W — 50 m receipt publication and USB recovery, 2026-11-13

Isolated implementation: /private/tmp/muusia-receipt-50m-20261113,
branch codex/receipt-50m, commit 730e6c26abf9eb8baf483fb3a90d8c45c8b05c17.
Muusia 2.190 published successfully: exact Pages run 43422962847; public
index.html and LATU byte-identical to tested local production files; Learn 200.
Shared gate passed 37914 checks; 24 Python Print tests, 106 Surface, 79 LATU,
12 real-browser receipt cases and focused oxlint passed. 50 m = 353357 rows,
32 MB request,64 MB import; LATU has bounded 4096-row window.

The requested 10 m Ribbon test 09c079ecee9f446fb10b181122cfed39 failed
after R9216 (1304.064 mm), then printed bitmap bytes as text (IMG_3536.jpeg).
Service stopped; Daniel power-cycled printer. Installed acknowledged USB
transport: 32-row bands, exact GS(H fn48 process-ID responses, initial probe,
30 s response deadline, fault latch preventing further USB sends after failure.
USB zero-length IN packets are handled without mistaking them for EOF.
Four paperless probes passed. 2 m recovery 7093f36e855048db90a1638186dcc3b0
finished in 57.14 s with all 14135 rows and final cut acknowledged.
Physical inspection is still pending: async question asks whether Ribbon and
reference lines remain intact after R9216. DO NOT send another 10 m job until
that answer is available. Original 10 m packet remains in artifact directory;
requestId must be fresh for a deliberate new print. No automatic retry.
Pi ready, queue empty, Clock off. Undervoltage 0x50005 remains active;
causal relationship unproven. Mechanical print speed unchanged.

Clean snapshot: /private/tmp/muusia-receipt-50m-snapshot-20261113; 93 checksums
verified, not uploaded. It represents release 730e6c2; that commit's handoff
records the earlier in-progress publication state. Publication proof:
/Users/daniel/.codex/visualizations/2026/11/13/01a1d45d-5dba-77c2-a4e6-f7be7ec6c664/receipt-50m-seam-test/publication-2.190.json.
Same directory holds full packet, editable graph, screenshots, exact server
job records, failed-print photo and generated scenes. The primary checkout's
other dirty files remain intact. Keep task claim active until physical test
inspection and the requested 10 m seam experiment are resolved.


### W — 2 m paper confirmed; 10 m retry started

Daniel confirmed the complete 2 m Ribbon/reference-line print was intact,
including beyond R9216. The 10 m retry 13f48f8bdb3d40c6aa32c1734bf17cfd
was submitted once using the exact original 70672-row image and the verified
32-row acknowledged USB transport. Preflight: live source hashes match,
USB ready, no fault, Clock off, no active jobs, 50 m capabilities present.
Do not queue a duplicate. Test record: receipt-50m-seam-test/
ribbon-seam-10m-retry-record.json under this chat's artifact directory.


### W — 10 m retry stopped on horizontal banding report

Daniel requested immediate stop: both the 2 m recovery and current 10 m
print have horizontal banding, suspected from band-by-band pauses.
muusia-print.service is confirmed inactive. Last observer sample: 34720 rows
=4912.88 mm; former65535-row boundary was not crossed. No more prints sent.
The packed original raster's x9/x71 reference lines have zero missing rows
through35–9975mm. USB acknowledgement interval32rows =4.528mm; photo/spacing
is needed to distinguish feed/thermal effects from renderer bands256rows
=36.224mm. User offered a photo; ask for a close-up and, if easy, a ruler.
Keep service stopped and task claim active. Do not treat the earlier2m
confirmation as a seam-quality pass: user has corrected it to horizontal banding.
Working release-worktree docs now reflect this stop and remain uncommitted.


### W — Measured 4.53 mm seams; continuous USB candidate

Daniel's caliper measurement and IMG_3539.jpeg confirm horizontal white seams
at 4.53 mm intervals, matching 32 rows = 4.528 mm. The packed reference
lines have no missing rows. Completion waits added in 2.190 caused stop/start
seams; 2 m and interrupted 10 m prints must not be reported seam-free.

Candidate usb_transport.py now performs a single paperless initial probe,
then concurrently writes USB data and reads process-ID replies using select.
Up to 16 bands / 512 rows / 72.448 mm may be in flight. It does not wait for
each individual band's completion before feeding the next band. Exact later
IDs confirm preceding commands, supporting Epson's coalesced replies.
The last ID, including final cut, must still be confirmed before done.
Unrelated/stale IDs, missing replies, partial writes, zero-length IN packets
and fault latching remain handled. Exported raster bytes/cuts are unchanged.

25 Python tests pass, including a simulated printer withholding all replies
until a full 16-band window arrives: this would deadlock with per-band waits.
A separate dropped-reply case proves no more than the window is sent.
This is software validation; physical seam quality remains UNVERIFIED.
Candidate installed with service left stopped and backup preserved.
Installed USB SHA256 eae6631653e0ea33c93dffd39790002b87da4d4656e2f68cae4126bf8462ff57;
backup /home/print/muusia-print/before-continuous-usb-20261113-213705.
No new physical print or paperless USB command was sent for this installation.

Prepared candidate seam packet: ribbon-continuous-500mm.muusia-strip.json,
3534 rows, requestId 3d5e972b938844a29c96426ee7fdd2fe, final cut only.
Do not send until Daniel power-cycles printer and agrees to the short check;
previous interrupted USB image may remain in its buffer. All artifacts are
under this chat's receipt-50m-seam-test directory. Public app stays2.190;
continuous transport candidate is not pushed yet. No app UI code changed.


Final continuous 10 m job de9b6dcdfde24aa5b32f11b39f3bbbad completed
all 70672 rows and final cut in 86.308 s. It passed the former65535-row
limit at9273.2025mm and ended at the calibrated10m body end (10000.088mm
after row rounding). No transfer errors; USB ready, queue0, Clock off.
Full10m paper inspection remains pending;500mm seam-free physical pass
is confirmed. No50m physical job was sent:50m is the validated software
limit, not a completed hardware endurance test. Exact result and original
raster checksum are stored in ribbon-continuous-10m-record.json.


### W — Continuous USB fix saved and pushed

Commit4b179d4413f13fc76ca4f5688b7686ebe05ced0a contains the continuous
USB pump and25 focused Python tests. It is pushed to origin/main.
Exact Pages run43495038418 is being verified. App version stays2.190.
The approved500mm job3d5e972b938844a29c96426ee7fdd2fe finished3534 rows
and final cut in4.786s; user confirmed Ribbon/reference lines continuous.
Fresh10m jobde9b6dcdfde24aa5b32f11b39f3bbbad finished70672 rows and
final cut in86.308s, passing old65535-row limit; full-paper inspection pending.
Live service is ready, queue empty, Clock off. No50m physical endurance test.
Source snapshot refreshed at /private/tmp/muusia-receipt-50m-snapshot-20261113,
clean committed4b179d4,93 file hashes verified; not uploaded.
Keep task claim until user confirms full10m paper/seams or reports a defect.


### W — 10 m continuous-print physical test confirmed; task complete

Daniel confirmed the entire 10 m Ribbon and reference lines were intact and
continuous through END 10M, including beyond OLD 65535, without horizontal
gaps. Job de9b6dcdfde24aa5b32f11b39f3bbbad completed 70672 raster rows and
final cut in 86.308 s. The 500 mm physical check had also passed.
The measured 4.53 mm gaps from per-band completion waits are resolved by
continuous duplex transfer with a bounded 16-band window.

Implementation commit 4b179d4413f13fc76ca4f5688b7686ebe05ced0a is on
origin/main; exact Pages run 43495038418 passed build/Learn/deploy.
25 focused Python Print tests pass. The app remains 2.190 (server-only fix);
the earlier app gate passed 37914 Learn checks. Live USB helper SHA256 is
eae6631653e0ea33c93dffd39790002b87da4d4656e2f68cae4126bf8462ff57.
USB ready, no queued jobs, Clock off. No new physical job is requested.

The calibrated software ceiling remains 50 m / 353357 rows including
labels/trim guards. Actual physical validation covers 10 m, not a full
50 m endurance print. Pi undervoltage warnings were observed previously;
their connection to the earlier character corruption was not established.
Remove the completed receipt-50m-seam-test-20261113 claim. Refresh the
clean source snapshot after this final documentation commit; not uploaded.
Artifacts: receipt-50m-seam-test/ribbon-continuous-10m-record.json contains
the exact raster checksum, server result and Daniel's physical confirmation.


### W — User requested actual 50 m endurance test

After confirming the complete 10 m print as intact and continuous, Daniel
explicitly requested a 50 m print. New claim receipt-50m-endurance-20261113
owns the test helper tools, hardware test and documentation. The scene
generator now accepts whole-metre lengths 1–50; default 10 m SVG, drawing,
session and range remain exactly identical to the tested original.
The preview helper accepts ?m=50. Actual browser renderSurfaceReceipt produced
a calibrated 512 x 353357 raster for 80 x 50000 mm, guards/labels off, one
final cut. The continuous Ribbon is newly generated across the whole 50 m,
with metre/row markers and END 50M. Scene:6003 paths,307171 points.

RequestId8066c3f264b64fa198b39f315d0fe7b8; packet30153682bytes;
raster SHA25661533124e21cbe3cf3fe0801d9ba832958b7d338246db219444abab41a27bd4b.
Packed reference lines at x9 and x71 have zero missing rows from35–49975mm.
Submitted once after matching live continuous USB helper SHA, idle queue,
Clock off, USB ready/no fault, max353357 rows /50000mm capabilities, and
prior10m job confirmed done. Do not automatically retry on a lost reply.
Artifacts under receipt-50m-seam-test/endurance-50m in this chat's directory;
remote packet/record under /home/print/muusia-print/ribbon-continuous-50m*.
Next: monitor full50m progress, stop on any reported corruption/banding,
record final acknowledged rows/cut separately from user physical inspection.


### W — 50 m test interrupted by paper running out

Daniel reported paper ran out. Final acknowledged position was315968 rows
=44709.472mm (about44.71m); requested full353357rows /50m was NOT completed.
The job failed on its expected missing-acknowledgement timeout after output
stopped. No further USB data was sent after its bounded window.
muusia-print.service was explicitly stopped and confirmed inactive.
Final cut was not acknowledged. No automatic continuation onto a new roll.

353357-315968=37389 rows remain, nominal5290.5435mm, but the bounded pending
window means this is an acknowledgement-based resume estimate, not a precisely
measured physical tear point. Paper output may extend slightly past the last
acknowledged position. Ask user for next-step preference before printing again;
clear printer buffer via power cycle before any newly approved job.
Full source raster/packet and exact remote record remain preserved under
receipt-50m-seam-test/endurance-50m. Do not call this a completed50m test.


### W — Long-roll paper quality confirmed through approximately 44.7 m

Daniel confirmed print quality stayed good to the end of the available roll.
Last visible marker R315392 corresponds to 44627.968 mm; the final printer
confirmation was row 315968 = 44709.472 mm. This is a successful physical
quality observation through about 44.7 m, NOT a completed 50 m print.
The requested 353357-row / 50 m packet was accepted in full (30153682 bytes),
but paper ran out and the final cut was not acknowledged. The service
stays stopped. No automatic continuation or new physical test is queued.

Test helper now supports 1–50 whole metres; its default 10 m SVG, drawing,
session and range remain exactly identical to the prior test. Focused oxlint
and diff/JSON checks passed, and the actual browser renderer prepared all
353357 rows with continuous reference lines and one final cut. No app UI or
printer runtime code changed in this follow-up. The continuous USB fix is
still 4b179d4, verified by exact successful Pages run 43495038418 and matching
public app/LATU plus published USB-helper SHA256. App stays 2.190.

Close the current experiment claim after preserving its interrupted result.
A future full 50 m trial requires sufficient paper and a newly approved test,
with the printer power-cycled first to clear the interrupted command buffer.
Artifacts: receipt-50m-seam-test/endurance-50m/record.json includes exact
server data, paper-out reason and Daniel's physical quality confirmation.
Refresh the clean 93-file source snapshot after committing this record.


Final long-roll result commit 50be76e2d8ad8c6bd3d4b9e311d141acd49c5e11
is published; exact Pages run 43498173473 succeeded. Public test helper
sources match the commit, public Muusia/LATU hashes remain verified2.190.
Source snapshot refreshed clean at /private/tmp/muusia-receipt-50m-snapshot-20261113
with93 file SHA256s checked; not uploaded. Service remains stopped.


### 2.191 — Receipt ASCII published; Print updated

Integrated from this task onto main 50be76e in /private/tmp/muusia-receipt-ascii-20261114.
Release b3a2eccc347e13779355f589aa987ddb530f481f; exact Pages run43585758077
succeeded. Public2.191 matches tested app; Receipt ASCII Help examples, native
ESC/POS print/download verified in actual browser. Pi server.py/ascii_receipt.py
updated with backup /home/print/muusia-print/before-ascii-20261114. USB ready,
queue empty, Clock off, no physical print. Existing continuous USB transport and
50m limits retained. 28 Python tests;62 long-roll cases;184 Help examples;
focused node/parity/lint;catalog/build/37914 Learn checks passed. Primary old
App remains a dirty historical checkout: continue development from current
origin/main, never publish this old App wholesale. Snapshot prepared locally at
/private/tmp/muusia-receipt-ascii-snapshot-20261114; no Claude upload.

### 2.192 — Receipt ASCII character size published

Release 020bf4d6bab44f841550cbe6c2b14012f603c6a8 published as 2.192; exact
Pages run43841313575 passed. Public app bytes equal the tested build; actual
public browser confirms Character size ×. Live Pi preview/bin for 3× matches
the actual browser download (36 rows,871 bytes,GS !34). Pi USB ready,queue empty,
Clock off,asciiSizeVersion1. No physical print. Final clean snapshot refreshed
at /private/tmp/muusia-ascii-size-snapshot-20261116; local only.
Continue from /private/tmp/muusia-receipt-ascii-20261114 or current origin/main; primary checkout remains historical and dirty.


### 2.193 — Merge native ASCII layers as an overlay

Daniel reported two Receipt ASCII nodes feeding Merge produced empty output.
Actual Chrome graph saved to Downloads/patch.muusia (6).json; contains 1×
Font B (56 columns,density.19) and 2× Font B on72×250mm, wired to Merge102.
Daniel explicitly chose overlapping fields, not consecutive strips.
Merge now preserves/flat-flattens up to32 native text layers, retaining each
font,size,left edge and row spacing. Preview draws both in the same coordinates.
Length is the maximum layer height. Nested Merge works; thermalText metadata
is retained too. Pure geometry outputs are unchanged byte-for-byte. Mixed vector
or Thermal Text with ASCII is explicitly refused by the native-only print route
rather than silently dropping a sibling.

Native output uses Epson Page mode, separate row areas and FF per bounded
1024-dot page. A page ends only where no nonblank glyph crosses the edge; an
unsupported long combination requests a shared Row gap or shorter canvas before
sending bytes. No raster substitute, no per-layer sequential strips. Existing
single-node standard-mode bytes remain identical. Overlay USB acknowledgements
occur after FF returns to Standard mode; window4 applies to overlays only,
while prior raster/standard text retains the default16-band window. One final
cutter command. Updated service advertises asciiOverlayVersion1.

Validation: exact original row positions/sizes in the compiled user graph,
nested Merge, old vector/pen rules, JS/Python/browser byte parity;30 Python
Print/USB tests;185 Help graphs;focused lint and ordered catalog/build/37914
Learn checks. Actual browser recaptured affected Merge outputs: physical-plot,
per-pen SVG-workflow ZIP, colour-drift,curve-interference and two Region combined
SVGs,all byte-identical;sliding-moire and composite SVG×36 ZIPs (72frames)
exactly match current evaluator/exporter. Fresh source provenance recorded
only after those real exports; historical PNG and independent outputs kept.
Pi backup before-ascii-overlay-20261116 includes server,ASCII encoder and USB
helper. Service update/Pages exact commit and live no-print check recorded below.
No physical test or cut requested/sent during this task.

Release 62dc77341db03102e7682f5b95342bb71c409aa9 published as2.193. Exact
Pages run43844402556 passed build/Learn/deploy. Public app SHA256
08dc4f1e805ad0f4b8eaee247207814026e990f5cd7e9efcdf737fe4540dd9a3
matches the tested build. Pi USB ready,queue empty,Clock off,asciiOverlayVersion1.
Live preview/bin matches JS/Python and actual browser download:148rows,2layers,
1764dots,8525bytes;SHA2569564fc6b2c45ebc87adebe39a8059166e59e28cfc7fdf0e675fa696857245d3b.
No job or physical print created. Original Chrome tab updated to2.193 and its
full saved graph restored from patch.muusia(6).json. Selected Merge now visibly
overlays both sizes;148textrows and enabled PRINT ASCII RECEIPT/DOWNLOAD ESCPOS.
Final clean snapshot refreshed at /private/tmp/muusia-ascii-merge-snapshot-20261116;
prepared locally only. Continue from /private/tmp/muusia-receipt-ascii-20261114
or current origin/main; primary checkout remains historical and dirty.


### 2.194 — Fix clipped native ASCII Merge printing

Daniel supplied a physical three-strip comparison (IMG_3556.jpeg): both individual
ASCII nodes print correctly; the2.193 Merge shows U-shaped truncated zeros and
loses the small text layer. Previous byte parity and preview validation did not
verify Page-mode baseline semantics. Do not cite2.193 as paper-verified.

Use one full ESC W area per bounded page, then ESC $ for each row's x and GS $
for its baseline. TM-T88V ROM A baseline21/B16 scales with GS ! size; the original
row origin remains the glyph top. The old row-sized ESC W reset the cursor and
clipped enlarged glyphs. Text stays native; pagination/one final cut and standard
single-node bytes stay unchanged. USB segmentation skips both four-byte cursor
commands including numeric FF/LF bytes. asciiOverlayVersion2 is required before
an overlay job can be sent; version1 rejects before POST.

Primary reference: https://download4.epson.biz/sec_pubs/pos/reference_en/escpos/esc_cm.html
and https://files.support.epson.com/pdf/pos/bulk/epos-device_xml_um_en_revy.pdf
(TM-T88V baseline table; Page mode position is the baseline, double-height42+).

Validation: regression fails on old per-row-area program;31 Python tests pass,
including fontA/B × sizes1–8, full glyph bounds, page transitions, cursor operand
bytes and exact reconstruction. Original graph148rows at exact baseline-derived
positions; nested Merge/legacy behavior, no old-server jobs; JS/Python and actual
local-browser ESC/POS download equal. Lint and ordered catalog/build/37914 Learn
checks pass. Native overlay encoder only; no geometry/export recapture needed.
Service backup/publication/browser verification recorded below after deployment.
No physical print or cut sent; final paper confirmation still belongs to Daniel.

Release fe11c51f92d766d7b44c5ee1efa28e2d883d2cec published as2.194; exact
Pages run43846538388 passed. Public app SHA256
e942ec091a2ca84e763fc584073b79740a01f46c39f2edcd64358f7021eb3724
matches the tested build. Actual public-browser overlay download8199bytes equals
JS/Python/live Pi SHA256c84123eb92c1a044f2c32f7c6418c8194841e5efd93f6f159260feb40198c960.
Pi backup /home/print/muusia-print/before-ascii-baseline-20261116; USB transport
hash unchanged. USB ready,queue empty,Clock off,asciiOverlayVersion2. No physical
job/cut. Newest Chrome graph saved to Downloads/patch.muusia(7).json,including
Grid Hairs106. User changed Chrome during interaction; no forced refresh/restore.
Daniel should save current work then refresh to2.194. Physical confirmation of
the corrected overlay is still pending; screenshot only shows browser preview.
Final clean snapshot at /private/tmp/muusia-ascii-baseline-snapshot-20261116;
local only. Continue from release worktree or origin/main, not the dirty primary.

2026-11-16 physical confirmation: Daniel reports "nyt toimii" after the2.194
baseline correction. Corrected native ASCII Merge output is now user-confirmed
on paper; this supersedes the pending paper-confirmation note above. No further
print or cut requested or sent by the assistant.


Portrait String art release 6a3577565b2b594a3d34ee8fcb21da0d358eaaf2 is now
published as 2.195. Its exact Pages run 43953906293 passed build, 37,914 Learn
checks and deployment. Public root HTML is byte-identical to the tested build:
SHA256 c4d6ac4ffa705450c9449e6a7149e773e917cdc65abe7dec54dbfbc0994fbd8a.
Verified version, String art, Thread lines and stringNails in the public app.
No hardware or print job was sent. Clean source snapshot prepared locally at
/private/tmp/muusia-string-art-snapshot-20261116; refresh after this final docs
commit. No Claude web upload. Continue from the String art release worktree or
current origin/main; the primary checkout remains historical and dirty.


Improved String art published as 2.196, implementation commit
38bc0a60e1feac98776a7df8eeb35a72a194b17c. Exact Pages run 43962254420 passed
build, 37,914 Learn checks and deployment. Public root HTML is byte-identical
to the tested production build: SHA256
5ed46216a1bf79f57b59fbab542faa8ba6f67cc4930acc9b924acc65abd4dba9.
Verified public version, String art and Thread width mm control. No physical
plot or printer job sent. Snapshot prepared locally at
/private/tmp/muusia-string-art-quality-snapshot-20261116; refresh after this final
documentation commit. No Claude web upload. Primary checkout remains historical
and dirty; continue from this release worktree or current origin/main.


### 2.197 — Double Pendulum: Full disc and retracing protection

2026-11-17 · Base 23c57a5120f447aa5f289712c2ab6400d5e941ce. Daniel requested
whole-circle coverage, removal of the central hole/circle and less repeated
scraping along the same route. New **Mode → Full disc** is an artistic driven
extension: incommensurate rotating phases with the original RK4 as a bounded
perturbation, plus slow radial breathing to spread circular turning points.
Gravity remains the default and its existing simulation is unchanged. Full disc
always produces one open path with one pen before Style; hidden Trace/Traces
controls do not add strokes. A dashed Style can still split a stroke.

**Fill centre** removes the unequal-arm inner hole. The new overlay includes
only the outer boundary and pivot; guide circles are not exported. **Avoid
retracing** defaults on, with **Line spacing mm** default 0.6 (0.2–3 mm).
A spatial index rejects close near-parallel and reverse segments, limits older
independent visits, and checks smooth tangent-aware detours before committing
them. Crossings at other angles remain possible. If bounded searching cannot
continue, the one stroke ends; it never lifts and restarts. No guarantee about
all nibs, paper, pressure or crossing wear. Fit canvas sizes the full circle
before routing, preserving the requested clearance in final millimetres.

Changes are confined to this node, its new helper, two reproducible Help
examples, focused validation, a real-node comparison generator, generated node
metadata, documentation and the app version. No shared exporter behavior changed.
`tools/validate-double_pendulum-disc.mjs`: 174 checks, geometry/parameter sweeps,
16 angular sectors, centre coverage, unequal-arm hole toggle, one path/pen,
independent near-parallel sampling (18.44% → 0.00% rounded in one fixture),
and actual SVG/servo/bed-Z exporter continuity. Original node validator passes;
seven representative Gravity outputs were byte-identical to the old module.
All 188 Help examples and focused lint pass. Native browser export at A4 wide,
Time 60, gap 0.6: one SVG path, no circle guides; G-code lowers once and draws
37,270 segments before lifting, with no mid-stroke travel or bounds warning.
No hardware run. Evidence: `docs/double-pendulum-disc-checks.json`.

Primary checkout remains historical and dirty; continue from this release
worktree or current origin/main. Local comparison generator:
`node tools/double-pendulum-disc-preview.mjs [output-dir] [vite-origin]`.
Release gate/publication and final snapshot are recorded below when completed.

2.197 release gate passed in order: catalog including recency, production build,
and 37,914 Learn checks. All 188 Help examples and both focused node validators
pass. Publication must be verified for the exact release commit.


Double Pendulum Full disc published as 2.197, implementation commit
6c023f4154c216efd4ca4ce884c2acb302ae6c19. Exact Pages run 43969186500 passed
build, 37,914 Learn checks and deployment. Public root HTML is byte-identical
to the tested production build: SHA256
25fe3179a7b29d8b4e95a836d2370da277c7bf65324d08e1542dbd3fab236f60.
Verified public version and Full disc, Fill centre, Avoid retracing and spacing
controls in the served app. No physical plot or printer job sent. Snapshot is
prepared locally at /private/tmp/muusia-double-pendulum-snapshot-20261117 after
this final documentation commit. No Claude web upload. Primary checkout remains
historical and dirty; continue from this release worktree or current origin/main.


### 2.198 — Restore Traces density control in Full disc

2026-11-17 · Base 475acf891eab548723668bbaa6b5704c647fed04. Daniel reported
that Full disc hid the Traces control used to make the drawing denser. Expose
**Traces** (1–8) and **Perturb deg** in this mode. Each extra run continues the
same driven state and ink history for another Time interval; after the first
run the second drive phase drifts gradually by Perturb deg per run. There is no
jump back to the start, separate stroke, pen change or lifting. Full disc Trace
and Pen per trace remain hidden. Original Gravity semantics and one-run Full
disc geometry are retained. The 112,000-point output and 400,000 routing-check
budgets remain; the integration limit accommodates eight 120-second runs.
Crowding can cap density before all requested runs finish. The existing
clearance is never reduced to fit more traces. Solid Style is required for an
unbroken stroke, as before.

New Help starter **Double Pendulum · Dense full disc** uses Traces 4 and Time
12 on A4 wide. Existing Full disc starter remains one run. Documentation and
node metadata describe Time per run and the shared clearance. No shared
exporter change; App.jsx changes only APP_VERSION. Focused validator now has
219 checks including 1/2/4/8 runs, visible controls, perturbation, deterministic
output, bounded maximal requests, density increase, cross-run retracing probes,
and actual SVG/servo/bed-Z continuity. Node default fixture: 8.90 m for Traces 1
versus 15.10 m for Traces 4, measured near-parallel retracing rounds to 0.00%.
Original node validator, all 189 Help examples and focused lint pass.
Native browser Help load and live Traces 4→1→4: 8.86→4.83→8.86 m, always one
path. Native SVG has one path; native G-code lowers once, draws all 37,328 moves
before lifting, and has no mid-stroke travel or bounds warning. No hardware run.
Evidence: docs/double-pendulum-disc-traces-checks.json. Ordered release gate and
exact public deployment remain to be recorded on completion. Continue from
this release worktree/current origin/main, not the historical dirty primary.

2.198 release gate passed in order: catalog/recency, production build and
37,914 Learn checks. Twelve representative Gravity/one-run Full disc outputs
match the previous release exactly. All 189 Help examples and both focused
validators pass. Exact-commit public deployment remains to be verified.


Traces fix published as 2.198, implementation commit
83623eb1e171eb273a543e797333663ee903b761. Exact Pages run 43974944039 passed
build, 37,914 Learn checks and deployment. Public root is byte-identical to the
tested production build, SHA256
7f38233be275fdae1cba3f8c536bcbdf918fbc23e02763ca7731ec6b1bfa436a.
Verified public version and Dense full disc starter. No physical print. Refresh
local snapshot /private/tmp/muusia-double-pendulum-traces-snapshot-20261117 after
this final documentation commit; no Claude web upload. Primary remains dirty and
historical; continue from current origin/main or this release worktree.


### 2.199 — Double Pendulum: irregular radial Bounce

2026-11-17 · Base bcca0c10fa75a7d257cf808fe562944ac7172d53. Daniel requested
more random bouncing between the outer rim and centre, rather than a rotating
orbit. **Full disc → Bounce %** blends the old motion with seeded, irregular
outer/inner waypoint flights. 0 preserves the previous geometry exactly; 70–100
makes more radial bouncing. **Seed** changes a repeatable route and appears only
when Bounce is positive. At 100, flights replace the arm dynamics and Gravity
sets their tempo. The existing Gravity mode is unchanged.

Waypoints alternate between a broad inner disc and an irregular rim angle;
flight durations vary by seed. Trimmed quadratic corners keep position/tangent
continuity and avoid reversing directly down the incoming line. All controls
stay in the circular frame; unequal-arm centre exclusion is retained when Fill
centre is off. Every sampled flight and route detour uses the same existing
near-parallel ink clearance, visit limits and bounded search. One open route,
one pen, no lifting to restart. Crossing wear is still possible; no physical
paper guarantee. Traces extends the same motion/ink history as in 2.198.

New Help starter **Double Pendulum · Random bounce**: Bounce 85, Seed 1,
Traces 3, Time 12, A4 wide. Reproducible real-node comparison supports:
`node tools/double-pendulum-disc-preview.mjs [output-dir] [vite-origin] bounce`.
321 focused checks cover new controls, seeded variation, old missing/zero Bounce,
bounds, several seeds, extreme requests, unequal-arm centre exclusion, radial
travel versus orbiting, repeated rim-centre flights, retracing and actual
SVG/servo/bed-Z single-stroke export. One fixture raises radial travel share
from 0.30 to 0.80, with 52 rim-to-centre excursions and near-parallel sampling
rounded to 0.00%. Original node validator, all 190 Help graphs and focused lint
pass. Native app tests Bounce 85→0→100, Seed 1→2→1, and confirms Seed hidden
at zero. Native Bounce 100 export has one SVG path; G-code lowers once, draws
all 25,426 segments before lifting, no mid-stroke travel or bounds warning.
Evidence: docs/double-pendulum-bounce-checks.json. No physical plot sent.
No shared exporter behavior changed; App.jsx changes only APP_VERSION. Ordered
release gate/exact public deployment are recorded below when complete. Continue
from this release worktree or current origin/main; primary remains historical
and dirty.

2.199 release gate passed in order: catalog/recency, production build and
37,914 Learn checks. Twelve Gravity/Bounce zero outputs match the previous
release exactly. All 190 Help graphs and both focused validators pass.
Exact-commit public deployment remains to be verified.


Bounce published as 2.199, implementation commit
5f24d45fea2ffd5e21db6e79d05d4cb3705588fa. Exact Pages run 43977759034 passed
build, 37,914 Learn checks and deployment. Public root is byte-identical to the
tested production build, SHA256
ace290f5b201305265374a9da13e78983cea50cb87ed7989ab23da9fdcc5e949.
Verified public version, Bounce control and Random bounce starter. No physical
print. Refresh local snapshot /private/tmp/muusia-double-pendulum-bounce-snapshot-20261117
after this final documentation commit; no Claude web upload. Primary remains
historical and dirty; continue from current origin/main or this release worktree.


### 2.200 — Differential Growth: bounded line growth with holes

2026-11-17 · Base 63bfe89e164c0c2f36cf66bd19c356b94e1315a0. Daniel approved
implementing the reviewed Line Growth engine in the existing Differential
Growth node. **Mode → Bounded** adds **Boundary** and **Start** paths on ports
1/2; Style remains port 0. **Classic** remains the default. Eighteen original
Classic fixtures on portrait/landscape sheets exactly match the previous module.

Auto boundary uses supplied closed contours, otherwise a circle; Circle/Canvas
and required Wired options are available. Nested rings use even-odd holes.
Auto start uses wired simple open/closed lines or a circle in the roomiest
region; Circle/Line options and Start size are provided. Imported starts clip
at boundaries and holes into honest separate strands. Invalid/crossing/touching
starts, self-intersecting boundaries and oversized inputs return empty rather
than inventing connectors. One start only grows within its connected region;
multiple islands need their own starts. Inputs are never mutated.

Growth %, Steps, Spacing mm, Max points, Chaos and Seed control repeatable
simulation. Point budget is shared across all strands (up to12,000); built-in
starts are sampled evenly to fit it. One final path per accepted starting
strand; guides/history do not plot. Physical nib clearance is not guaranteed.
Spacing controls repulsion reach. Style is applied last and may split strokes.

New plain-ESM helpers: line-growth-engine.js (adapted Gilbert Chen MIT engine,
boundary and geometry, pinned upstream6cd6467d9c3f9d8e97ce36a15d20cac2b9032dea;
complete MIT notice retained) and line-growth.js (Muusia normalization, starts,
clipping, controls, two-entry fixed-checkpoint cache). Joint per-step boundary
and inclusive contact checks reject new crossings and shortcuts across holes;
64-pass exhaustion rolls the entire step back. Final/checkpoint verification
rejects adjacent degeneracy too. A deterministic16-million node-step work cap
bounds long runs. Partial Growth is simulated on a copy, preserving scrub/fresh
parity. No worker or external dependency and no shared exporter change.
App.jsx changes only APP_VERSION. Full upstream credit/adaptation details are
in MUUSIA-LINE-GROWTH-NOTICE.md and the engine license header. No network compute.

Four Help examples and tools/line-growth-preview.mjs reproduce real built-in
outputs. Keep the hole uses Lettering O, Depth0/Outline and Spacing4.5 so one
auto-start fills the letter while preserving its hole. 284 focused checks pass:
independent segment/inside/boundary checks, determinism and scrub parity,
controls, clipping through holes, multiple starts, invalid inputs, hard limits,
all four complete example graphs, Style and actual SVG/servo/bed-Z continuity.
All194 Help graphs and focused lint pass. Native browser verified Mode Bounded,
Boundary wiring, Growth100→35→100 and Spacing2.2→4.5. Final O export: one SVG
path, one servo lower, all3316draw segments including closure before lift,
no mid-stroke travel or bounds warning. No hardware run. Evidence:
docs/line-growth-checks.json. Ordered release gate and exact public deployment
are recorded below after completion. Primary checkout remains historical and
dirty; continue from this release worktree or current origin/main.

2.200 release gate passed in order: catalog/recency, production build and
37,914 Learn checks. Focused284 checks, eighteen Classic parity fixtures,
all194 Help graphs and lint pass. Exact-commit public deployment remains to
be verified. No other app/engine/export behavior changed.


Bounded Differential Growth published as 2.200, implementation commit
5ff0d6095ba6be809a3bc944cfaa2d201d384be8. Exact Pages run 43981988664 passed
build, 37,914 Learn checks and deployment. Public root is byte-identical to the
tested production build, SHA256
5a7a6b0b97f94b03568d4d0a3303dfe5b8493dad255c576d789b96259e472415.
Verified public version and all four new Help starters. No physical print.
Refresh local snapshot /private/tmp/muusia-bounded-growth-snapshot-20261117 after
this final documentation commit; no Claude web upload. Primary remains dirty
and historical; continue from current origin/main or this release worktree.


### 2.201 — 2026-11-17 · Scanner and bounded Voronoi

Scanner is a new Deform modifier. Smooth applies one shared spatial scan field
to all paths and preserves their stroke count, closure, pen, width and interpolated
Z. Bands splits exactly at physical strips and never bridges displacement jumps.
Direction, Motion X/Y mm, Speed, seeded Shake, Zoom and Phase control the effect.
Optional Motion reads the first Draw Path as a normalised recorded gesture.
Phase accepts Frame/LFO animation. Output may leave the page; leave margins or
add Fit/Crop. Photos first need vector conversion. Excessive/invalid inputs return
empty as a whole, with a 120,000-point cap. Prototype imported via Node ⇣ before
bake; built-in validated and graduated lab file removed.

Voronoi Classic is preserved exactly. Opt-in Bounded adds closed Boundary input
with even-odd holes, Canvas/Circle defaults, 3–2,000 sites, Random/Even/Hex
placement, 0–8 density-weighted relax passes and Linear/Radial density. Holes
outputs inset, rounded cut-out contours with physical web clearance and minimum
hole size. Edges emits shared edges once; Include outline adds region rings once.
Regions wrapping a hole receive material bridges, including overlapping bridges.
Cells outputs separated closed regions and Seeds a small closed loop per piece.
Wire these to Differential Growth Boundary and Start, Mode Bounded, at most
64 pieces within its shared point budget. Style only affects Drawing. Several
cells require separate strokes. No kerf compensation or hardware run.

New helpers use pinned d3-delaunay 6.0.6 and clipper2-ts 2.0.1-19. Studio by
Gilbert Chen inspired the feature; implementation is an independent Muusia
adapter. Complete dependency notices are in MUUSIA-VORONOI-NOTICE.md and retained
as node metadata in the single-file build. Existing credited Boundary utilities
are reused. No changes to shared engine/exporter or existing Growth behavior.

Six new Help starters (200 total), real-output preview tool, catalog/tags, recency
and source bundle included. Focused validator passes 302 checks, including
18 exact Classic parity fixtures, independent inside/hole/web checks, drawn
motion/Z/continuity/limits, 2,000 complete cells and actual SVG/servo/bed-Z exports.
Native app verifies Scanner phase/modes (45 continuous strokes, 45 lowers and
9,315 moves), custom-boundary O/Edges/density/count controls and 12-cell Growth
(12 lowers, all 4,000 moves, no bounds warning), Growth scrubbing and no console
errors. Both actual browser SVGs match final source byte-for-byte. Evidence:
docs/scanner-voronoi-checks.json. Screenshots and native exports are local at
/Users/daniel/plotter-patcher/output/scanner-voronoi. Ordered catalog/build/37,914
Learn gate and focused lint passed. Exact-commit Pages/public verification pending.
Primary checkout remains historical and dirty; continue from this release
worktree or current origin/main. Refresh snapshot after final documentation commit.


Scanner and bounded Voronoi published as 2.201, implementation commit
c6188883d15250cc90c47ea2c98361faba314a6d. Exact Pages run 43986064468 passed
build, 37,914 Learn checks and deployment. Public root is byte-identical to the
tested production build, SHA256
aceea162621f8ded9d4c2dafcc1787f446b38c869f73c8f46c0e5e583c8af3b6.
Verified public version, both features, all six new Help starters and retained
license notices. No physical print. Refresh local snapshot
/private/tmp/muusia-scanner-voronoi-snapshot-20261117 after this documentation
commit. No Claude web upload. Primary remains dirty and historical; continue
from current origin/main or the release worktree.


### W — 2026-11-21 · Finnish Qwen 3.8 project handoff

Prepared `docs/MUUSIA-QWEN-HANDOFF.md` for Daniel's requested model handoff.
Covers product scope, current source/worktree map, node contracts, development,
Learn provenance, LATU/Liike build outputs, Pages publication and separate
Viivain/Print installation paths. GitHub main verified as
`38aa43d7d9980040107ca542ff65395ec9f34d1d`; public 2.208 HTML SHA-256
`dd9ea39db67d3c0d529125f77562a00071ac03db9d4bbafabfe7d33738bebd18`
matched recorded tested bytes; exact release Pages run 44505089489 is successful.

Primary checkout remains historical (APP_VERSION 2.131), diverged and dirty.
Do not publish it wholesale. Current clean release source is available in
`/private/tmp/muusia-gif-to-gcode-20261119`. The complete Eyelashes removal,
commit `092979114720eac688b4482bcaf408ce2234737b` in
`codex/remove-eyelashes`, is ready locally and has not been published.
The handoff includes this distinction and the 20 November modular-printhead
research context. Prepared a local full source ZIP from the verified main
commit, a Qwen starter prompt, source checksum manifest and separate removal
patch under the current chat's artifact directory. Local documentation only;
no new app release, app rebuild, hardware action or message sent to another model.


### Avatar 3D node integration — 2026-11-23

Avatar 3D is built in under Generators → Creatures via the node registry. It retains
CC0 authored body/rig data, 25 anatomy controls, independent joint offsets, natural
poses, standing/walking/running blends, rotation/cuts and all four plotting styles.
The three ports are Drawing, Silhouette and Full body mesh. Added its catalog
paragraph/tags and regenerated catalog and recency metadata; the generator also
refreshes the already-changed Portrait source hash without editing Portrait.

Verified in the actual production editor on localhost:6199: Help → Avatar 3D · Run
cycle loads one real node and 24 paused frames; selecting it renders 13 paths, and
advancing frame 1 to 2 changes output points from 236 to 248. All three ports and
body/movement/drawing controls are present. Catalog validation and Vite build pass;
previous locomotion turn passed 654 geometry/plot/pose/walk/run checks. Screenshot:
output/avatar-node/avatar-node-editor.jpg. This is local integration in the dirty
primary checkout, not a public release; do not deploy this checkout wholesale.


Avatar 3D published as **2.211** from isolated worktree
`/private/tmp/muusia-avatar-release-20261123`, based on public 2.210. Commit
`750260d3e37a6a970560d2803ba006c473766efc`; exact Pages run **45155674491**
succeeded. Public root is byte-identical to the tested build, SHA-256
`e8333b3193686d1f3cb33cab60bd2aff827ecd0434acc99928bd772e8b02b55d`. Catalog/build, 654 Avatar checks and 37,914 Learn
checks pass. Release checkout is clean. Primary historical checkout was not reset
or published wholesale; its pending hardware, print, camera and other differences
remain for review. Full local inventory and public verification are in
`output/avatar-release/`. GitHub currently has no open issue tickets. The workflow
reported a non-blocking Node 20 action-runtime deprecation warning. No machine action.


### 2.215 — Stamp / Ink Decay and Ink Residue, 2026-11-30

Daniel authorized the Stamp phases 1–3 implementation and the first phase 4
addition, followed by publication. Integrated only this feature onto current
public main `c7b9cdc79dfe5aa0dd60ae4e98002d7142772b8e`, preserving the historical
dirty checkout and the current Surface Composer, thermal and Needle changes.
Release checkout: `/private/tmp/muusia-ink-residue-release-20261130`, branch
`codex/ink-residue-release-20261130`.

The new Stamp / Ink Decay generator plans fixed-diameter, single-colour artwork
from an image, point paths or a tone ramp. It includes simulated/measured ink
curves, calibration sheets and profiles, four deterministic toolpath modes,
physical operation preview and print statistics. Stamp Z exports validated,
ordered bed-Z operations; ink and purge coordinates remain absolute machine
positions while artwork follows origin/Flip Y. Downstream graph transforms,
Surface/Stack combinations and incompatible export modes refuse physical jobs
whose operation order could otherwise be lost. Existing pen and Needle profiles
retain their current behavior.

Phase 4a adds Ink Residue: the exact planned purge impressions form a second
artwork, with independent mm SVG and JSON operation log, sequence reveal and
optional order overlay. Purge layouts are Sequential grid, Serpentine grid,
Spiral, seeded Random and Phyllotaxis; capacity follows the actual safe packing.
The residue adds no impressions to the physical job. Help contains four new
starters; start with **Stamp / Ink Decay · Ink Residue**. Further stamp materials
and other conceptual phase 4 work remain future work. See `MUUSIA-INK-DECAY.md`.

Validation: all nine focused Stamp suites, 62 machine-profile checks, all 261
registered Help graphs, lint (no errors; existing project warnings), catalog and
recency, production app + Learn build and 37,914 Learn checks pass. Genuine
Chrome UI recaptures cover 58 static SVG exports, 30 animation batches (518
frames), one two-pen Stack ZIP and seven software-only G-code exports. Complete
files/members match their references, with only previously recorded Region
floating-point tolerance; three A3 captures use their documented 330×450 work
area. Source provenance was refreshed only after these captures passed.
Historical screenshots and reference G-code files/dates were preserved.

Native UI checks cover all five residue layouts, real SVG/JSON downloads,
seed 17 → 18 → 17 repeatability, ten-impression reveal with order overlay,
a complete 120-operation Stamp G-code file and saved-project reload.
No machine file was executed and no physical print was sent. Evidence:
`docs/ink-residue-release-checks.json`. Publication verification follows the
exact implementation commit and public app checksum after the authorized push.


Publication verified: implementation `58fb44f50fc5a743235e742360aaf83e2e11fdcd`
was pushed to main. Pages run [46390683097](https://github.com/Bambi8000/Muusia/actions/runs/46390683097)
completed successfully for that exact commit. Public Muusia 2.215 is 6,710,140
bytes; SHA-256 `68385ce9cd205758cfcf6776c3cfc4ed940090b5dd24f2e2628ae24ba9776b86`
matches the tested local build. The public Learn homepage also matches byte for
byte. Live Chrome verified the new Help starter and both Spiral/Phyllotaxis
65-impression residue previews with SVG download enabled and no browser errors.
Local source snapshot: `/private/tmp/muusia-ink-residue-snapshot-20261130`,
refreshed after the final metadata commit; no external assistant upload.

Historical checkout note: `/Users/daniel/plotter-patcher` remains on dirty main
`6f5c0df` with unrelated local work. Its source was preserved; it is not the
published 2.215 tree. Continue app integration from the clean release checkout
above or current remote main. The release commits are `58fb44f` (implementation)
and `cef7e35` (publication evidence, no app change).


### Unreleased — Guilloché banknote curves, 2026-12-01

Daniel requested review and correction of Guilloché to produce banknote-style
curves. Based on public main `cef7e35` (2.215), in separate checkout
`/private/tmp/muusia-guilloche-banknote`, branch `codex/guilloche-banknote`.
No publication requested for this change; APP_VERSION remains 2.215.

Fixed the shared family: former two-sample waves aliased into spikes; waves
now use 24 samples before the consumer's budget. Rosette/Weave combine radial
and transverse harmonics into looping linework, phases progress coherently
across copies, jitter samples a periodic circle so closed curves have no seam
jump, and Fan displacement is normal to its supporting chord (previously
parallel, making straight lines). BG Fill consumes the same improved family.
Standalone generation caps sampling before allocation to bound large inputs.
Defaults now favour precise engraving: 24 waves, 32 copies, amplitude .22,
Growth .002 and Jitter 0. Three existing Guilloché starters were retuned.
Extreme wave/copy settings still trade smoothness against the point budget.

Validation: 150 new banknote geometry checks (transverse Fan deviation, polar
travel reversal in loops, closed seams with jitter, determinism and accent
geometry invariance), existing Guilloché/BG Fill validators, 28 shared clipping
regressions, all 261 Help graphs, catalog/recency, production app + Learn build
and 37,914 Learn checks pass. The old radial jitter assertion now uses the
actual fitted radius rather than the requested radius. Focused lint retains
one existing unused catch warning. Browser inspected before/after geometry,
all three updated Help starters, SVG preview generation (UI text is truncated
at 200k characters), and Seal rings G-code generation without bounds refusal.
No physical plot. Comparison: `output/guilloche-banknote/comparison.svg`.
Historical dirty checkout preserved; continue from this isolated checkout.


Publication verified: `2066fde10fa91e7cb366ebf1bebf6275a6e11686`, exact Pages run
[46625055478](https://github.com/Bambi8000/Muusia/actions/runs/46625055478).
Public Muusia 2.216 and Learn homepage match the tested build byte for byte.
App SHA-256 `d316aace8017debeb0fc1259614ead232328687102fa29cd550d6c6e2dcb7483`
(6710758 bytes). Evidence: `docs/guilloche-banknote-release-checks.json`.


### W — Drawing algorithms and Kaik tools, local implementation, 2026-12-01

Daniel approved all four Drawingbots proposals and then requested a review of
https://kaik.pictures/tools with useful missing capabilities implemented. Work
is isolated on `codex/drawingbot-algorithms` in
`/private/tmp/muusia-drawingbot-algorithms`, based on public 2.216 metadata
`859dd325b43b96b4b4aec24357ab81136f7b6344`. No release/version bump or push.

- Image **Centerline** independently thins dark raster strokes and traces their
  graph once, preserving loops and branches; supports the existing wired image
  source and physical minimum stroke filtering.
- Stipple **Density dots** uses seeded image-weighted centroidal Voronoi
  relaxation for constant-diameter circles. Minimum gap can reduce target count.
- Continuous Fill **Fermat spiral** follows two interleaved inward offset arms
  and an inner U-turn. All complete segments clip to the even-odd source region;
  holes, islands and topology changes may require multiple routes. This is a
  bounded contour-based variant, not the full published CFS decomposition.
- Shared adaptive sampling serves Guilloche and newly imported SVG curves.
  Import SVG retains raw commands, layers/colours and transformed-space accuracy
  in paper mm; old frozen paths remain unchanged until reimported. Fine SVGs
  refuse requests over 100k points; very dense Guilloche uses uniform fallback.
- All nine Kaik applications were inspected in the actual browser. Most overlap
  existing nodes. **Emblem Composer** supplies the missing shield/oval/diamond/
  banner composition with field divisions, one to four fitted motifs, local
  drawing/SVG input, independent pens and a Boundary output. Original fallback
  stars only; no external artwork/library copied. Two emblem and four algorithm
  Help starters bring the total to 267. Counts: 373 modules / 375 registry nodes.

Validation: 18 algorithm groups, 43 emblem checks, 150 banknote checks, existing
Guilloche, 24 Stipple checks, Import SVG, 2339 Image art checks (old modes byte
identical), 114 Image input checks, Image/Merge and all 267 examples passed.
Focused lint has zero errors and the existing unused-catch warning. Ordered
catalog → full build → 37924 Learn checks passed. Real UI exports of all six new
starters are source-byte-identical SVGs, with complete G-code pen states/counts
and bounds verified. Actual SVG file picking, tolerance .2/.01, Save and Load
retain the raw source and exact fine SVG. No browser errors or hardware run.

Changed tracked Learn nodes were actually recaptured: 18 static SVGs and four
G-codes match prior references. Only the two affected capture records refreshed;
historical PNGs, animation and G-code dates/files preserved. Existing historical
fixture default exclusions now also omit inactive new Image/SVG parameters, so
those saved projects remain byte-identical; geometry assertions are unchanged.
Evidence: `docs/drawingbot-algorithms-checks.json` and
`docs/kaik-tools-review.json`. Native artifacts are under
`output/drawingbot-algorithms/` (not committed). The older dirty primary checkout
is preserved; continue from this isolated checkout for any requested release.

Local implementation commit: `1f50c3243ed693d0b3b48e54524e36f94789d255`. Verified clean 128-file source snapshot: `/private/tmp/muusia-drawingbot-algorithms-snapshot`. Public version remains 2.216.


### 2.217 — Drawing algorithms and Emblem Composer release, 2026-12-01

Daniel authorized publication of implementation `1f50c32`. The release changes
APP_VERSION/README to 2.217 and retains all tested geometry and six Help starters.
Image Centerline, Stipple Density dots, Continuous Fill Fermat spiral, adaptive
Guilloche / Import SVG curves and Kaik-inspired Emblem Composer ship together.
All ten focused validator commands pass; all 267 Help graphs and ordered catalog,
full app + Learn build and 37924 Learn checks pass. Counts: 373 modules / 375 nodes.
Implementation UI/export and compatibility evidence remains in
`docs/drawingbot-algorithms-checks.json`; release/deployment evidence is
`docs/drawingbot-algorithms-release-checks.json`. No hardware operation.

Publication verified: `93bf309166212d7f7efa045858de0c215ca5c225`, exact Pages run
[46634585499](https://github.com/Bambi8000/Muusia/actions/runs/46634585499).
Public Muusia 2.217, Learn homepage, Image guide and downloadable Image patch
match the tested build byte for byte. All six new public Help starters match
implementation path/point counts; live Guilloche SVG and versioned G-code are
complete with 24 strokes, no bounds warnings or browser errors.
App SHA-256 `1c735b1851fb8f1b665c7a34f0cd4fd180585eeb0f6474af1a1511fd988245eb`
(6740582 bytes). Evidence: `docs/drawingbot-algorithms-release-checks.json`.

Metadata commit: `0da461538dc82987e1f3761eed9a4a1c5b7a3099`. Verified clean 128-file snapshot: `/private/tmp/muusia-drawingbot-algorithms-snapshot`.
