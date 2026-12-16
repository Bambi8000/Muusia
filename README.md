# MUUSIA v2.219

See the [node audit](docs/MUUSIA-NODE-AUDIT.md), [P1 test guide](docs/MUUSIA-P1.md)
and [Viivain multimaterial roadmap](docs/VIIVAIN-ROADMAP.md). For Viivain, check
the [hardware profile](klipper/README.md) before choosing a configuration.

Version 2.217 adds **Emblem Composer**, Image **Centerline**, Stipple **Density dots**,
Continuous Fill **Fermat spiral**, and adaptive curve sampling for Guilloché and
new SVG imports. Six ready-wired starters are available in Help.

Version 2.214 removes the standalone Bust generator, its four Help examples,
and the associated preview tools and feature documentation.

Version 2.212 fixes **Tick Grid** accent pens and **Guilloché** edge clipping.
**BG Fill → Guilloché** keeps dense and rotated backgrounds across the full
sheet, preserves crossing lines and wired voids, and honours the Spiral accent
pen. Growth controls appear only in modes where they affect the drawing.

Version 2.202 adds **Word Shape** for words inside or outside shapes, **Slice Raster**
for independent halftones in different regions of one image, and **Drape → Flying**
for animated cloth typography with Flutter, Roll, Loop and Corkscrew movements.
Turn off Hidden lines to see through the cloth. Ready-wired examples are in Help.

Region Hatch, Line Drape, Cell Strands, Block Field and the Craft node suite are
available with the extended L-System and shape/field tools. Learn includes
24 new English tutorials with editable patches and actual vector examples.
[Open Learn](https://bambi8000.github.io/Muusia/learn/).

**A node-graph editor for generative pen-plotter art.**

**Brush path strokes and contact stops.** Source Paths now offers Follow path,
Along path and Across path. Movement selects continuous motion or contact stops
without lifts, with Even/Random placement, stop spacing, offset and dwell.
Try the [Potato project](docs/examples/potato-brush-paths.muusia.json);
see the [Brush guide](docs/MUUSIA-BRUSH-INK.md) for details.

**Stamp / Ink Decay.** Constant-size physical stamps use simulated or measured ink
depletion for tone. Four deterministic toolpath modes plan ink loads, artwork and
safe purge impressions. Calibration profiles, nominal time/travel statistics and
an operation simulator support the workflow. Ink Residue turns the actual purge
impressions into a second artwork, with a separate SVG and JSON log; grid, spiral,
seeded random and phyllotaxis layouts stay inside the configured purge area.
Start with **Help → Stamp / Ink Decay · Ink Residue**. Use measured Stamp Z
settings before any physical run. See [the stamping guide](docs/MUUSIA-INK-DECAY.md).


Needle profiles can now be explicitly updated in Machine Setup to a 3 mm
maximum plunge and 5 mm travel lift, preserving the existing XY placement
and speeds. Keep Contact Z at 0; choose depth in Needle Punch or Needle Test.

Version 2.163 gives **Image Compare** two independent image pickers. Image A
appears in the left column and Image B in the right. Two panels compare one
style; four panels compare two styles for each image. Loading only one image
still fills both columns. Try Help → Image Compare · Two images, two styles.

Version 2.162 adds **Focal Point** to share one animated X/Y position and
radius across nodes, plus **Colour Neighbours** to assign different pens to
touching closed shapes. Try Help → Focal Point · Shared colour grid and Colour
Neighbours · Four inks.

Version 2.161 adds **Image Compare**: use one image to make a two- or
four-panel plotter style sheet. Flow, Straight, Facets and Spiral can be
compared with shared tone controls, then used through separate outputs.
Try the current Image Compare example in Help.

Version 2.160 adds **Spiral Image**: a photo drives one continuous elliptical
or circular line. Dark areas make it wiggle more, while the pen remains down
through light areas. Try Help → Spiral Image · One continuous line.

Version 2.159 adds **Engrave Image**: load a photo and choose flowing lines,
straight engraving, or short facet strokes. Contours, main hatch, shadow
crosshatch and dots have separate outputs and pen choices. Try the three
Engrave Image examples in Help, then choose your own PNG/JPG.

Version 2.158 animates **Isometric Blocks** from the Frame node. Top taper
morphs cuboids into tapered blocks; Pulse, Sweep and Ripple move their heights
without shifting the bases. Try Help → Isometric Blocks · Animated morph, then
press Play under ANIMATE.

Version 2.157 adds **Isometric Blocks**, an illustrated block field with
terraces, stairs, waves or seeded heights. Its 30° outlines and separately
hatched faces can use different pens. Try Help → Isometric Blocks · Terraced
city / Rising staircase.

Version 2.156 adds **No overlap** to Leaf Field. When selected, complete leaves
and their stems stay apart by the chosen gap; if the page fills up, fewer
leaves are drawn. Try Help → Leaf Field · Leaves apart.

Version 2.155 adds **Leaf Field**, a full-page generator with mixed leaf shapes,
even-to-scattered placement, wave or whorl direction, and separate pens for
closed outlines and veins. Try Help → Leaf Field · Breezy scatter / Whorl.

Version 2.154 adds **Cross hatch** fill to Drip's Round and Pointed drops.
Hatch spacing, angle and inset set the texture; an optional separate pen colors
the fill. Thread stays a single line, and older Drip patches retain their
unfilled geometry. Try Help → Drip · Cross-hatched drops.

Version 2.153 adds **Drip**, a modifier that grows falling ink marks from
open lines or the flow-facing edge of closed shapes. Choose Round, Pointed or
Thread forms and control their spacing, length, direction and variation. The
second output carries only the new drips. Try Help → Drip · Flowing ink line /
Melting outline.

Version 2.152 adds **Adaptive Grid**. It refines a grid around a focus point,
along an incoming drawing or through a seeded noise field. Its Grid output
avoids duplicate shared edges; Cells supplies closed regions for fill effects.
Try Help → Adaptive Grid · Focus field / Follow a drawing.

Version 2.151 places Pattern Tile's **Draw as** and **Line angle** controls
above the painted grid, so they stay visible on a smaller screen.

Version 2.150 adds **Line angle** to Pattern Tile. Turn the painted-cell lines
from horizontal through diagonal to vertical; strokes meeting at cell edges
join into one pen path. Try Help → Pattern Tile · Angled lines.

Version 2.149 adds **Line** to Pattern Tile's Draw as menu: each painted run
becomes one horizontal pen stroke, so neighbouring cells join without pen lifts.

Version 2.148 adds **Pattern Tile**: paint an editable grid motif and repeat it
as plotter-ready paths across the page. Outline joins touching cells; Slash and
Cross offer simpler pen marks. A second output sends one motif tile to Seamless
Tile. Try Help → Pattern Tile · Painted page repeat.

Version 2.147 adds **Draw Path**: draw an open line or closed shape from editable
points or a freehand stroke, then connect it to any path modifier. Smoothness
also removes small wobbles from freehand drawings. Try Help → Draw Path ·
Freehand smoothing, Open barbed curve or Closed hatch shape.

Version 2.146 adds **Topology**: a Möbius strip with one continuous edge,
cylinder band, torus, Klein bottle immersion, trefoil tube and Hopf link. Each
form has plottable wire paths and a triangle Mesh output for Mesh Render. Try
Help → Topology · Möbius one edge.

Version 2.145 adds **Reaction Labyrinth** with a continuous pen path and
separate reaction-diffusion contours. Try its two Help examples.

Version 2.144 adds **Star barbs** to Barbed Wire: twisted double strands with
crossed sharp spikes and small knots, based on Daniel's reference image. The
earlier hooked, thorn and blade styles remain available. Try Help → Barbed Wire · Four strands.

Version 2.138 adds **Strand Bundle**: pen-width-aware solid stems that open into
ordered fans, flowing ribbons or chaotic threads. Split and return rejoins every
strand into the winding stem. Four Help examples cover the new behaviors.

Version 2.137 adds **Handwriting** with Cursive and Print hands: original pen
strokes, connected lowercase words, Finnish accents and seeded differences
between repeated letters. Try Help → Handwriting · Cursive note / Printed
notebook.

Version 2.136 adds **Line Shadows**: closed shapes become a hinged fan of
parallel line-filled planes. Two Help examples demonstrate a rectangle and a
four-pen letter O.

Version 2.135 added three **Multicolour Grid** Help examples and an
[English folded-grid tutorial](https://bambi8000.github.io/Muusia/learn/multicolour-grid/)
with three A3 patches, same-seed colour drift and shared-Warp variations.

Version 2.134 added **SDF Contours → Soft union**, **Image → Vector dither**,
**Glyph Halftone → Wired motif**, and the new **Weave Draft** generator with
2–4 pens. [Four English tutorials](https://bambi8000.github.io/Muusia/learn/designminis/)
include eight complete patches and actual SVG results.

**Learn Muusia:** the [public learning site](https://bambi8000.github.io/Muusia/learn/) includes seven foundation tutorials, twenty illustrated node guides, animation studies and a typography section covering all fifteen text tools. Try the interactive [Type Studio lesson](https://bambi8000.github.io/Muusia/learn/typography/index.html#type-studio) with ten treatments, then download your text as an editable Muusia project. The guides also cover per-pen SVG export, numeric controls and preparing a first physical plot through SVG or G-code. See the [guide maintenance instructions](learn/README.md) for details. Build with `npm run build`, run `npm run preview:learn`, and open `/learn/index.html` on the local preview server. The PlotterFiles additions include [five packing, stitching and growth projects](https://bambi8000.github.io/Muusia/learn/plotterfiles/) and [fourteen weave, structure and preparation projects](https://bambi8000.github.io/Muusia/learn/plotterfiles-more/), with 24 downloadable patches. These additions require Muusia 2.132 or later.

Muusia is a browser-based visual programming environment for creating plotter drawings.
You build images by wiring nodes together: generators produce line work, modifiers
transform it, and the export panel turns the result into G-code for a pen plotter or
layered SVG for a laser cutter. Everything is deterministic (seeded), everything is
live-previewed, and every numeric parameter can be driven by other nodes — including a
frame clock for producing hand-plotted animations.

Muusia runs entirely locally, has zero network dependencies, and builds into a single
HTML file you can double-click. The current source has **361 built-in node modules** across Generators,
Modifiers, Decorators, Combiners and Math, plus multi-sheet output (Mega Canvas),
production layout (Mini Canvas), a laser-guided magnet jig for paper hold-down,
and real-city map import from OpenStreetMap GeoJSON extracts (docs/MUUSIA-MAP.md).

**Long receipt artwork.** Choose **Receipt 80 mm × 1 m** in Size preset.
Ribbon's **Shape → Long** adds Line, Pleated and Channels forms with repetition
distances in millimetres. **Kaisla** draws long tapered reeds with leaves, joints
and feathery or cattail heads. Help includes two one-metre Ribbon examples,
one-metre reeds and three-metre cattails. Receipt export and LATU preview support
up to 353,357 raster rows (about 50 m at the measured dot scale). Direct USB
printing uses small acknowledged bands; the print-server update is required.
The receipt route fits the artwork to 512 dots, so nominal canvas millimetres
are not a calibrated physical print size.

The **Mold** generator animates spreading mold colonies or branching mycelium.
Choose Motion → Timeline and press Play in ANIMATE; Manual exposes Growth %.
Two starter patches are available under Help → Mold.

The current source also includes **Lattice Type**: an authored grid alphabet with
rounded bowls, projecting crossbars and junction dots filled by real plotter
strokes. Find its starter under Help → Lattice Type · Transit lattice.

---

## 1. Install & build

Requirements: Node.js (18+).

```bash
git clone https://github.com/Bambi8000/Muusia.git
cd Muusia
npm install
npm run build        # -> dist/index.html  (standalone, works offline)
npm run dev          # -> live dev server for development
```

`dist/index.html` is the whole application in one file. Archive versions as
`Muusia-v2.20.html` etc. On macOS you can wrap
`open -na "Google Chrome" --args --app=file:///path/Muusia.html` in an Automator
application for a dock icon, or use Safari's *File → Add to Dock*.

**Update routine:** edit in the repo (`src/App.jsx` for engine/UI, `src/defs/nodes/*.js` for nodes) and `npm run build`.

Known `file://` caveats: the *Set default* startup patch depends on browser storage
(reliable in Chrome, moody in Safari); the Copy button uses a fallback path. Everything
else — file save/load, exports, custom nodes — is identical to the dev server.

## 2. Core concepts

**Path set.** Everything on a blue wire is a set of polylines:
`{ paths: [{ pts: [[x,y],...], closed, layer }] }` in millimetres.
**Point order is pen direction** — a first-class property used by routing
("preserve direction"), brush rotation, and the Reverse node.

**Layers = pens.** Each path carries a pen index 0–11; pen colors and names are editable via the toolbar **Pens** popover (persisted locally; preview/SVG colors only — G-code names the pen in comments). Layers become pen-change stops
in G-code and `<g>` groups in SVG.

**Typed wires.** Blue = paths, green = numbers, yellow = stroke style. Only equal
types connect. Every numeric parameter automatically exposes a green input port, so
any value (Value, Random, Math, Frame) can modulate any parameter.

**Determinism.** No `Math.random()` anywhere: all randomness flows from seed
parameters. The same patch always plots the same drawing — which is what makes the
animation system possible.

## 3. The interface

- **Left palette** — nodes by category; drag to canvas. Custom nodes show a × to
  remove. Generators and Modifiers are organized into collapsible **theme folders**
  (Generators: Geometric, Organic & Flow, Drawing Machines, Nature, Creatures,
  Space, Scientific, Structural, Text & Image; Modifiers: Transform, Deform,
  Path Ops, Cut & Split, Fill & Style, Pen & Output). The **All nodes** checkbox at
  the top lists every node alphabetically within its category, ignoring folders.
- **Canvas** — the graph. Click selects, drag moves, drag from port to port wires.
  Cmd/Ctrl+Z undo, Shift+Cmd+Z redo, Delete removes, Cmd+G groups a selection into a
  subgraph (double-click to enter).
- **Quick-add** — press **G**/**M**/**D**/**C**/**X** for a searchable list of
  Generators / Modifiers / Decorators / Combiners / Math, **N** for all. Type to
  filter, arrows + Enter to place.
- **Right panel** — live preview of the selected node (Space = large overlay preview,
  with a route simulator showing draw order and travel moves), parameters, ANIMATE,
  Machine Setup, and export buttons. Canvas size accepts free-typed values (min 10 mm,
  no upper limit — metre-class beds are fine); values commit on blur/Enter.
- **⚙ node setup** — every node header has a gear that opens NODE SETUP: give the
  node type a personal **nickname** (yours, saved in this browser; shows in headers,
  the palette and quick-add search — search matches nicknames too), and set a
  per-node **max** for any slider (saved with the project, ↺ resets).
- **? button** — in-app help and loadable beginner examples.
- Nodes with spatial parameters (Stretch, Crop, Magnet, Lens, Tangle Zone, Mirror,
  Explosion...) draw dashed **guide overlays** in the preview when selected.

## 4. Machines & export

**Needle punching.** Select **D — Needle Z (max 2 mm)** or add the preset in
Machine Setup. Use **Help → Needle Test · Depth and spacing** for rows of at least 20
punches at a constant depth and spacing, or connect Needle Punch last.
The default test maximum is 0.5 mm. The profile
rejects plunges over 2 mm, and lifts 3 mm before travel. A rigid needle holder
replaces the servo lift. See [needle setup and calibration](docs/needle/README.md)
before using the updated Klipper macros; these require machine commissioning.

Machine Setup supports multiple machine profiles (work area, origin on the canvas,
flip-Y, Z heights, speeds, pen-change pause command, optional brush rotation and dip
routines). The active profile is used for G-code. Profiles import/export as
`.muusia-machine.json` via the ⇣/⇡ buttons, and a standalone configurator
(`muusia-machine-setup.html`) builds them with presets, a bed diagram and a
lift-time estimate — no JSON editing.

**Test crop.** Sample an A4 or A3 region of a larger drawing at its original
physical scale. Enable **Test crop** in the normal, large or Focus preview,
choose paper orientation, move the frame and set **Margin mm** (10 mm by
default). The dashed inner frame shows the drawing area. **SVG / DXF / G-code
test 1:1** downloads leave the margin blank, retain the full sample paper size
and preserve line dimensions and pen layers. The full artwork canvas and
ordinary exports stay unchanged. Use actual size / 100% in your plotter program.
G-code follows the active machine profile's **Flip Y (machine Y up)** setting;
LATU's **Y+ points up** changes only its display.

**Direction Passes** separates an existing drawing
into horizontal and vertical G-code jobs. Connect your finished grid drawing to
the modifier, select it and download **G-code passes .zip**. Run Horizontal, turn
the tool manually 90° about its centre, then run Vertical with the same paper
placement and machine origin. Other directions remain in a separate file.
Coordinates stay 1:1 and routing is independent inside each job. The pane also
offers individual files and sample-paper passes through Test crop. Start with
the Help example **Direction Passes · Grid islands**.

**Muusia Guide** opens a live side panel from the
top-bar **Guide** button. **Selected node** explains its actual reference,
inputs, outputs and current settings, including values driven by wires.
**Check patch** finds broken ports, mismatched types, duplicate inputs and
feedback loops in the current group level. Free inputs are not automatically
errors. **Prepare a plot** follows the active machine profile and test crop,
compares drawn XY bounds using the correct sample height for Flip Y, and offers
the existing sample and direction-pass downloads. Search finds nodes and
step-by-step guides; common Finnish terms such as `ruudukko` also work. Node
instructions use the existing English reference and Learn content. Adding a
node from search is an explicit action and supports normal Undo. The guide
runs locally, without an AI model, account or service. Esc closes it.

**Animated spike lengths.** 3D Spikes now offers Wave, Noise and Pulse length
modulation with depth, spatial scale/axis and phase. Wire Frame's rot ° to
Modulation phase °, or select Timeline motion and press Play. Roots and framing
stay fixed while lengths change. Try Help → 3D Spikes · Travelling lengths.
The browser tab is named Muusia.

**Frame triggers.** Frame now has Bang and Toggle outputs. Choose a frame fraction
(such as 1/4), Custom interval or seeded Random chance. Bang is a one-frame pulse;
Toggle holds an On/Off state between hits. Both can drive node checkboxes through
green value ports. Every node checkbox is supported, including each individual
choice in Test Card's checklist. An unwired choice keeps its manual setting;
disconnecting restores it. Animation batch export also works from a blank frame.
Try Help → Frame · Bang and Toggle.

**2D to 3D.** Five modes share projected Drawing/Silhouette paths and a real
orange Mesh output for 3D Spikes or Mesh Slice. Inflate swells closed outlines;
Extrude gives flat caps and vertical walls, preserving even-odd holes. Tubes
wraps open or closed strokes in round tubes. Ink height builds a relief from
vector ink density; Depth map uses an uploaded image (light is high by default).
Reliefs have a flat base, smoothing and a height curve. Controls follow the
selected mode, and images are saved in the patch. Camera/size never change the
Mesh. Try the three Inflate and four new **2D to 3D** Help examples.

**Mode-specific controls.** Node cards and Guide show settings used by the
current mode or enabled feature. Switching modes preserves hidden values.
Connected numeric inputs that are currently unused keep a small connection
row, allowing the wire to be disconnected without showing an unused slider.
Visibility follows live wire values.

**Bed-plotter pen lift.** For machines whose Z axis is a heavy bed (e.g. the
Ultimaker S5), two settings matter: **Z-hop** lifts only slightly between nearby
paths (full Lift height is reserved for pen changes), and **settle delays**
(down/up, in ms) pause after the bed moves so the pen doesn't drag before the bed
stops. A servo lift wants near-zero delay and no z-hop; a bed wants 80–150 ms and
z-hop on. **Z feed** sets lift speed.

**Wearing media (chalk, charcoal, soft graphite).** These can't hold constant
pressure as the tip wears — the real fix is a spring-loaded / gravity / magnet pen
holder that keeps force constant and absorbs both wear and bed unevenness. To
schedule the periodic manual advance, enable **Maintenance pause**: every N mm drawn
the pen lifts and pauses (M0) with a custom message ("Advance chalk"), then resumes.
Staying in place preserves registration; parking uses Klipper SAVE/RESTORE_GCODE_STATE
to return exactly.

- **Optimize route** — greedy nearest-neighbour reordering per pen to minimize travel.
- **Preserve direction** — when on, paths are never reversed (brush work); when off,
  the router may flip paths to halve travel.
- Machine Setup shows a **bed diagram**: the work area with the canvas placed at the
  origin (red if it doesn't fit).
- **GENERATE G-CODE** exports the *selected node's* output; the header includes the
  machine, origin, a work-area warning and a time estimate (draw/travel meters and
  minutes).
- **EXPORT SVG** — millimetre-true SVG with one group per pen layer.
- **EXPORT DXF** — DXF R12 for laser cutting: POLYLINE entities on one layer per
  pen (`PEN_0`…`PEN_11`, nearest-ACI colors so LightBurn/RDWorks pick them up as
  separate cut layers), y flipped to DXF's y-up so the file opens the same way up
  as the SVG. Millimetre-true; R12 carries no unit field, so answer "mm" if the
  importer asks. Point z (pen plunge) is dropped — laser output is 2D.

**Mega Canvas (multi-sheet).** Open **Surface Composer → Mega Canvas**. Compose
on a virtual canvas of C x R sheets with
**Overlap** or **Gap** seams; export slices the work into per-sheet tiles with
optional crop marks on a chosen pen and downloads everything as **one ZIP**
(`name-tile-01-r1c1.gcode`, ...). The bed diagram and previews show the full mega
canvas. Optional tile labels draw a running number + row/col small in each sheet's
bottom-left corner on the mark pen, for sorting the physical sheets. *Download
full SVG (composed proof)* saves the whole composed work as one SVG at full mega
size — a proofing reference to compare against the preview; the numbered tiles
remain the plottable output.

**Mega Canvas Roll (wallpaper).** Open **Surface Composer → Roll Mode**
to compose onto adjacent wallpaper strips: set the **Roll width**
(530 mm default), the **Strip count**, **Strip length** (e.g. wall height)
and **Machine piece length** one machine setup can plot. **Generate roll strips**
builds the regular layout. The seam +
Overlap/Gap applies only between strips (Overlap = hang overlapped and
double-cut; Gap = hang with spacing); along the roll there is **no seam** —
pieces continue exactly, and registration ticks are drawn on both roll edges at
every piece boundary: after advancing the roll, align the pen at y=0 with the
ticks plotted at the end of the previous piece. Piece labels read `S1 P2`
(strip/piece) and files download as `name-strip-01-piece-02.gcode` so they sort
in plotting order, one strip at a time. The last piece is shorter when Length
does not divide evenly; the summary warns if a piece exceeds the machine work
area. Works with G-code, SVG and DXF downloads and with the magnet jig.

**Surface Composer (local preview).** Open **Surface Composer** in the toolbar
to compose a large physical surface from paper strips. Choose a graph output or
an original PNG/JPEG/WebP image, generate vertical/horizontal/diagonal strips,
then drag, rotate or resize individual papers. Numeric controls separate paper
width, printable width/offset and physical gap. Orange handle rotates (Shift
snaps to 15°); blue handle changes length. Wheel zooms and dragging the background
pans. Undo/Redo restores edits and generated layouts. **Save project** includes
the original image and every strip; old projects start with a fresh surface.
The initial nominal 80 mm paper uses the Epson's checked 4.6 mm side margins.
**Total paper** shows visible-strip metres plus an editable feed/cut allowance,
compared against roll length minus manually entered used paper and reserve.
**Print / continue** prints one selected strip or start/end range by default.
After each strip, wait for cooling and start the next one yourself. Consecutive
printing of the remaining strips is an explicit, unchecked option for short work;
it is never restored from a project. Select any strip and millimetre offset to
resume. Original image mapping stays fixed. The local Print service accepts a
long strip as one job with one final cut, using the measured Epson scale.
**Export PNG** saves the selected whole strip, or all visible strips in print
order as a ZIP with `manifest.json`. Choose full paper with white margins or the
printable area only, at the measured Epson density or 150/300/600 dpi. Original
image colours and graph pen colours are preserved. PNG files embed density and
geometry; the ZIP manifest also records position, angle, size and order. Export
ignores the physical print cursor and never sends a printer job. Use **actual
size / 100%**, with fit-to-page off. Long images stream in small blocks; Cancel
stops the export without downloading a partial file.

**Unified Mega Canvas / Roll (local preview 2.181).** Both modes now use this
same large editor, side panels, dimension fields, zoom/pan and paper handles.
Choose **Freeform layout** or simply move/rotate/resize a paper. Sheet dimensions,
rows/columns and seams are generator settings: **Generate sheets** or **Generate
roll strips** replaces the arrangement, and Undo restores it. The Mega Canvas,
Roll and Freeform Strips arrangements persist independently in the project;
switching tabs keeps manual work. Sheets show count, area and combined length;
rolls show total metres and the editable roll budget. Dashed blue lines show
Roll machine-piece boundaries within the continuous physical paper.

**Arrange papers (local preview 2.182).** Fan, Radial, Progressive Rotation and
seeded Random arrange the existing **visible** papers in any of the three
families. First generate the required paper count/sizes, then choose the pattern
and press **Arrange N visible papers**. Changing settings alone keeps the current
layout. Fan shares a pivot, Radial follows a full circle or partial sweep, and
Progressive Rotation spaces centres in a row while incrementing the angle.
Random exposes centre bounds, angle range and a saved seed; optional absolute
minimum/maximum lengths vary paper length. **New variation · seed +1** applies the
next seed. Reapplying a seed repeats the layout without cumulative length changes;
hiding a different paper does not reshuffle Random. Stable IDs, widths, margins,
print/Z order and hidden papers are preserved. Layouts remain manually editable;
Undo restores the previous arrangement. The source stays fixed, and papers can
extend outside the artwork. Pattern settings save separately in each family.

**Plotter / vector files** exports selected or all papers through the existing
SVG/DXF/G-code engines. Regular layouts use the original slicers; freeform layouts
transform the artwork into each paper's local coordinates first. Roll piece
length applies along that local axis, with a short final piece and optional
registration ticks. Changing paper angle never rotates the machine's coordinate
system or fits the artwork again. PNG/ZIP works with both image and graph sources;
vector output needs graph lines. Original selected-graph animation batches and magnet-jig exports
remain available with regular layouts. Freeform layouts use the dedicated layout
exports; animation batches and magnet-jig files for them are not implemented yet. No file export
starts a physical print or plot.

**Mini Canvas (production runs).** The inverse, as a node: *Auto grid* packs up to six
wired compositions into a contact sheet; *Fixed size* replicates one mini size
(postcard 148 x 105 etc.) N times across the sheet, cycling wired inputs, with
**L cut marks** at the corners and **T fold marks** at an exact mm position from the
card's left/top edge — both on their own Mark pen, so plot them in pencil and erase.

**Magnet jig (laser-guided paper hold-down).** The machine profile stores a laser
pointer offset (LASER JIG: offset X/Y, on/off commands). The export panel's MAGNET JIG
section then produces a g-code that drives the pen-up laser to each magnet spot and
pauses (M0) — drop a magnet, press continue.
- **Auto** mode proposes the safest spots (farthest from pen lines, Clear mm minimum,
  Edge margin, Spread spacing) — never an unsafe placement; a dense drawing with a
  large Clear may yield fewer spots than asked, with a warning in the file.
- **Manual** mode: **+ Place magnets**, then click the preview to add, drag to move,
  double-click to remove. Coordinates are exact mm and save with the project.
- Both modes show numbered markers in the preview; with Mega Canvas the jig is
  computed/split **per sheet** in sheet-local coordinates, and multiple jigs download
  as one ZIP whose files sort next to their tiles.

## 5. Animation

Physical animation: plot N papers as frames, scan, assemble.

1. Set **Frames** in the ANIMATE section.
2. Add a **Frame** node (Math category). Outputs: `t 0→1` (linear ramp),
   `frame #` (integer), `wave loop` and `ping-pong` (seamless loops — frame N
   continues into frame 0).
3. Wire outputs into any parameter. `frame #` into a Seed gives per-paper randomness
   (the hand-drawn "line boil"); `wave`/`ping-pong` into sizes/amounts gives smooth
   loops; for a full rotation use `frame # → Math (× 360/frameCount) → Rotate`.
4. **▶** previews the animation live. **All frames → gcode/svg** re-evaluates the
   graph per frame and downloads one file per frame (`name-f000.gcode`, ...) at
   450 ms intervals — allow multiple downloads in the browser when asked.
   Mega Canvas and animation don't combine: keep animations single-sheet.

Anything *not* wired to Frame is identical on every paper. Add a **Reg Marks** node
last in your Merge for scan registration.

## 6. Custom nodes & modules

- **Node ⇣** imports a node definition file. The full authoring spec is in
  `MUUSIA-NODE-API.md` — it is written to be handed to an AI assistant, which can
  produce an importable node from it. Custom node sources are embedded in saved
  patches, so patches are self-contained. Re-importing a key updates the node;
  × in the palette removes it (blocked while instances exist).
- **Mod ⇡ / Mod ⇣** exports/imports a *selection* as a reusable module (subgraph
  with remapped ids).
- **Promoted parameters:** inside a group, click the ☆ next to any parameter to
  expose it on the group's face — the group card then shows that control directly
  (× removes it). This turns groups into reusable instruments.
- Patches save as `name.muusia.json` (old `plotter-patcher` files still load).

## 7. Architecture notes

One registry (`DEFS`) holds every node as a self-contained definition. Since the C0 split each built-in node lives in its own file under `src/defs/nodes/` (assembled by `src/defs/index.js`); the engine in `App.jsx` knows nothing about specific nodes — type,
category, pins, typed parameter descriptors, an optional `overlay()` for preview
guides, and a pure `compute(ins, params, ctx, node)`. The engine knows nothing about
individual nodes; adding one never touches existing code. The same evaluation path
serves the live preview, the route simulator, and per-frame animation export. G-code
is generated by Muusia's own direction-aware exporter (not vpype), because stroke
direction is data here.

Features that need the *final* geometry, the machine profile and Mega Canvas tiling
at once (crop marks, the magnet jig, tile slicing) live at the **export level**, not
as nodes — a node can't see routing or sheet splits. The single-file ZIP writer is a
hand-built STORE-mode implementation (with real CRC32) because browsers block long
sequential download bursts.

## UI conveniences (v2.23+)

- **Paper presets** — toolbar select (A5–A2, wide/tall) sets the canvas size; the mm boxes stay for custom sizes.
- **Preview zoom** — wheel zooms to cursor, drag pans, double-click resets; works in the sidebar preview, the enlarged preview and the pop-out window.
- **Pens popover** — edit all 12 pen colors and names; saved locally.
- **D button** — duplicates a single node from its title bar (Cmd/Ctrl+D still duplicates the selection).
## 8. Roadmap / ideas

Frame-sequence export as a single ZIP · custom pen palettes · per-pen time estimates ·
value ports on promoted group params · multi-tip brush tool change (servo) ·
zoned vacuum table workflow for wet media · registration marks for mega sheets ·
GitHub `nodes/` library folder.

**Receipt ASCII:** Help → Receipt ASCII · Beautiful error creates drifting character groups inspired by a beautiful error print. Select the node, then PRINT ASCII RECEIPT or DOWNLOAD ESCPOS. Density, Wave, Drift and Corruption shape the pattern. Print uses native Epson characters.

Receipt ASCII now includes **Character size × (1–8)**. Columns and row spacing automatically fit the enlarged native characters; preview and ESC/POS output use the same size.

**Merge now preserves Receipt ASCII layers** and overlaps them at their original positions and character sizes. Start with Help → Receipt ASCII · Merge two sizes. Native output requires the updated Print server.
