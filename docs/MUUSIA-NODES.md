# MUUSIA — Node Reference

All 376 built-in nodes in the current Muusia source. Conventions used below:
most generators accept a **Style** input (wire a Stroke node to get dashes etc.)
and have **Margin**, **Seed** and
**Pen** parameters; those are not repeated in every entry. All numeric parameters
accept value wires. *(mm)* means millimetres on the canvas.
Checkbox parameters also accept green value wires: values below 0.5 mean Off,
and values at least 0.5 mean On. A wired checkbox shows its evaluated state and
is read-only; removing the wire restores its stored manual value. Parameter
wires also work through exposed group inputs.
Every item in a multi-choice checklist has its own input. Test Card's Tests
choices can therefore follow different Bang/Toggle signals; the other choices
keep their saved manual values. With all tests Off, Test Card outputs no paths.

Controls appear only when the selected mode or enabled feature uses them.
Hidden settings retain their values when switching back. An inactive numeric
input with a connected wire keeps a compact connection row so the wire can
still be disconnected; it does not show an unused slider. Visibility follows
live wired values as well as stored settings, including in Muusia Guide.

*Fit canvas* on decorative generators centers fixed-position drawings, reduces
oversized work to the selected paper and enlarges a few very small defaults on
A2. Switch it off when a node's millimetre size or position must be exact.
Single Marker, Card Sheet and Needle Test keep their physical dimensions:
Single Marker can deliberately sit outside a changed canvas, and a Needle Test
returns no punches when its specified calibration grid cannot fit.

---

## Generators (240)

**Brush / Ink Decay** — a physical brush operation planner for fixed-length
image marks or existing curved geometry. Single, Center Out, Outside In, Full
and Offset Dual share overlap geometry, with Fixed stroke length or Fixed
footprint sizing. Each physical stroke loads separately. Ink depletion follows
contact distance; conditioning strokes consume ink in a separate machine-space
purge tray. Three-point, ramp, fade and periodic Z envelopes support per-stroke,
global-footprint or independent A/B pressure. Pressure is Z displacement, not
measured force. Distance LUT profiles keep optical density, coverage and width
separate and record brush/ink/paper/loading conditions. Calibration and Z
calibration produce repeatable fresh-loaded tests. Dedicated or batched drying
keeps the brush lifted and applies nozzle XY offset after artwork origin/Flip Y.
Simulated appearance, pressure, direction/order and full machine-operation views
are available. Keep this node last: transformed/merged/cropped plans are refused
for machine output. Use Brush Bed Z profile and set measured stations/limits.
Seven Help starters; no physical calibration or hardware installation is implied. Source Paths offers Path strokes: Follow path (legacy contour), Along path (separate tangent strokes), or Across path (90° marks). Stroke spacing mm sets mark centres along the source; length and paired-stroke settings apply to each mark. Movement switches between continuous motion and contact stops without lifts, with Even/Random placement, independent stop spacing, offset and dwell; Seed repeats random stops.

**Stamp / Ink Decay** — physical single-colour stamping from an image or wired
points, with fixed stamp size and simulated or measured ink depletion. Tone Steps
selects usable shades; Sequential, Distance Priority, Ink Priority and Balanced
plan the exact ink loading, artwork and purge operations while preserving tone
assignments and overlapping-stamp order. The panel shows physical playback,
nominal print time, travel, tone error and a Sequential comparison. Calibration
prints numbered repeated series; manual LUTs and measured repeats supply named
importable/exportable profiles. Ink Residue previews the exact purge impressions
as a separate work and exports a millimetre SVG and ordered JSON operation log.
Purge layouts include Sequential grid, Serpentine grid, Spiral, seeded Random and
Phyllotaxis, with safe footprint spacing and actual fitted capacity. Use Stamp Z,
set measured ink/purge machine coordinates and Z limits, and export this node
last. Artwork uses machine origin / Flip Y; ink and purge remain absolute machine
coordinates. Ink Residue adds no presses and prints as part of the complete job.
See docs/MUUSIA-INK-DECAY.md and the four Stamp / Ink Decay Help starters.

**Avatar 3D** — adult male and female human figures from the CC0 MakeHuman mesh, with repeatable anatomy seeds and 25 body adjustments. Independent head, torso, arm and leg controls supply natural pose presets, smooth pose transitions, walk cycles and running with a flight phase. **Stand / walk / run** blends between Standing, Walking and Running while preserving the shared step phase; speed, stride and arm swing remain adjustable. **Brush** creates minimal broad-ink centerlines; **Contours**, **Hatching** and **Contours + hatching** make fine-pen drawings, with 0.35 mm width and a separate drawing seed. Front, side, back and manual rotation work with anatomical Bust, Feet and Band slicing. Outputs are **Drawing**, **Silhouette** and the complete posed **Full body mesh**, which connects to Mesh Slice. Help includes Run cycle, Stand, walk, run, Walk cycle, Pose transition and Seated pen study starters.

**GIF to G-code** — animated GIFs become genuine pen-plotter XY paths. Open a GIF
or start with the colour demo. Contours traces joined closed tonal boundaries,
including holes; Contours + hatching adds shading. Hatching uses straight
page-anchored lines with stable tonal levels. Crosshatching adds a perpendicular
family in shadows. Stipple draws real closed 12-point circles, with fixed seeded
Density or tone-dependent Size. Dot diameter is physical and capped to 90% of
its cell spacing. Drawing, Contours and Shading are separate blue outputs.
Contour threshold selects the traced tone; Simplify and Min path length remove
tiny moves. Line / dot spacing is in millimetres. Sampling controls the tonal
field; frame-independent worst-case bounds may uniformly reduce sampling or
increase spacing, retaining complete frames within the point budget.
Contain/Cover, Scale, Rotation, offsets and Keep aspect ratio use the original
GIF proportions. Unlock for independent Stretch X/Y. Colour channel, brightness,
contrast, gamma, black/white points and inversion tune colour conversion.
File intake reuses GIF to Receipt's tested full-frame decoder and frozen RGB
format: transparency, interlace, local palettes, disposals and original delays.
Import sets ANIMATE Frames. Manual selects a still; Timeline follows Play.
Matching frame counts, one Cycle and zero Phase visit each source once; Original
timing samples delays. Saved projects retain all decoded frames and timeline count.
Select Drawing and use GENERATE G-CODE for one frame or ANIMATE G-code × N for
a ZIP with one complete machine-profile program per frame. The existing origin,
speed, pen-lift and workflow gates apply. SVG/DXF contain the same actual strokes;
there is no raster-width approximation. Downloading does not run the plotter.
Limits match GIF to Receipt: 20 MB / 240 frames / 4 million source canvas pixels,
uniformly downsampled to at most 6 million frozen pixels and a 1024 px long side.


**GIF to Receipt** — open animated GIFs and convert every frame to black receipt
linework. Import sets ANIMATE Frames and preserves all frames, transparency,
frame disposal and delays. A built-in colour demo works without a file.
Scale, Rotation and offsets position the image; Keep aspect ratio uses the
original GIF proportions. Unlock it for independent Stretch X/Y. Contain or
Cover sets the initial fit; Margin crops at the paper edge.
Luminance, Average, individual RGB or Darkest channel feed Brightness, Contrast,
Gamma, Black/White points and Invert. Monochrome offers fixed Bayer 4×4/8×8,
Floyd–Steinberg, Atkinson or Threshold, with strength and alternating scans.
Drawing Outlines leaves white interiors for colouring by hand; Outlines + light
tone and Ink amount create a faint colouring guide. Outline threshold controls
edge detail. Detail is uniformly reduced if necessary to keep complete frames
within the point budget; the grid stays fixed during animation.
Manual selects a source still. Timeline Every source frame visits each source
once with matching frame counts, one Cycle and zero Phase. Original timing
samples delays into equally spaced timeline frames. Play previews motion.
**Receipt strip × N** joins all numbered, registered frames into ONE continuous
receipt file, without cuts or extra feed between frames. Cut applies only at
the end; turn Cut off to leave even the strip attached. Maximum strip length
is 50 m including registration margins. **Receipt × N** retains separate files.
The strip is useful for hand-colouring then rephotographing the animation.
Downloads do not print. Native receipt output honours each sampled row's width;
SVG/preview use the same hint, while G-code/DXF remain centreline geometry.
GIF intake supports up to 20 MB, 240 frames and 4 million canvas pixels; all
frames are kept with uniform downsampling to at most 6 million frozen pixels
in total (long side ≤1024). The portable project includes these decoded RGB
frames and the saved ANIMATE frame count, so the original file is unnecessary
after saving. Malformed or larger
files report an error instead of silently dropping frames. Browser import uses
ImageDecoder with a disposal/interlace-aware image-bitmap fallback.


**Text Roll** — two constructions around a three-dimensional Drum or Ring.
Raised ribbon is one continuous, periodically closed band. The same horizontal
rows pass through spaces, rise into the lettering and return to the band inside
counters. The rows follow the ribbon's horizontal direction before camera
projection; they are not nested letter outlines. Horizontal lines sets density,
Letter depth raises the text, Relief shoulder rounds its transitions and Ribbon
padding adds blank borders. Empty text leaves the plain band. The complete
surface, including the base in counters and spaces, participates in hidden-line
removal. The ribbon always spans a full circle. Mesh/point/work budgets adapt
the whole surface uniformly or refuse it; no partial strip is exported.

Floating letters preserves the original separate solid glyph sculptures exactly,
including old patches with no Construction setting. Contour slices repeat their
outlines through Letter depth, making curved side walls visible. Arc applies
only to this construction. Round and Block use the shared uppercase stroke
alphabet, thickened into a union with real face triangles and closed counters.
Text supports ÄÖÅ; unsupported characters become ?. Radius, Letter height, Arc,
Repeats, Weight and Tracking change the sculpture; Wave, integer Waves and Twist
deform the travelling letters. Scroll makes full turns, Rock sways and Tumble
turns the whole object. Direction reverses motion. Manual Phase chooses a still;
Timeline follows ANIMATE with zero to four whole Loops and exact endpoints.
Every pose reconstructs independently. The camera uses a phase-invariant
envelope, preserving framing through the loop; View angle/elevation/roll and
Perspective change the projection. Hidden lines uses two-sided solid letter
faces and side walls, leaving counters and empty space genuinely open. Disable
it to retain all back contours. It has a bounded 420-cell depth-buffer resolution,
so very fine visibility edges are approximate. Size and Margin set the fitting
box shown by the guide. Ordinary XY output exports through SVG, G-code and the
native receipt animation pipeline; apparent depth never becomes machine Z.
Up to 64 normalised characters and four repeats. Work and complete geometry are
bounded; dense text uniformly reduces slices/resolution or is refused whole at
120k points. No later characters are silently dropped. Four live 72 × 100 mm
Help starters retain the drum, ring, rippled scroll and rocking receipt. Three
additional starters demonstrate Raised ribbon, Wave ribbon and Raised ring.

**Pixel Blast** — eight seeded animated black pixel effects: Firework, falling
Willow trails, three-burst Volley, rising Mushroom cloud, Ground blast,
concentric Shockwave, opposing-beam Collision and a jetted Fountain. Designed
for 72 × 100 mm receipts as well as ordinary vector output. Manual Phase selects
a still; Timeline adds the current frame and an integer Loops per timeline.
Phase offsets the cycle. A short empty interval resets each event; loop endpoints
match exactly and scrubbing never accumulates old particles. Each pose uses the
same physical grid and framing. Pixel size is in canvas millimetres; Pixel fill
controls the gap. At 100%, adjacent filled cells merge into scanline runs. Filled
pixels are real tightly spaced serpentine strokes; Pixel outlines retains each
cell's outline. No SVG fill or screen-only opacity is required. Source paths
therefore work with SVG, G-code and the normal black receipt raster renderer.
Trails, Gravity, Wind, Smoke and Rings appear for the effects that use them.
Mushroom cloud now grows from a short hot core into a feeding stem, a broad
billowing cap and two counter-rotating folds, then tears into drifting smoke.
Cloud rise adjusts its height, Cap width sets the crown's spread and Cap roll
changes the overturning motion and internal light seams. Seeded texture follows
individual billows, keeping adjacent poses coherent on the fixed pixel grid.
Centre, Blast size, Grain and Seed change the composition. Guides never export.
Grid work is bounded at 45k cells; dense results uniformly increase pixel size
and retry before allocating paths. The complete result fits 110k points or is
refused whole. Extreme aspect ratios that cannot hold a square grid are refused.
No tail of a drawing or later receipt rows are silently truncated.

Help includes eight live receipt-sized starters and a static 72 × 480 mm strip
of six manual firework poses on the same 1 mm grid. For individually numbered
animation receipts, choose 24 or 32 ANIMATE frames and Receipt × N: the existing
export downloads a ZIP with frame numbers and registration marks. DOWNLOAD
RECEIPT FILE saves the selected still. Sending files to the printer is separate.
These are graphic particle models, without a physical explosion/collision solver.

**Slice Raster** — one registered image or wired drawing interpreted with different halftones
in up to eight slices. Strips uses a shared Slice angle; Grid uses Columns;
Collage makes seeded non-overlapping rectangular partitions. Each active slice
has its own Raster selector. Advanced slice settings exposes Size share, raster
Angle, Raster pitch, Ink strength and Pen independently. Size share sets strip
width, per-row Grid width or target Collage area. Raster choices are Lines
(tone-lengthened hatch marks), Dots (filled round spirals), Crosshatch (an extra
shadow screen), Waves (tone-modulated broken wave hatches), Squares, Diamonds
and Off. Dot fill pitch is actual spiral spacing; match it to the physical nib.
Changing pitch produces the coarse/fine collage effect across one image.
The blue *Drawing* input accepts another node's Paths, including text and shapes.
Source Auto prioritises a connected drawing, including an empty one. Drawing
(wired) requires that input; Image file and Tone study ignore the wire. Style
keeps its original input index. Drawing stroke mm sets the interpreted source
line width; Fill closed shapes fills even-odd interiors per source pen while
retaining stroke borders. Open paths remain strokes. Source paths are interpreted
as black; each slice's Pen controls output ink. Drawings retain their canvas
coordinates and are clipped to Margin, independent of Image fit. Every slice
samples one stationary drawing raster. Source caps: 30k paths / 120k points;
bounded raster work coarsens the complete field or refuses the whole request.
Help: Slice Raster · Wired lettering.
Without a wire, Auto starts with the original Tone study until a PNG/JPG is loaded.
Image file requires a valid image; Tone study explicitly ignores the file.
Contain fits the whole picture; Cover crops it to the paper margin. All slices
sample this one shared mapping and retain the image's proportions and position.
Gap leaves empty seams. Mask phase moves the region masks over a stationary
image and stationary raster fields, wrapping at the edges; it does not move
the photograph. Motion Timeline follows ANIMATE with integer Cycles and no
duplicated endpoint. Manual exposes Mask phase for scrubbing or a Frame wire.
One slice is static. The partition and screen grids are deterministic;
Collage seed changes only that partition. White cutoff, Contrast, Gamma and
Invert apply to the shared image, before each slice's Ink strength.
Every mark is a real pen path, clipped to its convex slice and image bounds.
The region guides are never plotted. Dense requests coarsen all pitches, spiral
fill and sampling together until complete output fits the work/110k-point budget
before Style. No later slice is silently discarded. Extreme impossible requests
return empty. Four Help starters: Four screens, Diagonal resolutions,
Collage in six rasters and Moving raster windows. Search: slicer, halftone,
collage, rasteri, viipale.


**Word Shape** — words arranged as a typographic silhouette. Shorten rows
starts with the complete text and removes letters from End, Start or Both sides.
Triangle down reproduces ABRACADABRA down to A. Other presets are Triangle up,
Diamond, Hourglass, Circle, Heart (two top lobes), Square and Hexagon.
Rows from text uses the character count; Diamond/Hourglass use 2N-1 rows.
These built-in shortened compositions fit a centred Width/Height box, rather
than clipping text against a polygon. Repeat text and Whole words instead flow
through the actual preset region. Whole words never splits a word.
Shape source Auto uses incoming closed paths at their existing canvas coordinates,
including even-odd holes and disconnected regions; empty Auto uses the preset.
Wired shape explicitly requires a valid region and ignores Built-in width/height.
Built-in ignores the Shape wire. Place text Inside fills the region; Outside
fills the surrounding page within Margin, leaving the region empty.
Wired regions always use geometric flow, including Shorten rows (the longest
text prefix/suffix that fits each available interval). Glyphs stay upright,
complete and uncut; conservative character boxes and Clearance can leave small
empty gaps at tight corners. The source shape is only a guide and is never
added to Text output. Merge it separately to draw its outline.
Plotter and Serif are true single-line capital strokes, including ÄÖÅ.
Unsupported characters become ?, whitespace and | become spaces. Letter height
is cap height; accents and serifs count in the fitting/clearance box. Fit text
can reduce that height to fit Rows. For Whole words it fits the longest word,
while Repeat text wraps without shrinking a whole phrase to one line.
Row alignment, Letter spacing and Row spacing shape the typography.
Text is capped at 240 characters and 160 rows. Extreme requests return empty
as a whole at work/2,500-letter/100,000-point limits, before Style; later words
are never silently truncated by a budget. Six Help starters include the reference
triangle, Diamond, Hourglass, Heart of words, Inside a letter and Around your shape.
Search: word, calligram, concrete poetry, sana, muoto, kolmio.


**Adaptive Grid** — a square grid that refines its cells near a focus point,
an incoming drawing, or a seeded noise field. *Detail source* selects Focus,
Input drawing or Noise. Focus X/Y and Influence radius locate the fine area;
connect Draw Path or any path set to Influence to follow a drawing. An unwired
Input drawing leaves the coarse grid. Max cell determines the base lattice;
Min cell and Refine levels bound the subdivision. Detail controls how readily
cells split. Noise size and Seed shape a repeatable field. Grid outputs each
shared edge only once, avoiding overplotting. Cells outputs individual closed
rectangles for Hatch Fill and other region effects. Both outputs respect Margin
and Pen. Large requests are rejected whole rather than partly plotted. Help:
Focus field and Follow a drawing.

**Pattern Tile** — paint a small square grid motif in the node, with click/drag
drawing, erasing, Clear, Fill, Invert and a 3×3 repeat preview. Grid cells
resamples the painted motif from 3×3 to 16×16. Cell size sets physical pitch in
millimetres. Outline joins adjacent painted cells into contours without internal
grid lines. Line draws a stroke through each painted cell: Line angle turns it
from horizontal (0°) through diagonal (45°) to vertical (90°), and strokes
that meet across painted cells join without pen lifts. Slash and Cross make
fixed marks in each painted cell. Shift X/Y move the periodic motif by whole
cells, Margin clips it to the paper, and
Pen selects the drawing layer. Pattern outputs the full-page vector repeat;
Tile outputs one centred, paper-fitted unit to connect to Seamless Tile or other
modifiers. Both outputs keep the painted grid in the saved patch. Very large
output is rejected whole at 120k points instead of exporting a partial motif.
Help: Painted page repeat, Angled lines and Motif into Seamless Tile.

**Draw Path** — draw one open line or closed region directly in the node.
Points mode adds points on the small paper, drags any point and offers exact X/Y
percent fields; Freehand replaces the stroke with a continuous pointer gesture.
The editor stores up to 128 points with the patch and thins long gestures so
the tail is retained. The editor shows a smooth guide and the control polygon;
the main paper preview shows the plotted result without covering it with raw
control-point guides. Smoothness removes small
wobbles from densely sampled freehand strokes before shaping the curve;
zero keeps the original point-to-point line. At 100 the remaining curve uses
Catmull–Rom interpolation, sampled at about
1.2 mm and bounded to 100k output points. Closed shape requires at least three
distinct points and returns one closed path; open lines require two. Margin
maps the normalized editor drawing into the safe paper rectangle and clips
curve overshoot to that rectangle. Connect Drawing to Barbed Wire, Hatch Fill,
Seamless Tile or any path modifier. There is no seed: the saved drawing is
stable across frames. Help: Open barbed curve, Closed hatch shape and Freehand
smoothing.

**Strand Bundle** — A pen-width-aware dense stem that frays at the end or splits and returns as a ribbon. Fan and Flow preserve ordered non-crossing graphs; Wander drifts and Tangle adds backwards loops and crossings in the loose zone. Straight, Sine or seeded Meander stems are independent of thread style. Pen width and Ink overlap determine the maximum centreline pitch: nib × (1 − overlap/100). Each strand remains one complete open pen path through the release and rejoin. Release/rejoin envelopes have zero displacement and first derivative at their boundaries. Tip variation applies only to Fray end. Split and return clamps Rejoin at to at least ten percentage points after Release at. One to six bundles fit separate row/column cells, shrinking only; a physical nib radius is reserved at the margin. No automatic enlargement increases ink spacing. Above 110k points, lower all curve sampling uniformly, then narrow all cores equally while retaining every strand and bundle. Core pitch mm reports the maximum fitted pitch; Core width mm reports the minimum fitted physical width including the nib. Standard preview/SVG use their display stroke; Pen width plans real plotting density. A dashed Style deliberately breaks the solid core. Numeric inputs are clamped and Seed is deterministic. Help: Neat fan, Wandering ends, Ribbon return and Tangled return. Length now accepts up to 2000 mm before shrink-only paper fitting. Start cut ° and End cut ° independently trim the ends against straight planes in the stem frame (−75…75°). Zero retains the original exact geometry and free tip variation; angled cuts trim to a common plane, discarding disconnected offcuts. Steep angles are reduced when necessary to protect the release/rejoin region. Each retained strand remains one connected path. Help also includes Angled ends · A2. Colour selection can replace the Base pen of selected whole strands with an Accent pen: By number accepts 1-based lists and inclusive ranges, Spaced selects a first strand/count/interval, and Random uses a separate Colour seed with unique nested selections. Numbering follows the original core order before rotation and repeats in each bundle; invalid or out-of-range indices are ignored. Colouring does not alter, duplicate or reorder geometry, and a wired Style retains the selected pen layers. Off preserves monochrome patches. Help: One coloured thread and Several coloured threads. Space 3D adds a genuinely circular core and radial XYZ fibre geometry. Axis rotation rolls the object around its length; View angle/elevation control the orthographic camera, and Angle controls the page. Fan opens radially, Flow twists a cyclic ordered set, and Wander/Tangle deviate in all dimensions. Core pitch is circumferential in 3D; the circular core uses additional fibres under the same uniform point budget. 3D numbering runs around the core. A fixed cylindrical envelope prevents roll-dependent zoom/recentering. Coloured fibres and cut planes rotate with the object. Transparent wire rendering retains all strands. Outputs contain XY only, with tiny end marks for exact end-on collapse. Space 2D preserves the published geometry. Help: 3D radial fan, 3D tangled return and 3D axial rotation (Frame rot degrees → Axis rotation). In 3D, Start turn/lift and End turn/lift bend the two ends independently with rigid section rotations and smooth zero-derivative joins. Start bends up to Release at; the packed end bends after Rejoin at, or the final 30% of each free tail bends in Fray end. Cuts occur before bending. Zero directions preserve the original 3D geometry. Help also includes 3D bent ends. Whole bend (Off / Arc / S-curve) curves the entire 3D object, including its loose middle. Bend angle sets signed curvature; Bend plane rotates its plane around object X. Arc uses a circular centreline and S-curve reverses curvature smoothly at the midpoint; cross-sections rotate rigidly. Independent Start/End turn/lift are applied first, so whole-body and end bending work together. Off or a zero Bend angle preserves all previous geometry exactly. Whole bending precedes Axis rotation and camera projection; roll keeps its fixed framing. Help: 3D whole bend and 3D whole bend + ends.


**Handwriting** — Original single-stroke Cursive and Print handwriting, preserving upper/lowercase, Finnish ä/ö/å, digits and common punctuation. Each occurrence has seeded shape, width, height, slant and baseline variation; a/e/r/s/t in Cursive and a/g/r/t/y in Print also have alternate constructions. Variation zero uses regular masters. Cursive joins merges lowercase bodies within words and defers dots, accents and crossbars until the body finishes; spaces, capitals, punctuation and newlines lift the pen. Print ignores the hidden join control. Lowercase height is requested x-height in mm, not total capital height. Word wrap splits oversized words; Align and Vertical position place the full ink bounds within Margin, shrinking the complete block only when needed. Both | and actual newlines work; explicit blank rows are retained. Up to 1200 normalized characters, with visible question marks for unsupported characters. Oversized messages are rejected whole; curve sampling coarsens uniformly above the 110k-point budget without dropping letters. Style uses the standard stroke processing. All paths are open pen strokes, so 2D to 3D should use Stroked paths. This font is authored in the node, with no font asset or external service. The supplied commercial Einstein TTF is not included. Help: Cursive note and Printed notebook.


**Needle Test** — needle puncture calibration in horizontal rows. Every row
uses one fixed depth and one fixed point spacing, with at least 20 punches.
All combinations of Depth steps and Spacing steps appear on separate rows:
spacing increases first, then the next depth begins. Depth ranges from
Max depth / Depth steps to Max depth, default maximum 0.5 mm, capped at 3 mm
including wired values. One depth step uses Max depth; one spacing step uses
Max spacing. Reversed spacing limits are sorted. Punches per row defaults to
20 and cannot go below 20, including old projects and wired values. Row gap
separates rows vertically. Preview labels show D (depth) and S (spacing) for
each row; labels never export. An undersized canvas gives empty output and a
preview message: enlarge the canvas or reduce settings. Calibration distances
are never scaled. Connect directly to output without Needle Punch or
modifiers. Use the Needle Z profile and G-code to preserve depth; SVG/DXF cannot.
Help includes Needle Test · Depth and spacing.
The existing needle profile needs its explicit 3 mm / 5 mm update before
exporting depths over 2 mm; old profiles retain their previous 2 mm limit.

**SVG Batch Layout** — Place independent SVG documents on paginated sheets, preserving all paths and colour groups within each document. Source colour groups map to successive Muusia pens per file in encounter order; configure your palette accordingly. Load one SVG, a ZIP of SVGs (alphabetical path order), or a JSON array of {name,svg} entries. Imported geometry is frozen in the patch. Columns, Rows, Cell width / height, Gap and Margin define physical sheet slots. Fit cell scales each document uniformly to its slot; Original mm uses SVG width units and clips nothing, reporting overflow when a motif exceeds its slot or page. Labels and cut marks are optional pen strokes. Copies repeats each document before moving to the next. Page selects one sheet; Timeline advances through pages for SVG frame export. Overflow 1 warns of a cell or sheet mismatch. More than 240k points per page including marks and labels blocks export. Reduce copies or slots. No file is silently dropped: intake rejects over 64 documents, 120k points or 12 MB unpacked data. SVG parser supports vector primitives, not embedded raster, CSS layout or text fonts: convert text to paths first. Tutorial: Weave, build and prepare.

**Recursive Structure** — Recursive octant subdivision with seeded occupancy. Junction beams connects each occupied cell centre to its retained child centres with three axis-aligned beams; Nested boxes draws retained cell cages. Depth is bounded to 4 and occupancy to 75% to keep the complete structure affordable; the complete depth is lowered uniformly if the mesh would exceed 110k triangles. Retained children are a deterministic prefix as Depth increases. Drawing and Mesh share the same normalized object and camera; Mesh Render can supply other surface treatments. Beams are overlapping closed boxes, not a boolean-unioned watertight solid. Hidden-line removal is an approximate depth raster. Size fits the complete bounding sphere inside the margin. Tutorial: Weave, build and prepare.

**3D Automata** — A bounded 3D cellular automaton: each generation counts live neighbours in the selected 6-, 18- or 26-cell neighbourhood. Birth and Survival are comma-separated counts or ranges (for example 4-6,9); blank Survival means none. Finite boundaries remain dead; there is no wrap. Single seed or seeded noise initializes the volume. Manual Generation or Timeline reconstructs exactly that generation, not a cumulative union: cells may die. Only exposed voxel faces are emitted. Drawing uses a shared approximate depth raster; thin distant edges can disappear. Mesh is a normalized closed voxel boundary for Mesh Render / Slice / Spikes. Simulation max 22³ cells and 24 generations; mesh max 120k triangles, with volume resolution lowered uniformly when needed. Nothing moves machine Z. Tutorial: Weave, build and prepare.

**Venation** — Grow a branching vein network towards seeded attractor points. Each attractor influences its nearest branch within Influence radius; branches advance by Branch step and consume attractors within Kill distance. Unlike Root Web noise walks or L-System grammar, targets organise the forks. Wire closed Region paths to grow inside a silhouette with even-odd holes; unwired gives an ellipse. Optional Roots uses path centres (up to 16), or a root near the bottom of the region. Growth and Timeline reconstruct a deterministic prefix; keep Seed, Attractors and structural controls fixed. Branches never cross the boundary: a full segment test rejects crossings, including holes. Colours maps branch order or age to 1–4 pens. Attractors output is a diagnostic dot field, not part of Drawing. Work is bounded at 2500 branches / 1800 attractors / 160 cycles; growth can stop when targets cannot be reached. Tutorial: Packing, stitching and growth / Venation.

**Tessellation** — Shared-edge tilings, not overlapping stamps. Rhombus projects the stepped surface of a monotone cube pile; seeded legal cube flips change the lozenge pattern without gaps. Floret uses six pentagons around each flower centre: each pentagon has one 60° and four 120° corners. Cell edge is requested millimetres; the complete Rhombus hexagon shrinks uniformly if needed to fit Margin. Floret fills the page at the requested scale, with a minimum scale for dense jobs. Edges draws each shared edge once; Inset bands draws nested contours inside each tile. Both combines the two. Colours assigns pens by tile orientation. A wired Region clips the linework exactly, preserving even-odd holes; clipped contours can become open paths. No region means the paper margin. Tutorial: Packing, stitching and growth / Tessellation.

**Hitomezashi** — Alternating horizontal and vertical stitches form Hitomezashi patterns. Each row and column has a binary phase: Seeded picks repeatable phases, Alternating makes a regular rhythm, and Binary strings repeats your 0/1 sequences. Pitch sets the physical grid spacing; Angle rotates the grid before exact clipping to Margin and an optional closed Region, including even-odd holes. Colours 1 uses Pen 1; 2 separates horizontal and vertical; 3 or 4 alternates pens along each axis. Stitch ratio below 100 leaves a gap at each stitch end. Large pages and tiny pitches automatically raise the effective grid pitch to keep the whole page within a bounded stitch count. Seed never changes during animation unless you wire it. Tutorial: Packing, stitching and growth / Hitomezashi.

**Cell Strands** — Parallel strands travel through a shared distorted cell network. Hex strands routes edge bundles through convex hexagons; Ribbon cells uses square cells. Every shared edge uses the same stations, so adjacent bundles meet exactly when both routes reach it. Carry adds routes to otherwise unused cell edges; Density leaves some cells empty. Cell edges is an optional separate pen. Displacement is uniformly reduced until all cells remain convex and inside the margin. Phase moves the deformation in a repeatable loop. Hex weave pairs opposite edges into three bundles. Local over/under priorities rotate by cell; exact intersections cut clearance gaps from lower strands. Bundle width controls edge coverage and Bundle pens colours route families; priorities are local, not a global alternating knot. Curve affects bundle bowing. Original strand modes keep their crossing behaviour. Tutorial: Weave, build and prepare.

**Block Field** — A real 3D column terrain or scattered cube field. Heights come from coherent Noise or a loaded Image darkness map. Terraces quantizes heights; zero means smooth heights. Cell gap separates columns. Drawing shows visible faces with outlines or paper-spaced hatching and raster hidden-line removal. Mesh contains complete closed blocks, centred and normalized by the standard mesh contract, for Mesh Render, Mesh Slice and 3D Spikes. View angle/elevation change Drawing only; downstream mesh consumers use their own camera. Phase shifts noise in a deterministic loop. Image requires a loaded file. Preview uses a fixed bounding envelope across noise motion; Mesh normalization can change as actual bounds change. The mesh contains complete outward-wound closed boxes, including touching internal faces; it is not a boolean-unioned terrain. Normalized Mesh dimensions may refit while noise moves; Drawing keeps a phase-independent envelope. Hidden drawing uses a bounded raster depth buffer and can show pixel-scale residuals at edges. Downstream camera/size are independent. Image darkness is sampled at column centres; missing image produces empty outputs. Help: Stepped noise terrain.

**Isometric Blocks** — A page of separate illustrated blocks with exact 30°
isometric top edges. Columns, Rows and Stagger rows lay them out; Density leaves
seeded open cells. Height pattern chooses Terraces, Stairs, Wave or Random,
quantized by Height levels. Max height × width sets the tallest cuboid and
Cell gap × width separates the blocks. The complete composition scales to fit
Margin. Artwork draws each visible edge once; Side hatch adds differently
spaced lines to the left and right faces, while All faces also hatches the top.
Top taper changes each cuboid into a truncated pyramid while keeping its base
fixed; 0 is a full-size top and 1 narrows the top to 20% width. Wire Frame's
wave loop directly to Top taper for a repeating shape morph. Height motion
offers Pulse, Sweep and Ripple; wire Frame t 0→1 to Motion phase 0–1 and set
Motion amount to animate the heights smoothly. The seed and occupied cells stay
fixed, and a shared maximum-height envelope keeps every frame registered.
Edge, Left shade, Right shade and Top shade pens can be assigned separately.
Top faces, Left faces and Right faces are closed region outputs for Hatch Fill
and other effects. Style affects Artwork only. Help: Animated morph, Terraced
city and Rising staircase.

**Reaction Patterns** — Tonal Turing optionally varies local feed and kill rates using a darkness image, fitted across the simulation margin, or a closed even-odd Tone input. Mid-grey is neutral; Tone influence controls modulation. Seeds and Region keep their original roles. This guides the texture rather than tracing or reproducing every image detail. A seeded Gray–Scott reaction–diffusion surface, drawn as vector contours. Coral branches, Maze stripes and Spots emerge from local chemical exchange rather than a growing outline. Wired Seeds starts the reaction inside closed paths (even-odd holes) or along open strokes; unwired Seeds scatters small germs. Optional Region masks the sampled simulation, including holes; contour boundaries have grid-resolution error. Use Container afterwards for exact clipping. Pattern scale changes the solver grid, Detail sets its longest dimension (bounded to 128 / 12k cells), and Steps sets the mature simulation time. Manual Growth or Timeline deterministically reconstructs the same prefix on every frame; keep Seed, Steps and structural settings fixed. Growth 0 shows the initial germs, not an empty drawing. Level selects chemical concentration, Contours draws neighbouring levels, and pens cycle by level. Boundary wrap connects opposite page edges only. No playback cache or outside service is used. Tutorial: Weave, build and prepare.
vector contours: Coral, Maze, Spots or Custom Feed/Kill. Style / Seeds / Region
inputs; closed seed shapes use even-odd holes, open strokes use Seed width,
unwired Seeds creates Fallback germs. Region masks sampled solver cells, with
reflecting edges; contour boundaries have grid-resolution error, so use Container
for exact clipping. Detail / Pattern scale bound the solver to 128 samples on an
axis and 12k cells; Mature steps caps simulation time. Manual Growth % or Timeline
reconstructs the same simulation prefix without mutable state. Growth 0 shows
the initial germs. Contour level, neighbouring Contours and Pens describe chemical
concentration. Boundary wrap connects opposite grid edges. Dense Style output
coarsens uniformly. Help: Living maze.

**Crystal Growth** — Quartz / Needles as actual faceted triangle meshes.
Primary crystals have six-sided shafts and pointed terminations; Branching adds
lateral daughters. Competition limits tips near earlier generated stem envelopes,
allowing shared roots. Seed, Length, Width, Spread and Lean shape the cluster.
Manual Growth / Timeline reconstructs a deterministic prefix. Drawing keeps the
mature framing and shows wire edges on both sides; Mesh is normalized independently
per frame to the established contract, so downstream renderers may refit growth.
Use Drawing for fixed-size growth, or wire downstream Size too. Mesh Render adds
hidden contours, illumination and shadows; Mesh can also feed 3D Spikes.
Help: Quartz cluster and Crystal illustration.

**Moving Lines** — a standalone animated field of open lines, with no eyes,
rings or closed motifs. *Streaks* moves repeated segments along each track;
*Continuous* draws complete tracks. *Wave amplitude mm* 0 makes them straight;
raise it for travelling waves. *Wavelength* and *Row phase* set the wave spacing
and phase difference between tracks. *Angle* turns the whole field, then clips
it to Margin. *Line length* and *Gap* are measured along the curved track.
Seeded *Length variation* and *Stagger* remain fixed throughout playback.
*Direction* Forward, Reverse or Alternating controls travel. *Time source*
Timeline reads ANIMATE directly, with integer *Cycles* per sequence; Manual
ignores the clock and scrubs *Phase °*, which can receive Frame rot °. The
last frame is one step before the first, avoiding a duplicate endpoint.
Continuous straight lines are deliberately static. The node generates its own
streak rhythm and has no Style input. Only relevant controls are shown.
Sampling, wavelength and streak spacing adapt uniformly at extreme density;
the last tracks are not discarded. Preview guides show the clipping margin.
Help includes Passing streaks and Travelling waves; start with 48 frames.

**Mold** — Stagger delays the appearance of later colonies in both modes. Seeded animated growth with two distinct modes. *Mold* expands lobed
colonies, merges their fronts and matures a stippled surface of small spore
loops; optional *Growth rings* preserves fixed age contours behind the front.
*Mycelium* extends branching hyphae into unoccupied space while older strokes
stay fixed. *Branching %*, *Hypha spacing mm* and *Meander* shape the network.
*Motion Timeline* reads ANIMATE directly, from a small germ on the first frame
to mature growth on the last; outside animation it shows the mature drawing.
The animation restarts at the loop boundary. *Manual* exposes *Growth %*;
wire Frame t through Math ×100 for explicit control. Keep Seed, Colonies,
Placement, Spread and structural controls fixed while animating. *Spread mm*
is each colony's maximum radius, capped for the paper; dashed circle guides
show the seeded extents. *Margin* clips without moving or resizing the image
between frames. Mold-only and Mycelium-only controls hide in the other mode.
Both modes output ordinary plotter paths and support per-frame SVG/DXF/G-code
export. Help includes Spreading colonies and Growing mycelium examples.

**3D Spikes** — grow a coat from an actual 3D surface. *Body* Capsule, Sphere,
Torus or Cube works immediately; *Wired mesh* accepts Blob Mesh's orange Mesh
output (port 2), while *Imported STL* loads ASCII/binary STL (max 120k triangles).
*Body size mm* sets the longest source dimension. *Count* samples triangles by
surface area, then interpolates their normals; *Length mm*, *Length variation*
and *Spread °* set growth. *Length modulation* Off preserves the original coat;
Wave, Noise or Pulse varies each spike's length from its object-space root.
*Modulation depth %* blends between the original length and a 0–1 field (100%
allows zero-length troughs). *Modulation size mm* is the spatial period in
Wave/Pulse and feature scale in Noise, along *Modulation axis* X/Y/Z. *Modulation
phase °* moves the pattern; wire Frame's rot ° output here with *Modulation
motion* Manual. Alternatively choose Timeline and press ANIMATE Play;
*Modulation cycles* sets 1–8 whole cycles per loop. *Pulse width %* controls
Pulse's smoothly raised bands. Noise uses the existing seed without consuming
additional placement randomness, and follows a closed phase cycle. Modulation
only shortens the original Length/variation result. Depth 0 equals Off. Keep
body, Seed, Count, length, spread and camera fixed for a stable population:
active modulation fits the full unmodulated coat on every frame, including
currently zero-length spikes, so the host/roots neither translate nor zoom.
Only applicable controls are shown. *Lines* draws centre strokes, *Spikes* six-sided
pointed outlines and *Straws* parallel edges with open end rings. *Diameter mm*
appears only for Spikes/Straws. *Smooth normals* blends welded mesh vertex normals;
*Normal direction* Outward uses signed volume for consistently wound closed
surfaces, As mesh follows triangle winding and Flip reverses it. Open/inconsistently
wound surfaces may need As mesh or Flip. *View angle/elevation* project the scene
orthographically. *Body occlusion* clips strokes against a raster depth buffer
at *Occlusion detail*; it hides only the host surface, so straws do not occlude
one another. *Body drawing* adds a silhouette or a reduced wireframe on *Body pen*.
*Margin mm* fits the whole composition uniformly without enlarging it; requested
millimetres shrink when needed. Output is ordinary 2D pen geometry, without Z
pressure or a decorated solid mesh. Dense output uniformly thins strokes to stay
within 115k points; Style is applied last. Numeric parameters accept animation
wires; fixed Seed/Count preserve the sampled population while the camera rotates.
Four Help examples cover the bristling sculpture, straw torus, wired blob and
Frame-driven travelling lengths; the latter explains Timeline as well.

**Lattice Type** — authored lettering built on an orthogonal lattice, inspired
by transit-like ornamental typography. Capitals A–Z, distinct lowercase a–z,
digits, basic punctuation and Ä/Ö/Å preserve case; unknown characters become
`?`. *Text* is limited to 128 characters; `|` or a newline starts another row.
*Letter height mm* requests a six-cell cap height; *Letter width ×* stretches
the skeleton while dots stay circular. *Round corners* rounds broad bowls;
short staircase diagonals keep grid joints. *Crossbar reach* and *Dot radius*
use grid-cell units. *Dots* None / Outline / Hatched controls decorations;
Hatched is actual closed circles and open chord strokes, with *Dot hatch gap mm*
for pen coverage. *Letter gap* and *Line gap* can deliberately connect rows or
letters. *Align*, *Vertical align* and *Margin mm* place the complete composition;
it shrinks uniformly if needed, keeping dots, projecting bars, accents and
descenders inside margins. *Separate pens* splits Stem / Crossbar / Dot pens.
Style is applied last. Dense fills and exceptionally dense dash styles coarsen
uniformly to retain all characters under the 115k-point budget. Numeric controls
accept animation wires; no automatic motion. Help has a Transit lattice starter.
Shared grid places transverse bars at the same pitch across the entire block. Grid phase moves them one pitch per turn. Check openings marks small estimated gaps between opposing bars in one letter. Write reveals the skeleton first, then bars, dots and their hatching.

**Type Studio** — ten selectable treatments from the typography study, keeping
its original numbers: 01 Contour type, 02 Living strokes, 03 Patterned face,
04 Modular squares, 05 Serpentine type, 07 Modular marks, 08 Hairline lettering,
10 Words inside a word, 11 Falling characters and 12 Text made of text.
*Text* accepts up to 128 characters; `|` starts a new line. *Letter height mm*
sets source size before fitting, *Composition scale %* shrinks the complete
result, and *Align* / *Margin mm* place it on the page. Relevant treatment
controls appear automatically. Existing Text, Lettering, SDF Contours, Mycelium
Fill, Pattern Fill, Image, Zigzag Path, Stitch Type, Ribbon Type, Concrete Poetry,
Gravity and ASCII Art compute the actual geometry. In 07, blue *Motif* repeats a
complete wired drawing in selected stitch cells; choose One pen, Ring pens or
Source pens. In 11, *Stamp uses* Characters repeats individual glyphs in text
order, while Whole text repeats the phrase. Release and Progress use Gravity's
existing fall solver. 08 uses Ribbon Type's lowercase a–z alphabet (capitals
fold to lowercase; digits and punctuation are skipped; at most eight lines).
10 inherits Concrete Poetry's glyph-centre region test; small strokes can cross
the face boundary. Working surfaces above 420 mm on their longest side use a
bounded sampling surface before scaling back, so fine detail is resolution
limited. Output is fitted inside margins and limited to 112k points; optional
Style is applied last. Numeric controls accept animation wires; there is no
automatic motion. Ten Help examples and the live English Typography lesson
provide starting projects.

**Microbes** — individual cells and bacteria: Cell, Coccus, Rod, Spiral, Amoeba
and Ciliate, plus a Mixed field. *Count* 1 centres a single specimen. *Size mm*
is the requested longest body dimension before size variation and fitting;
crowded fields shrink specimens to keep bodies and filaments apart and inside
*Margin* throughout their motion. Scattered uses seeded spaced positions; Grid
makes a specimen collection. *Membrane* Single/Double controls the extra inset
contour; *Interior* adds nuclei or coiled material and small granules. *Filaments*
adds cilia to Ciliate and tails to Rod. These are stylised biological forms.
*Colours* 1–6 assigns pens to whole organisms without changing geometry.
*Motion*: Still, Drift, Breathe or Swimming (drift, turning and waving filaments).
*Time source* Timeline follows ANIMATE directly; 24–48 frames loop with a fixed
Seed and Count. Manual Time 0–1 accepts value wires. Identity, paths and pen
assignment remain stable throughout each loop; there is no simulation history.
The selected margin guide is not plotted. All actual marks are polylines or
closed outlines, with Style applied last. Four Help examples cover a mixed field,
single cell, swimming bacteria and six-specimen collection.
Division produces two smaller copies of each cell on its local axis without reseeding its interior. Inspect membrane estimates clearance using sampled vertices on the innermost membrane and interior strokes.

**Shan Shui Landscape** — mountains, trees, pagodas and fishing boats using
adapted [shan-shui-inf](https://github.com/LingDong-/shan-shui-inf) geometry by
Lingdong Huang (MIT; [source notice](MUUSIA-SHAN-SHUI-NOTICE.md)). *Landscape*:
River valley, Mountain range or Islands. *Mountains* counts near landforms;
*Distant peaks* adds the background range. *Relief %* scales mountain height,
*Trees %* controls vegetation density, *Buildings* adds pagodas, *Boats* adds
fishing boats, *Water %* controls ripples and *Texture %* controls rock strokes.
Overlapping scenery can hide some features. *Lines → Fine lines* follows brush
centrelines; *Brush outlines* draws the original brush boundaries. *Hidden lines*
removes strokes behind foreground silhouettes before export, so SVG and G-code
retain the same occlusion. All output is pen geometry; the original grey washes,
opaque fills and paper texture are omitted. *Colours* 1–6 cycles selected pens
through land, distant peaks, trees, buildings, water and boats, preserving all
geometry. Disabled/hidden features may leave fewer pen groups. *Seed* repeats the
local scene, not the website's exact seed. *Margin mm* clips strokes to the sheet.
Best on landscape paper; extreme page ratios centre a bounded composition rather
than stretching it. Dense scenes simplify and thin whole paths to at most 110k
base points before optional Style. Three A3 Help examples are included.

**Primitive Image** — approximate a photo with geometric shapes, using seeded
random candidates and hill climbing to reduce weighted pixel error. An independent
JavaScript implementation inspired by [fogleman/primitive](https://github.com/fogleman/primitive),
adapted to physical ink on white paper. Choose an image and **Triangles**,
**Rectangles**, **Ellipses**, **Circles** or **Mixed**. *Max shapes* is an upper
limit (1–300 at compute time); fitting can finish early if another shape cannot
improve the image. **Search** Draft / Balanced / Fine trades computation for a
more thorough search, not a guarantee of a better fit on every image. Start with
150 shapes. *Shape scale %* controls the search sizes; *Gamma* shapes darkness,
and *Max ink coverage* caps each shape's contribution. Lower coverage leaves
more room for later refinements; *Seed* gives another repeatable interpretation.
**Tone hatch** draws real parallel strokes; **Cross hatch** divides coverage
between two perpendicular directions. **Outlines** draws the fitted polygons
without tonal filling. *Pen width mm* sets hatch pitch for your physical nib;
the app/SVG preview uses its standard stroke width. *Hatch angle* and
*Angle variation* change strokes without re-running the fit. *Reveal %* shows
an exact prefix of the accepted shapes and can receive a Frame value wire.
**Colours** 1–6 selects actual pens from the palette; the optimiser chooses the
best of those inks for each shape, so it may use fewer colours. Duplicate pen
choices merge. One unique pen fits grayscale; several pens use source RGB when
available. Palette edits change fitting, rather than simply recolouring an old
result. Ink overprinting is modelled as multiplicative darkening, so grouping by
pen does not change the approximation. This is a coverage model, not calibrated
ink mixing: real pens/paper affect the result, and there is no opaque white
paint to erase previous marks. White areas need no strokes. Shapes and hatching
stay in the aspect-fitted image inside *Margin mm*. Very dense hatching widens
spacing uniformly to stay below 100,000 base points before Style; Reveal uses
the full drawing's spacing to keep animation stable. All image processing stays
local. Help includes a geometric portrait template and a six-ink mosaic template;
choose your own photo in either. The existing Image node is unchanged.

**Grid Hairs** — The optional Field input steers each hair across cell boundaries while clipping it inside its original cell. A grid of small pen-stroke groups. *Cell width mm* and
*Cell height mm* independently size the cells; complete cells are centred inside
*Margin mm*. **Tufts** shares a direction within each cell, **Crosshatch** mixes
two perpendicular directions, **Scatter** turns strokes freely, and **Flow**
gives neighbouring cells a shared direction field at *Flow size (cells)*.
*Lines per cell* sets the maximum density; *Density variation* thins selected
cells while retaining at least one stroke. *Length %* is relative to the smaller
cell dimension, with *Length variation* shortening individual hairs. *Angle*,
*Direction scatter* and *Bend* adjust alignment and curvature. Every stroke,
including curved ones, remains inside its own cell; *Cell gap mm* leaves white
space between groups. A gap as large as the smaller cell dimension removes the
hairs. **Draw grid** adds real cell borders with *Grid pen*. The selected node's
dashed guides are preview-only. *Colours* 1–6 assigns selectable pens to whole
cells without changing geometry; duplicate pen choices combine colour groups.
*Seed* reproduces the field. Very fine grids coarsen uniformly to at most 4096
cells (256 per axis); dense output reduces hairs or curve samples uniformly to
stay under 110,000 base points before Style. Help includes A3 **Crosshatch**,
**Tufts**, **Scatter** and six-ink **Flow** examples. The existing free-placed
Hairs node is unchanged.
Seeded scatter moves and rotates whole paths. Pull draws each path towards the nearest Centre, negative values repel it. Wire up to 64 paths as centres (one vertex mean per path) or use X and Y. Radius and Falloff shape the field. Swirl turns the displacement around the centre. Inspect shows movement vectors.

**Colour Scribble** — overlapping bundles of coloured pen strokes, with four
compositions: **Knot** gathers a compact tangle, **Burst** sends curved marks
out from a centre, **River** follows a winding current, and **Islands** spreads
small clusters across the sheet. **Gesture** chooses Hatching, Arcs, Zigzags or
Mixed (hatching and arcs). *Bundles* counts gestures; *Lines per bundle* sets
their density. *Stroke length mm* and *Bundle width mm* set physical mark size.
*Spread* opens the composition, *Size variation* mixes large and small bundles,
*Disorder* loosens alignment, and *Curvature* bends arcs. *Loose threads* adds
longer wandering lines (angular for Islands and Zigzags). *Rotation* turns the
whole composition around *Centre X/Y %*. *Colours* 1–6 and the six independent
pen selectors change colour assignment without moving any points. Repeated
pen choices deliberately merge colour groups. Overlaps are actual strokes,
not fills or simulated transparency. Everything is clipped to *Margin mm*;
clipping splits excursions without drawing artificial lines along the edge.
*Seed* reproduces the work. Dense settings coarsen curve sampling across all
bundles to keep the base drawing below 110,000 points, before wired Style.
The margin rectangle and centre are non-exporting preview guides. Help has
**Colour Scribble · Knot**, **Burst**, **River** and **Islands** on A3 landscape.
Use a fine pen for clear intersections; increasing density also increases plot
time. G-code groups the selected pen indices for changes; SVG keeps separate
pen groups. No image or face analysis is involved.
Gesture order cycles palette slots separately for arcs, hatching and zigzags. Enter whole slot numbers starting at 1. Loose threads follow their bundle. Turn rotates each gesture around its fixed root. Inspect pairs maps crossings between different pens before styling.

**Arc Mounds** — a field of soft overlapping bodies, drawn entirely with curved
pen strokes. *Form* selects the original **Soft bodies** (ellipsoids) or
**Rolls** (elongated cylinders with rounded ends and transverse ribs);
foreground bodies clip away the lines behind them. There are no solid fills.
*Field* fills the sheet; *Single* isolates one body. *Mound width mm* sets its
starting scale, *Fullness* its plumpness, *Overlap* the row spacing, and
*Variation* changes placement, proportions and rib direction. *Size contrast*
mixes tiny and large bodies; zero makes equal widths before the shared warp.
*Body curves* adds soft asymmetric silhouettes and narrower waists. *Curve
scale mm* sets their spatial rhythm; zero Body curves restores smooth ovals
or straight rolls. Rolls uses Fullness for tube thickness and the same width,
layout, overlap and pen controls. Existing patches retain Soft bodies.
This smooth, invertible deformation applies to all visible linework together,
so foreground occlusion remains coherent. *Arc flow °* rotates the ribs around
the surface, while *Tilt °* turns the body on the page (seeded variation in
Field, a fixed angle in Single). *Arc pitch mm* sets spacing across the facing
part of a mound; curves crowd nearer at its ends. *Silhouette* adds visible rims.
*Colours* 1–6 assigns independently chosen pens to whole bodies without changing
geometry. All paths clip to *Margin mm*. Single fits inside the page; field
shapes may continue beyond the clipped edge. Very dense settings uniformly
coarsen pitch and sampling until output fits 110,000 points before Style, rather
than stopping part-way through the page. Extreme fields increase the base size
to bound the number of forms. Actual pen width determines the darkest line
clusters. Help includes **Arc Mounds · Billows**, **Arc Mounds · Soft body** and
**Arc Mounds · Three inks**, plus **Arc Mounds · Rolls**.

**Coral** — seeded, circular coral studies made from closed vector contours.
*Brain coral* grows winding ridges with a Gray–Scott reaction-diffusion model;
*Cells* uses a different growth regime for separated islands. *Radial coral*
uses warped radial waves with a textured centre. These are artistic forms, not
biological simulations. *Density* sets feature count (rounded to an integer),
*Growth* changes pattern development or radial wave distortion, *Ridge width*
chooses a wider/narrower contour level, and *Edge texture* loosens the rim.
*Contour bands* adds 1–4 nested isolines; these are actual pen paths, not a solid
fill or stroke-width setting. *Colours* selects 1–6 independently chosen pens;
*By contour* cycles whole loops through them, while *By radius* uses each loop's
average distance from the centre. Nested bands can use different inks. Colour
changes preserve all geometry; ink colours themselves are edited in Pens.
*Diameter mm*, *Centre X/Y %* and *Rotation °* set physical size and placement.
Fit inside paper respects *Margin mm*; Exact diameter allows oversize work.
An A3 sheet with 10 mm margins fits a 277 mm bounding circle; the textured rim
sits just inside that bound. Simulation runs on a padded field so the square
calculation boundary does not appear in the circular drawing. A bounded memo
reuses that field for pen, width, band, size and placement edits; changing Form,
Seed, Density, Growth or Edge texture recalculates it and can take a few seconds.
Style-compatible, with a 112,000-point limit before Style. Help includes
Coral · Brain study and Coral · Radial colours.

**Reaction Labyrinth** — a circular, seeded reaction-diffusion drawing with two
plotter modes. *Continuous path* uses the simulated field to bend one long
spiral from the rim toward the centre. It is a single open pen path, with no
internal lifts; it is a field-guided composition rather than an exact contour
of the simulation. *Separate contours* traces the closed boundaries of the
Gray–Scott field, making many independent loops with pen lifts between them.
*Pattern scale*, *Evolution* and *Seed* change the shared simulated field.
*Turns* and *Meander* appear for the single line; *Threshold* and *Contour
bands* appear for the independent contours. *Diameter mm*, *Centre X/Y %* and
*Margin mm* fit and place the result on paper. Both modes output ordinary
vector paths and accept Style. Dense contour output is sampled evenly to stay
within the 110,000-point budget. Help includes Reaction Labyrinth · One line
and Reaction Labyrinth · Separate contours. For arbitrary region, seed and image
inputs rather than a circular composition, use Reaction Patterns.

**Iris** — large, seeded eye studies drawn as organic radial fibres. *Eye shape*
chooses Human (round), Cat (vertical almond), Goat (horizontal rounded rectangle)
or Gecko (decorative notched slit); these are animal-inspired designs, not an
anatomical simulation. *Centre rays* removes the pupil and starts every fibre
at the centre. *Pupil size* controls the opening; *Pupil finish* Open leaves it
blank, Hatched adds real horizontal pen strokes at *Hatch gap mm*. *Diameter mm*
is limited by the sheet and *Margin mm* in Fit inside paper mode. Exact diameter
keeps the requested size and can extend off-sheet. A3 at 10 mm margins fits a
277 mm circle; a complete 420 mm iris needs e.g. a 440 × 440 mm canvas/sheet.
*Fibres* changes density; *Flow* curves the strands; *Texture* adds shorter
secondary fibres and broken collarette/rim rings; *Edge fray* roughens the ends.
*Monochrome* uses Main pen only. *Two pens* adds Inner pen around the pupil;
*Three pens* also uses Accent pen for selected outer fibres and rings.
*Four pens* adds Midtone pen through the middle fibres; *Five pens* adds Outer
pen near the rim; *Six pens* threads Highlight pen through selected fibres.
All six pen choices are independent: choose their pen numbers on the node,
then edit the actual ink colours in Muusia's Pens palette. The same pen can
serve multiple roles. Colour changes preserve the geometry and use Muusia's
actual pen layers; existing one-, two- and three-pen patches keep their output.
Help → Iris · Six colours loads a ready-made six-pen A3 study. *Rotation °*
turns the whole design; *Centre X/Y %* positions it, clamped to the margin in
Fit mode. Seeded and Style-compatible. Help includes A3 and 420 mm examples.
Start with a fine pen and a small crop: the default A3 study draws about 98 m
of strokes, and Centre rays deliberately overlaps many strokes at one point.
Implementation is bounded to 112,000 points before an optional Style input.

**Hair Web** — a tangle of thousands of hairline arcs strung between anchor
points: dark star bursts where the strands meet and a grey haze between, after
the pen-plotter network drawings where every connection is one thin curve.
Anchors: *Layout* Grid (*Columns* × *Rows*, *Jitter*), Random (*Count*, kept
apart) or Ring (*Count*), pulled in from the edge by *Anchor inset* so the
outer arcs have room. *Strands* sets how many arcs are drawn. Each strand is a
cubic curve from one anchor to another, bowed sideways by *Bulge* (× distance)
with *Bulge variation*; *S-curves* turns a share into twisted S-shapes,
*Loops* sends a share out of an anchor and back into it as a petal. *Locality*
prefers nearby partners (0 = any anchor, 1 = neighbours only), *Hubs* makes
some anchors far busier than others so a few nodes go black. *Light share*
draws that fraction of strands on the *Light pen* for depth. Every strand
starts and ends exactly on an anchor, consecutive strands run in opposite
directions, and a strand that would leave *Margin* is redrawn with a smaller
bow rather than clipped. Seeded; wire Frame into *Seed* for a boiling
animation. Pen choice matters: 0.1–0.2 mm keeps the haze grey, a broad nib
needs far fewer strands.

**Data Chart** — plottable charts from your own data. Load a CSV, TSV or JSON
file with the file button (first column labels, further columns numeric
series, header row optional; semicolon CSV with decimal commas as Excel writes
it; JSON as an array of objects or arrays — the parsed table travels inside
the patch), or paste rows into *Data* separated by ; with label,value cells
(the default demo table draws with nothing loaded). *Chart* Bars, Stacked
bars, Lollipop, Lines (*Smooth* rounds them), Area (hatched under the curve),
Scatter (the first two numeric columns as x and y, a third scales the marker;
series names become axis titles), Donut or Radar. *Axes*, *Grid* (on *Grid
pen*) and *Ticks* draw the frame with a nice 1-2-5 value scale that always
includes zero; *Labels* writes categories, tick values, legend and *Title* in
the stroke font at *Label size* — long category names run up at 45° and every
label is shifted, never clipped, to stay inside *Margin*. *Fill* hatches bars
and wedges (None / Hatch / Cross at *Fill density*), *Bar width* is the
bar-to-slot ratio, *Markers* dots data points, *Sort* reorders categories by
the first series. Series take one pen each from *Series pen* when *Cycle pens*
is on; the frame draws on *Frame pen*.

**Kaisla** — long reeds (ruoko / kaisla / rushes) for narrow receipt rolls.
*Stalk length %* follows the canvas length; *Length variation* scatters the tips.
*Sway mm* and *Lean mm* bend across the available width without shortening the
stalks at the side edges. *Sway repeat mm*, *Joint spacing mm* and *Leaf spacing
mm* preserve physical detail as the roll gets longer. *Stem width mm*, *Pen pitch
mm* and *Taper* create real parallel strokes thinning toward the tips. *Leaves*
adds pointed outlines, with optional *Leaf veins*. *Seed head* selects None,
Feathery or Cattail; the latter uses parallel pen rails. *Leaf / head pen* changes
only detail colour. *Orientation* rotates the growth horizontally. Every path
stays inside *Margin*. Base geometry stays below 120k points before Style;
extreme settings coarsen sampling and feature spacing evenly, retaining all
stems and their tips. Help: **Kaisla · One metre reeds** (80 × 1000 mm) and
**Kaisla · Three metre cattails** (80 × 3000 mm). The toolbar's **Receipt 80 mm ×
1 m** size preset sets an 80 × 1000 mm canvas.
Wind adds a shared gust, delayed by Height lag in proportion to the length of each reed. Multi-pass joints highlights joints across stalks drawn with several strokes.

**Reeds in Snow** — a charcoal sketch of winter reeds on blank paper. *Stalks*
rise from a shallow ground band (*Ground*, *Ground depth*) to heights
scattered by *Height* / *Height variation*, curving with *Bend*, leaning with
*Lean* ± *Lean variation*, trembling with *Roughness*. Each stalk has its own
weight: *Weight* and *Weight variation* decide how many parallel passes it
gets at 0.18 mm pitch, and *Taper* makes the passes converge so the stalk
thins toward the tip (a 0.3 mm pen fuses them into one dark line, a finer pen
leaves separate strands). *Broken* turns a share into dotted lines, *Fallen*
tips a share over as long crossing diagonals (shortened to fit the sheet,
never clipped). On the *Light pen*: *Wind marks*, faint near-horizontal
strokes across the snow surface; *Tangles*, small scribbled knots at stalk
tips or on the ground; *Wisps*, long faint sweeps. The snow itself stays
empty. Overlay shows the ground band.
Set Snow bend to load the stalks. Hinge measures the bend point from the base. Thaw releases the load at a different time for each stalk.

**Ribbon Type** — brush lettering as parallel hairlines, after the
ribbon-lettering paintings where a wide flat brush is dragged through
geometric letterforms. Every letter is a monoline skeleton of stems, bowls and
arches (lowercase a–z; capitals fold to lowercase, digits and punctuation keep
an advance but draw nothing) swept by a flat brush of *Ribbon width* (×
x-height), drawn as offset curves *Line gap* apart. Straight strokes become
parallel lines, bowls and arches concentric arcs that collapse into a pinhole
at the centre once the ribbon is wider than the curve, corners mitre so
diagonals read as folded tape. *Stretch X* / *Stretch Y* / *Slant* deform the
skeleton while the ribbon keeps its width; *Ascender* and *Descender* (×
x-height) set how far stems run; *Facets per quarter* samples arcs coarsely
for an angular folded alphabet (1 = diamonds, 8 = round). *Asymmetry* Grow /
Shrink / Alternate / Random scales each successive stroke of a letter from its
own baseline anchor by *Asymmetry amount* — the second arch of an m, the top
bowl of an s, the hook of a g, the bowl of a b grow while feet stay on the
baseline and the advance follows (Random uses *Seed*). *Letter spacing* is the
gap between ribbon edges (0 = touching), *Align*, *Baseline* and *Fit* (shrink
only) place the word inside *Margin*; *Pen per letter* cycles the palette.
Wire Frame into Stretch Y or Slant to animate.
Link letters connects facing edges at the x-height with a curved band. Spaces interrupt the links. Link bend raises or lowers the middle of the band. Check folds marks collapsed round offsets and narrow connections. Write builds the letter strokes, then their links.

**Duga Array** — the Chernobyl-2 over-the-horizon radar receiver (Duga-1, the
"Russian Woodpecker", often miscalled Duga-3) as a rotatable 3-D wireframe: a
low-band curtain about 150 m tall and 500 m long and a high-band curtain about
90 × 250 m beside it, each a row of free-standing square lattice masts (*Mast
width*, *Tower detail* Full lattice / Light / Outline) carrying horizontal
trusses, wire-cage dipoles hung in every bay at *Dipole pitch* on stand-off
pipes (*Stand-off*) in front of the masts, ladder-line *Feed lines* up each
bay and a wire reflector *Screen* behind (Vertical / Mesh at *Screen wire
spacing*). *Sections* Both / Low band / High band with their mast counts,
heights, *Mast spacing* and *Section gap* in metres; *Dipole length* (× bay),
*Cage diameter*, *Cage wires*, *Stagger levels*, *Ground line*. *View* Camera
uses *Yaw* / *Pitch* / *Perspective* / *Eye height* (a true camera — far masts
shrink and converge toward the eye's horizon; wire Frame into Yaw to orbit),
*View* Front elevation is the orthographic 2-D drawing. Fits inside *Margin*;
masts on *Mast pen*, cages and feeds on *Dipole pen*, screen and ground on
*Screen pen*.
Isolate one structural plane without changing the camera. Spread moves the front and back planes apart in model space. Remove repeats skips matching two-point lines on the same pen.

**Cage Dipoles** — the broadband wire-cage "fat dipoles" of the UTR-2 radio
telescope at Kharkiv, the same family the Duga radar used: two cage arms on a
common boom, each a cylinder of longitudinal *Wires* closed by a cone to the
feed *Gap* and a cone to the boom end, *Hoops* at the cylinder ends and along
it, four diagonal *Stays*. *Diameter* and *Cylinder* shape the cage (× dipole
length). *Per row* puts dipoles end to end on one boom, *Rows* lines up booms
at *Row gap*, *Poles* carries them on posts of *Pole height* with a cross-arm,
*Ground frame* draws the field outline. Every wire is one 4-point polyline
apex–hoop–hoop–apex and consecutive wires run in opposite directions, so the
pen walks the cage without lifting. Camera: *Yaw* (wire Frame to orbit),
*Pitch*, *Perspective* and *Eye height* — the default is the field
photographed from the ground, near row large, far rows sinking toward the
horizon. Fits inside *Margin*; poles and ground on *Pole pen*. No seed: the
geometry is fully deterministic.
Turn each successive row by an extra angle, including its poles. Check projection highlights matching segments at the selected resolution.

**Fruits** — the Kosmos Botanika fruit bowl, Root Vegetables' companion:
*Kind* Lemon, Apple, Pear, Kiwi, Avocado, Fig, Starfruit, Dragon fruit,
Pomegranate or Mix (every kind before any repeats). *Cut* Whole / Halved / Mix
— a halved kiwi shows its seed ring and pale core, an avocado its pit, a lemon
its segments and peel band, a starfruit its five-point star with seed pockets,
a pomegranate its honeycomb of arils between membranes, a dragon fruit its
speckled flesh and scale tips, apple and pear their core, seeds and stem.
Every specimen is an outline from a kind-specific profile (Catmull-Rom lemon
with collar and nipple, dimpled apple, necked pear, teardrop fig) roughened by
*Irregularity* with a per-kind weight; *Fill* hatches, contours or stipples
the peel at *Fill density* — only the peel band on halved fruit, and never
under the sticker; *Details* adds what belongs to the kind: lemon pores, kiwi
fuzz, avocado bumps, fig meridians, starfruit ridges, dragon-fruit bracts, the
pomegranate crown. *Stems & leaves* on *Leaf pen*; *Sticker* Oval / Round puts
a produce sticker with *Sticker label* (stroke font, kept upright on fruit
lying on its side) on whole fruit, on *Sticker pen*; interior details on
*Detail pen*. *Specimens*, *Size* (body height), *Size variation*, *Placement*
No overlap / Loose, *Rotation* Upright / Tilt / Random (lemons and kiwis lie
on their side), *Margin*.
In Section mode the slider sweeps a cut across each fruit. Seeds carries just the visible pits, pips and arils. Lemon segments contain no separate seeds. Shortest fill reports the shortest visible peel stroke.

**Scaffolding** — tube-and-coupler scaffolding as a 3-D wireframe: standards,
ledgers, transoms, a kick lift at the base, facade and end braces, deck
boards, guardrails, toe boards, base plates and couplers. *Bays* × *Lifts* ×
*Rows* sets the grid, *Lift height* and *Depth* (× bay) its proportions;
*Shape* Full / Ragged / Stairs / Pyramid with *Vary* makes a half-built
skyline, and where a deck sits on a column's top the standard runs on to
guardrail height as a real scaffold does. *Braces* None / Ends / Zigzag /
Lattice / Random on the outer face plus end faces; *Decks* None / Top / Every
lift / Alternate with *Boards per deck* (on *Deck pen*, with *Guardrails + toe
boards*); *Couplers* marks every ledger joint; *Tube* Line keeps a bare
wireframe, Double draws every tube as two lines *Tube width* apart with
open-end caps, ledgers stopping at the standard's surface. *Yaw* (wire Frame
to orbit), *Pitch*, *Perspective*; fits inside *Margin*. Point budget guarded
for the largest grids.
Build the scaffold lift by lift in a fixed frame. Inspect joins highlights segments whose endpoints coincide at the chosen resolution.

**Root Vegetables** — the Kosmos Botanika root cellar, Potato's companion:
*Kind* Carrot, Turnip, Swede, Sugar beet, Onion, Garlic, Leek, Cauliflower,
Cabbage, or Mix (a seeded shuffle that shows every kind before any repeats).
Each specimen is a botanical-plate outline built from a kind-specific
half-width profile along a vertical axis — carrot cone with a rounded
shoulder, flat turnip, necked swede, wedge beet, onion and garlic with a cut
neck, leek shaft, curd dome, leaf ball — roughened by *Irregularity* with
different harmonics on each side. *Texture* adds the lines that belong to the
kind: carrot ring scars, onion skin meridians, garlic clove ridges and papery
cracks, the beet's two grooves and wrinkles, leek shaft lines, cauliflower
curds, cabbage leaf edges and veins, and the purple shoulder of turnip and
swede on *Accent pen*. *Tops* Leaves draws feathery carrot tops, spoon leaves
on stems for turnip / swede / beet, hollow onion tubes, flat garlic and leek
blades, wrapping cauliflower and cabbage leaves (each blade with a midrib),
Cut stubs the trimmed stems; *Top length* scales them (never more than that
above the body). *Roots* hangs fine wandering root hairs from the right
places — an onion / garlic / leek tuft at the base, a carrot taproot tail with
lateral hairs, beet rootlets along the lower body, a turnip taproot — every
hair starting on the outline and never re-entering the body; *Root length*
scales them; cabbage and cauliflower are cut and have none. *Size* is the body
height exactly, *Size variation* scatters it downward; *Rotation* Upright /
Tilt (± *Tilt °*) / Random; *Placement* No overlap keeps whole specimens (tops
and roots included) apart by bounding box — a rejection sampler like Potato's,
so oversized requests fit fewer — Loose lets bodies touch. Pens: body,
*Accent*, *Tops*, *Roots*.
Body growth and Tops growth reserve the full specimen’s space. Min root skips short hairs after scaling. Body texture, leaves and hairs remain separate even with the same pen.

**Typewriter Rain** — typewriter art as rain: the sheet becomes a fixed
character grid (*Size* sets the cap height, *Pitch X* / *Pitch Y* the cell in
cap-height units — a real machine sits near 1.2 × 1.7) and every column
(*Direction* Down) or row (Right) is filled with seeded runs, each run one
glyph from *Glyphs* repeated cell after cell on one pen, separated by at least
*Gap* empty cells. Repeat a character in *Glyphs* to weight it; lowercase is
typed as capitals, unknown characters are dropped, an empty field types M.
*Bars* turns a share of the runs into solid ruled lines through the cell
centres, *Slashes* forces a share into / ladders — the diagonal stairs of the
original. *Density* is the filled share of every lane (0 types nothing),
*Run length* and *Run variation* shape the runs (most short, a few long).
*Grid* Strict keeps every run on the row pitch; Free lets each run slip a
fraction of a cell like a platen that was never quite aligned. *Double strike*
overtypes each glyph with a 0.15 mm shift, once or twice, for the heavy-ribbon
look (the ink box is centred in the cell, so the shifts never leave it). *Pens
used* from *First pen* picks a seeded colour per run. Wire closed shapes into
**Mask** and the rain falls only inside them (bars break at the mask edge).
Cells are typed lane by lane, so a point-budget cut loses the far lanes first.
Loop lanes reads a repeating list of signed integer lap counts from −16 to 16. Zero holds a lane still. The Fall angle wraps at 360°. The mask remains fixed and strokes split at the grid edges. Check seam marks the edges and flags gaps under 0.35 mm between occupied glyph rows in a lane.

**Chronophoto** — Étienne-Jules Marey's chronophotographic motion analysis as
a drawing: an articulated stick figure (head, trunk, both arms and legs with
feet) is drawn at *Frames* successive instants of a motion — Long jump
(approach run, take-off, hang, landing), Walk, Run, High jump, Standing jump or
Somersault — with bone lengths held exactly constant, so the figures overlap
the way superimposed exposures do. The skeleton is 3-D (sagittal joint angles
on keyframe tables with Catmull-Rom interpolation, plus shoulder and hip
widths), so *View* Side is Marey's plate and Front turns the camera round on
the same model. Near limbs are solid and *Far limbs* Dashed as in the
originals (Solid / Hidden); *Frame style* can dash alternate or early
instants; *Head* Circle / Dot / None. *Trajectories* trace chosen joints
(head, hip, hands, feet, or all) as smooth dashed curves sampled from the
motion itself, with a marker at every instant and SFONT *Numbers* 1…N above
them. *Time window* crops the motion to a phase range, *Spacing* scales the
forward displacement (0 stacks every instant on one spot), *Stride* stretches
the travel, *Trunk lean* tilts the figure. The ground is where the lowest foot
stands: walking never leaves it, jumps lift off it, and *Ground line* draws it
with Marey's end dot. The whole sequence is centred and fitted (shrink only)
inside the margin box. Wire a line into **Path** and the pelvis follows it
instead — the motion supplies the poses, the wire supplies the route.
*Animate* turns the plate into an animation: Single instant draws one figure at
*Phase* (wire the Frame clock's t into it), Onion skin adds the previous
*Onion frames* exposures as ghosts (*Onion style* Dashed / Solid), and *Trail*
lets the trajectories write on up to the current instant (so far / full /
none) — the layout, scale and ground come from the whole time window, so the
figure travels across a fixed sheet frame by frame. Pens: Figure, Trajectory,
Labels.

**Pleat** — a ribbon of parallel lines folded like a strip of paper: the band
runs along the sheet (*Orientation* Vertical / Horizontal, *Length %* of the
margin box, *Width*) and kinks at every crease; between creases each of the
*Lines* is straight, so the strip reads as a stack of tilted panels in
perspective. Creases are written as a token script, one token per crease,
characters combining inside a token: `-` straight, `/` `\` tilted by
*Tilt*, `^` `v` chevron (apex toward the start / end of the strip by
*Chevron mm*), `<` `>` shifted sideways by *Shift*, `(` `)` narrow or
wide by *Pinch*, `x` twist (the line order flips from that crease on — an
hourglass; a second `x` flips back), `~` or `=` force a fully
cylindrical or flat line distribution on that crease. *Preset* gives the
classic folds — Zigzag is the drawn-paper look (chevron creases alternating
left and right, wide fans at both ends), Accordion tilted creases, Twisted,
Fan — and Custom reads the *Folds* field (unknown characters are ignored, an
empty script is two straight creases, 60 tokens max). *Shade* pushes lines
toward the panel edges like a rolled cylinder; *Spacing variation* jitters the
crease intervals with the Seed. *Construction lines* extend every crease edge
from the ribbon corner to the margin box on *Guide pen*, the way the pencil
guides survive on the original drawing (corners already on the sheet edge get
none). Each ribbon line is one continuous stroke end to end.

**Gravity** — Mode Falling grid preserves the original effect below.
Rigid bodies treats each Input path as an independent conservative convex envelope,
or repeats the entire input as one motif. Concave envelopes simplify to twelve
support directions; holes are not combined in Input paths, so choose Motif copies
for a whole letter including its inner contour. Contacts simulate translation,
rotation, Bounce and Friction in a walled tray. Thin body width protects degenerate
line envelopes. Unwired input supplies 20 boxes; motif copies shrink to their initial
grid. Time seconds or Timeline / Duration reconstructs a fixed-step prefix from
Seed; the animation restarts at its boundary. Maximum 64 bodies / 118k source points.
Output clips to the tray; extremely overlapping/oversized initial bodies or overfull
trays can remain unresolved. No physical hardware is driven by preview playback.
Help: Falling letters. Original Falling grid: a regular grid of stamps lets go from the bottom up: rows
below the *Release* line detach, fall and pile into a heap on the floor of
the margin box while the top of the grid stays intact — the falling-dots
print. *Stamp* is a Dot, Ring, Square, Diamond or Cross, or the wired
**Stamp** paths normalised to a unit box and repeated in every cell (*Stamp
size* × cell; a Lettering glyph, a leaf, anything). *Release* sets how much of
the sheet has let go, *Softness* blurs the line with a hashed term, *Clumps*
adds a noise2 field that frees clusters higher up. Every released element
gets a hashed fall fraction: *Progress* is the share that has already landed,
the rest hang mid-fall skewed toward "just let go"; along the fall *Drift*
moves them sideways with noise, *Spin* rotates them (hashed direction, shows
on non-round stamps), *Size mod* shrinks or grows them — *Spin / size apply to* makes those two
ramp with the fall (Fallen only) or gives every element, intact ones
included, its own hashed spin and size (All) — and *Grid jitter*
shakes the intact elements near the line. *Pile* Heap drops the landed
elements in seeded order into a 1-D height field that rolls to the lower
neighbour like sand (*Pile spread* pulls landings toward the middle for a
central mound, *Packing* sets the stacking density), Floor lays them on the
floor line, None lets them fall off the sheet. *Palette* 1–4 pens assigned by
Diagonal (the i + j pattern of the classic print), Rows, Columns or Random —
the colour travels with the element into the heap. Release 0 is the exact
grid; the *Seed* moves only the released elements and the jitter. Guides show
the margin box, the grid and the floor line.

**Conformal Grid** — the Smith chart and its relatives: a rectangular R × X grid
pushed through a conformal map, so the grid lines curve into circle and arc
families that stay orthogonal at every crossing. *Map* Smith is the impedance
chart ((w−1)/(w+1), right half-plane onto the unit disc — constant-R circles
tangent at the right rim, constant-X arcs through the same point), Admittance
its mirror image through the centre, Immittance both together with the
admittance grid on *Admittance pen*; Inversion 1/z, Joukowski (w+1/w)/2,
Log-polar exp(w) and Power w^n (*Exponent*) map a symmetric source grid of
*Range* with *Major lines per range*. Subdivision follows the printed chart:
each major interval is split into *Minor per major*, each minor is halved
*Fine depth* times, and a sub-level line is drawn only along the stretch
where the gap to its same-level neighbour is at least *Cell mm* — fine
hatching appears where cells are large and fades where they crowd; majors
are always drawn whole. Every line is a polyline sampled by rendered length
(*Line step mm*), so one code path serves every map. *Clip* Disc keeps the
unit disc (*Radius mm*, shrink-only fit that includes the scale rings), Sheet
lets the map run to the margin box, Wired shape clips to a wired closed path
(Region pin). Smith dressing, all optional: *Axis* (horizontal axis and centre
mark), *Scales* Angle (reflection-coefficient ring, ticks every 2°, numbers
every 10°) and Wavelength (0–0.5 clockwise from the left, ticks every 0.002,
numbers every 0.01), *Labels* (SFONT values on the majors: R vertical along
the axis, X at the rim rotated radially; *Label size*, capped for small
charts). Output is assembled coarse-first under the point budget, so a heavy
chart loses its finest hatching before its skeleton. Pens: Major, Minor,
Fine, Admittance, Scales, Labels. No randomness.

**Kolam** — sikku (kambi) kolam: one or more closed loops winding at 45°
through a grid of dots, built as Gerdes mirror curves. At every midpoint between
two neighbouring dots the line either crosses straight into the next cell or
turns and keeps circling the same dot; on the outer edge of the dot set it
always turns, which gives the teardrop loops around the border dots. Every
ray closes on itself, so the output is a set of closed strands. *Layout*
Interlaced is the classic idukku-pulli chart (*Rows* display rows alternating
*Cols* and Cols−1 dots — 4 × 7 is the 1-3-5-7-5-3-1 diamond), Square is
Cols × Rows, Diamond is |i|+|j| ≤ *Radius*, Wired region puts dots wherever
the wired closed shape covers the lattice at *Pitch* (any silhouette becomes
a kolam); *Rotate 45°* turns the lattice. *Turns %* is the seeded density of
interior turns. *Strands* Free keeps whatever the mirrors give (a plain n × m
grid gives gcd(n, m) loops), Single line merges everything into one unbroken
kolam by toggling turns where two strands meet, Target count aims at N. *Loop
reach* stretches the border loops outward, *Turn size* the interior loops,
*Roundness* rounds the 45° polygon into arcs (0 = angular chart). *Crossings*
Cross draws real X crossings; Under gaps cuts the under strand at every
crossing with a consistent alternating over/under — the knot look — at *Gap
mm*. *Render* Centerline plots the line; Ribbon plots one distance-field
isoline at *Width*/2 around the whole line, so crossings fuse into a single
shape like rice paste on the floor; Contours nests *Contours* isolines
*Contour step* apart; Centerline + ribbon draws both, the ribbon on *Ribbon
pen* (*Field cell* is the SDF resolution). *Dots* draws the dot grid, Row
numbers or Strand numbers write SFONT digits at the dots (*Number size*),
rows counted from the bottom as kolam charts do. *Pen per strand* cycles a
pen per closed loop. Pitch stays exact unless the drawing — loops included —
cannot fit inside *Margin*, when it shrinks. Region input is optional (Wired
region only); Style input is the second pin.

**Stitch Type** — bitmap lettering dressed in layered stitch marks, in the manner
of an 8-bit sampler chart. Text is set in a pixel font (*Font* Bold 5x7,
Sampler 5x7 or Tiny 3x5; A–Z, 0–9, ÄÖÅ, punctuation, | starts a new line) and
every font pixel becomes a *Pixel* × *Pixel* block of stitch cells. Cells are
then classified by distance to the letter boundary, and each class gets its own
mark and pen: **Core** (inside, not touching the outside) carries the fill —
Cross X, Plus +, Diamond, Dots, Hatch / or \, Rings; **Edge** (the letter's own
boundary ring) a lattice of joined plus marks, an Outline, Boxes, Dots or
Diagonals; **Halo** (the ring of cells just outside the letter, 8-connected)
horizontal or vertical stripes at *Halo stripes / cell*, Dashes, Dots or a
Zigzag; **Aura** (the next *Aura rings* out, 0–3) seeded Dashes, Dots, Ticks or
Crosses at *Aura fill* density, thinning ring by ring. **Pins** are long seeded
bars laid along the halo runs beside the stems (Vertical, Horizontal, Both or
None, density *Pin density*), the pink verticals of the reference chart.
*Preset* Sampler is that reference look (X / lattice / stripes / dashes /
vertical pins); Circuit, Knit and Dotted are ready variants; Custom exposes the
five mark selectors. *Cell mm* is the stitch pitch and stays exact unless the
block — rings included — cannot fit inside *Margin*, when it shrinks (never
grows). *Bridge diagonals* fills a 2×2 block where two font pixels touch only
at a corner, so Sampler and Tiny diagonals (Z, N, K, X) stay edge-connected
instead of falling into corner-touching blocks; Bold is already connected and
ignores it. Collinear marks are merged into single strokes — the X fill and
the lattice plot as long diagonals and rules, not thousands of ticks — and the
*Seed* only moves pins and aura in built-in mode, so the letter itself is stable while the
decoration re-rolls. Five pens by default: Purple core, Blue edge, Red halo,
Magenta pins, Orange aura; guides show the margin box, the letter block and
the outer ring box. Blue **Motif** input (port 1) repeats a complete drawing inside
selected cells. *Mark source* Auto uses a non-empty wired drawing, Built-in
ignores it, and Wired motif leaves selected cells empty if no valid motif is
available. *Motif cells* selects Letter (Core + Edge), Core, Edge, Halo, or All
rings; unselected decoration is retained. *Motif size × cell*, *Motif angle*,
*Turn variation*, *Size variation* and *Position variation* keep the complete
motif inside each cell using a rotation-safe fit. Variation is stable per cell
and Seed. *Motif colours* Region pens follows the ring pens, Source pens keeps
the input colours. Style remains port 0 and is applied last. Dense source
geometry is reduced equally per cell to retain the full text within the point
budget; use a small source motif for detail.

**Perspective Hall** — one-point perspective corridor built as a real 3D box:
walls, floor and ceiling (plus optional *Far wall*, stepped *Ledges* and
*Doorways*) are projected through a pinhole at the vanishing point (*VP X/Y %*)
and every plane is filled with hatch at constant 3D spacing, so the lines rush
toward the VP the way a ruled perspective does. *Mode* Grid rules every plane
in both directions — the classic laser-line perspective grid; Hatch lets each
plane choose Across (lines at constant depth: vertical on walls, horizontal on
floor and ceiling), Along (lines converging to the VP), Both or None. *Gap* is
the spacing in mm at the sheet edge; where the projected spacing falls under
*Min gap* lines are dropped — every 2nd, 4th… in ruled work, at random with the
same survival rate in hand-drawn work — so the hatch continues to the vanishing
point without clogging, and the density bands where that happens sit at one
shared depth on all four planes whatever the *Aspect*. *Walls* Aspect is a
symmetric box seen from its axis; Sheet edges moves the eye off the corridor
axis so the four corner lines run exactly into the frame corners and every wall
stays on the sheet however far off-centre the VP is. *Ledges* adds blocks along
both walls at a geometric *Rhythm* (*Ledge height %*, *Ledge depth %*, *Ledge /
bay*, *Stagger sides*), with white *Doorways* of *Door height %* left between
them; occlusion is exact — blocks hide the wall and floor behind them and
nearer blocks hide farther ones, all done as t-interval arithmetic on the
projected segments with 1/Z linear along a line. *Hand* 0 is ruler-straight
2-point segments; raising it adds low-frequency wobble, a slight bow, spacing
drift, ragged over/undershooting ends, broken strokes and the occasional missed
line. *Edges* draws the construction lines (corner lines, block edges, door
frames, far wall) with *Edge pen*. Point budget 112k with early stop.

**Drape** — Surface Flying maps text or any vector drawing on the fourth input,
Cloth artwork, onto a freely floating sheet. Artwork is the default (no grid);
Artwork + grid, Grid and Threads reveal the sheet. Whole source canvas coordinates
map to UV; outside art is clipped, never clamped onto the rim. Source pens stay
with the artwork; Pen controls the optional grid. Word Shape can supply a panel
of repeated words, a calligram, or text inside/outside a wired shape.
Movement selects Flutter (original wind), Roll (the whole sheet winds and unwinds
through up to 540°), Loop (a continuously bent open coil, 306–450°), or Corkscrew
(a full helical turn whose orientation travels). Motion along selects Width or
Length. Motion amount 0% returns the exact original Flutter output; 100% is the
full new profile, with intermediate values blending the geometry. Existing waves,
twist and edge curl add local folds to every profile. Choose Free attachment to
see the complete wrap; anchored parts stay fixed after all deformations. A small
spiral pitch separates rolling layers so the front can hide the back. Loop stays
open because the source is a rectangular sheet, without stitching its edges.
Each profile uses fixed framing over its whole cycle, including a fixed camera
centre; tight coiling naturally makes the sheet occupy less of the page. Help
also includes Flying roll, Flying loop and Flying corkscrew.
Wave height % is relative to sheet width; Wavelength % is a sheet-width distance,
Wave direction turns the wave, Twist rotates across the length, and signed Edge
curl rolls both side edges. Attachment: Free, four Corners, Top edge, Left edge,
or Centre. Attached points remain at rest in every pose. Cloth detail sets the
grid and rendering detail. Yaw, Elevation and Perspective set the camera; Hidden
lines uses both sides of the opaque sheet so foreground folds conceal artwork
behind them. The sheet itself need not be drawn. Occlusion compares exact
perspective-correct triangle depth rather than approximate pixel-centre depth.
Manual Phase chooses a still; Timeline adds frame position with integer Loops
per timeline (0 freezes, 1–8 complete cycles). Endpoints are identical, scrubbing
is independent of playback order, and a conservative envelope fixes framing for
the whole loop. Pause and export the current frame, or use the existing animation
ZIP exports. Flying is an analytic periodic deformation, not cloth collision
physics; surfaces can intersect. The result is ordinary XY pen strokes, not
machine Z. Put pressure/depth modifiers last. Dense requests coarsen sampling
uniformly and are refused whole if the complete result cannot fit 118k points.
Help: Flying typography, Flying drawing, Flying curled edges.

Surface Draped preserves the original solver described below.
Hanging / Flag use a deterministic pinned mass-spring sheet, with Attachment,
Cloth detail, Gravity, Elasticity, Damping, Wind, Phase and an optional Pull point.
Cloth drawing selects Grid, Threads, Artwork or Artwork + grid; Weave crossings
break alternate strand intersections. The fourth input, Cloth artwork, maps source
canvas coordinates onto the sheet. Manual Phase or Timeline reconstructs a periodic
wind pose without playback state. A two-sided depth buffer hides folded surfaces;
framing stays fixed over Phase and output clips to Margin. The new solver does not
collide with Objects/Mesh or solve cloth self-collision. Inactive draped controls
hide. Help: Flag typography. Original Draped mode: a mesh cloth laid over hidden
objects, drawn in 3D with true
hidden-line removal. Seeded spheres, boxes, cones or a mix sit on a table; a
grid sheet is dropped over them and relaxed with *Tension* until it rests on
the tops and sags between them (each pass averages a point with its
neighbours but never lets it sink below an object; a little gravity stops it
floating flat), and *Wrinkles* folds only the raised cloth. Wire your own
objects instead: closed paths on the *Objects* input become flat-topped blocks
with a soft edge, open paths round ridges, and a triangle mesh on the *Mesh*
input (Blob Mesh, or anything Mesh Slice takes) is rasterised from above into
the height field — a wired input replaces the seeded objects. *Yaw*,
*Elevation* (90 = straight down, where the grid is an exact lattice) and
*Perspective* turn the view; a screen-space z-buffer hides the far side of
every bump, and a low view hides more than a high one. *Style*: Wire, Weave
(warp and weft break alternately at every crossing), Contour (height contours
of the draped surface projected in 3D, with the rim and a sparse table grid)
or Hatch (grid lines that survive only away from *Light angle*, plus the
silhouette). *Sheet* Fit is a rectangle in the margins' proportions, Square a
square, Round a disc whose outline does not change with Yaw at all. *Lock
size* scales by the sheet's rotation-invariant bounding circle so turning
never changes the scale; off, the drawing refits the margins at every yaw.

**Chip Die** — a microchip die shot built the way a die is built. A seal ring
and a ring of bond pads (nested squares) frame the edge; inside, the core is
split hierarchically into blocks with routing channels left between them, and
every channel carries a bus of parallel traces whose width shrinks with the
depth of the split. Blocks take a texture from their type — SRAM as
sub-arrays of dense word lines broken by bit-line groups with a decoder strip
between, standard-cell logic as power-rail rows filled with cell edges, metal
stubs and L-shaped routes, analog as interdigitated transistor fingers and a
rectangular spiral inductor, capacitor arrays as a lattice of squares, IO as
nested frames, empty silicon as sparse dummy fill — and *routed* blocks are
the tangle of a 1970s die: thick Manhattan traces walked on a grid so they
never cross, a via square at every end, as centre lines or outlined rods at
*Trace width*. *Style*: Processor repeats one core's floorplan mirrored into
every core slot under a row of L2 arrays and above an IO strip; Memory is
banks of arrays with decoder logic; FPGA a uniform grid of tiles with a
channel on every row and column; Analog a few large mixed-signal blocks (an
inductor is guaranteed); Vintage one routed die with a wide power ring, a few
transistor islands and big pads; Random a seeded floorplan of everything.
*Colour by type* puts each class on its own pen counted up from *Pen* — seal
and pads 0, SRAM +1, logic +2, analog +3, IO +4, buses +5, routing +6, modulo
12 — so a multi-pen plot reads like a false-colour die photograph; *Bond
wires* arc from every pad out past the die edge (the die shrinks to leave them
room). Every segment is axis-aligned. *Die width* and *Aspect* are exact mm,
shrink-only; the *Blocks* output carries the closed block outlines on their
pens for fill nodes.
Zoom into a numbered block on both outputs. Cycle pad pairs in drawing order. Inspect buses flags parallel bus tracks below the specified centre spacing in the magnified drawing.

**Cross Stitch** — lettering for thread on paper. Text is set in a bitmap
sampler font on a stitch grid; every filled cell is one cross stitch, and the
cell's four corners are the holes the needle must pierce. The *Holes* output
carries those holes once each as small circles at *Hole size*, deduplicated
where neighbouring stitches share a corner (five stitches in a row are twelve
holes, not twenty) — chain it into Needle Punch with Punch at: Centers, or
plot the circles and pierce by hand. The *Stitches* output (the second pin,
wire it separately) is the thread guide: an X per cell, a *Half /* or *Half
\* stitch, a *Backstitch* outline round the letters (every cell edge with a
stitch on one side only), or None — the holes never change with it. *Font*
Sampler 5x7 is the classic, Bold 5x7 thickens it by one cell, Tiny 3x5 is for
small work; all carry A–Z, 0–9, ÄÖÅ and punctuation, and <3 is a heart.
*Pitch* is the physical hole spacing and stays exact unless the block cannot
fit, when it shrinks; the hole radius is capped below half the pitch so holes
never merge. *Letter gap* and *Line gap* are whole cells, *Border* adds a
one-stitch frame at *Border gap*, *Mirror* flips the block for punching from
the back, separate pens for holes and guide.

**Lettering** — heavy plotter capitals with a 3D side. *Font* Bold sweeps the
built-in geometric capitals with a round pen, Block with a square pen, Roman
with a broad nib at *Nib angle* so thickness follows stroke direction as in
calligraphy (a vertical stroke at nib 0 is full *Weight*, a horizontal one a
hairline). Every stroke is stamped into a distance field and the union is
traced as one clean outline, so joints never double up; *Fill* shades the
face from the same field as Outline, *Hatch* (angle and spacing) or *Inline*
(concentric outlines stepping inward). *Depth* extrudes the letters toward
*Depth angle* like sign-painter's block letters: the extruded body is the
field's sliding minimum along the depth vector, the back silhouette is drawn
only where it is not the face outline, and the visible sides are the outline
stretches whose outward normal points along the depth. *Side texture* draws
them as Zigzag (a sawtooth stripe at *Side pitch*), Lines (rules from face to
back), Hatch or a plain Outline; the whole block is one field, so rules stop
where they would run into another letter. *Rotate* turns the block, *Slant*
shears it, *Weight* follows the fitted size. Lines with |, *Align*,
*Tracking*, *Line height*, *Y offset*; the block shrinks to the margins on
both axes, stroke overhang included.

**Snowflake** — snow crystals with true six-fold symmetry: one arm is grown
from the seed and copied round the centre, so every flake is perfectly
symmetric while no two flakes in a sheet match. *Style* Dendrite is a main
arm with mirrored side branches at *Branch angle* and sub-branches to
*Depth*, lengths shrinking toward the tip by *Falloff*; Fern multiplies the
branching into feathers; Stellar keeps few branches and caps every tip with a
hexagonal plate over a large sectored core; Plate is a big hexagon with inner
rings, spokes and sector windows, its corners sprouting short dendrites; Paper
is a child's cut-paper flake — one wedge's jagged profile mirrored round into
a closed silhouette, *Holes* cut-outs mirrored with it, *Wobble* shaking the
scissors. *Arms* sets the symmetry (6 is snow; 3, 4, 5, 8 and 12 are for
art), *Tip* caps each arm with a plate, needle, fan or arrow, *Core* sets the
centre plate, *Width* turns centre lines into closed rods tapering to the
tips, *Rime* dots frost along the arms. *Layout* Rows fills a *Count* x *Rows*
grid with *Jitter*; Scatter drops a flurry of different sizes (*Size vary*)
and turns (*Spin vary*). Fit is shrink-only.
Branches grows successive branch generations. Check nib reports the shortest open stroke in millimetres and pen widths. Use a zero branch width to inspect the centre lines.

**Whale** — line-drawn whales in two hands, with an octopus hiding in the
*Species* list. Simple is a child's whale: a fat blob body, heart-shaped
flukes, a fountain *Spout*, one eye, a smile, a belly line and a flipper, every
stroke shaken by *Wobble %*; the Simple octopus is a round head with two eyes,
a smile and 6–8 wiggly arm strokes. Detailed is a naturalist's ink drawing:
a species body profile (Blue, Humpback, Sperm, Orca, Narwhal or Generic) with
the flukes turned to show both lobes — the near one lower and larger, the far
one foreshortened above, a notch between — a species dorsal (tall triangle,
hump, small hook, sperm-whale knuckles, narwhal ridge), a swept flipper
(humpback's a third of the body with a scalloped edge), eye, mouth line (the
sperm whale's runs along the underside of its box head), spout, and *Skin
texture* markings: throat pleats on the baleen whales, humpback tubercles,
sperm-whale wrinkles, blue-whale mottle, orca eye patch, saddle and belly
boundary, the narwhal's tusk with its spiral hatching and back spots. Octopus
swaps the whole plan: a mantle egg and head circle walked as one silhouette,
slit-pupil eyes, a siphon, eight tapered arms fanning from under the head as
closed limbs with suckers along the inner edge, and papillae on the mantle.
Mixed rolls style and species per creature. *Layout*, *Facing*, *Heading*,
*Spine mount*, shrink-only fit and the point-budget order work exactly as in
Fish. *Bodies* carries the closed silhouettes: one per whale, mantle plus each
of the eight arms for an octopus.
Breathing scales the fountain around the blowhole. Check envelope includes the full drawing and marks the waterline. The third port, Surface, clips Lines above the waterline without drawing a closing stroke.

**Fish** — line-drawn fish in two hands. *Style* Simple is a child's fish: a
lens body and a triangle tail as one closed path, one big eye (sometimes in the
wrong place), a smile, an o or a line for the mouth, 0–2 triangle fins, a few
U-shaped scales, stripes and bubbles, every stroke shaken by *Wobble %* so it
reads as crayon rather than geometry. Detailed is a naturalist's ink drawing
built by a skeleton walk: a *Species* body profile (Perch, Pike, Roach, Bream,
Burbot, Trout or Generic — Finnish lake fish) with a snout arc whose bluntness
is species-specific, rayed dorsal, anal, pectoral and pelvic fins (the perch's
front dorsal is spiny and tallest at the head), a forked or rounded caudal fin
with rays, gill cover, lateral line, eye with pupil, mouth (*Mouth* Open drops
the lower jaw from its hinge) and species markings — perch bars, pike spots,
trout dots, burbot mottle — plus crescent *Scales* on a staggered grid whose
density follows *Detail %*. Mixed rolls the style, and Species Mixed the
species, per fish from the seed. *Layout* Rows fills a *Count* x *Rows* grid
loosened by *Jitter %*; School scatters a shoal swimming toward *Heading* with
*Turn jitter*; Spine strings fish along a wired path facing its travel
direction, *Spine mount* either On path or offset Left, Right, Both (alternate)
or Both (random) on the Fur convention; unwired, a horizontal line through the
centre. Fit is shrink-only: every fish is measured after placement and reduced
to its cell or the *Margin*, never enlarged, so *Size* stays a size. The
*Bodies* output carries each fish's closed body-and-tail silhouette, identical
to the one in *Lines*, for fill and hatch nodes. Decoration is emitted last,
so a point-budget cut removes scales before it removes fish.
Swim cycle moves the head and bends the body with a delayed tail beat. Check body boxes highlights possible overlaps using axis-aligned bounds. Verify actual silhouettes in Bodies.

**Hands** — anatomically proportioned arms and hands, each drawn as one
closed silhouette. The construction is a skeleton walk rather than a morph of
stock shapes: a palm with five jointed finger chains on anthropometric phalanx
ratios, knuckles set on an arc, and a forearm about 1.6x the hand length
tapering from elbow to wrist. The outline is traced once around that skeleton —
up the arm edge, around the thumb, finger by finger through the webs, back down
the far edge and across the cut end — so every hand is a single closed path and
routes, hatches and transforms downstream like any other outline. *Pose* picks
the shape: Relaxed, Spread, Point, Pinch, Claw, Wave, Flip the bird, Rock horns,
Half heart, or Mix, which rolls a different pose per hand from the seed; *Pose
jitter*, *Spread*, *Wrist bend* and *Elbow bend* vary it further, and *Which*
mirrors the whole thing between a left and a right hand. *Mutation %* slides
from believable anatomy toward AI-hand chaos — joints past their physiological
limits, knuckles off the arc, and past roughly half way fingers that duplicate,
vanish or cross — while *Detail %* sets outline point density on its own, so
angular low-poly and smooth-but-deformed are independent choices. *Arm length*
(Hand only / Forearm / Full arm), *Arm width*, *Cut end* (Flat or a rounded
Cuff) and *Nails* finish the anatomy, and *Size* scales the whole unit. Layout
Rows lays *Count* x *Rows* hands onto a grid loosened by *Jitter %*; Layout
Spine takes a wired path, where *Spine mount* either runs the arm Along it with
the hand at the far end, or sprouts hands perpendicular at *Spacing mm*
intervals — Left, Right, Both (alternate) or Both (random). Left and Right
follow the path's travel direction, the Fur convention, not the screen: a spine
drawn left to right puts Left above it.
Pose strip cycles through starting poses in Rows. Close curls the four fingers in sequence while the thumb retains its pose. Check fingertips marks close tip centres in the projected skeleton.

**TV Antennas** — the analog-era rooftop antenna forest planted along a wired
*Roofline* path (a Base Y baseline when unwired; the node only ADDS ink, so
Merge the roofline alongside). The mast is the unit: each carries 1..*Heads*
stacked heads and every head rolls its own type, size, boom tilt and element
foreshortening — no two antennas are copies; *Vary* spreads mast heights
0.5–2.2×. Types: Yagi (folded dipole, shrinking directors), forward-swept
Log-periodic, VHF/UHF combo fishbone, mesh Panel with X-brace, radial FM star,
offset satellite Dish with LNB arm — and Mixed turns a share of sites into
parapet-level dish clusters under the masts. Braces lean diagonal struts (or
guy wires), Cables hangs catenaries between level mast tops and drops
feedlines to the roof; Cartoon's *Wonk* bows booms, jitters elements, caps
tips with dots and doubles the masts. Orientation Up keeps masts vertical on
sloped roofs, Aim Same way points the whole neighbourhood at one transmitter.
Oversized masts retry at 0.72× / 0.5× before skipping, keeping edges clean.
Wind rocks every mast about its own roof anchor. Inspect fit marks smaller masts and rejected sites.

**Snarled Line** — a tangle of fishing line: each strand is one continuous
stroke with coil memory — curvature relaxes toward the spool loop (*Coil mm*,
*Memory* sets how firmly), a phase machine alternates loop clusters with long
lazy runs, *Mess* shakes headings and flips handedness into figure-eights, and
*Loop vary* rolls every coiling phase its own loop size from a log-spread so
no two loops need match. *Clumping* pulls strands into attractor centers
(seeded *Clumps*, or wire a path into *Clump at* to place them — the overlay
shows the circles), *Clump size* sets the dense zone, *Tighten* shrinks loops
inside it and *Clump pen* splits in-zone segments onto their own pen — the
dense-core-in-a-halo look. Strands start from the Edges, the Clumps or
Random; soft walls keep the tangle on the sheet.
Cinch pulls each strand towards nearby clumps from the selected end. The opposite end stays anchored. Inspect buildup marks dense 5 mm squares before styling.

**Galaxy** — a spiral galaxy as a rotatable 3D point cloud, deterministic from
Seed. *Stars* sets the dot count, *Arms* and *Twist* wind logarithmic spiral
arms with *Arm spread* scatter, *Bulge %* / *Bulge size* fill the core with a
3D gaussian ball, *Thickness* sets the disc depth and *Halo %* sprinkles a
sparse spherical halo. Three pens make it multicoloured: Core pen (bulge +
halo), Arm pen (disc), and *Sparkle %* of arm stars on Sparkle pen slightly
enlarged — young clusters along the arms; *Core glow* enlarges dots toward the
centre. *Colors* Extended adds three more pens — Halo pen separates the halo from
the bulge, *Inner disc %* + Inner disc pen split the disc across a dithered
blend zone, and *HII regions %* re-tags arm stars as star-forming knots on
HII pen drawn 1.5× — six pens in one galaxy, while Classic (3 pens) keeps
the original output byte-identical. Yaw / Pitch rotate in 3D (pitch 90 face-on, 0 edge-on), Perspective
foreshortens, and scaling is rotation-invariant, so wiring the animation Frame
into Yaw orbits the galaxy without size jumps. *Dot shape*: Circle (small
ring), Dash (a stroke streaking along the galactic rotation — star-trail
look) or Point (0.1 mm pen poke).
Wind individual arms by signed turns. Core clearance suppresses overlapping marks in the projected nucleus. Inspect core reports path starts per square centimetre.

**Engrave Image** — turns a local PNG/JPG into four plotter-ready layers on
one sheet. Flow bends long hatching strokes through the image tones;
Straight keeps parallel diagonal lines; Facets makes short strokes whose
direction follows local tone boundaries. Line spacing mm, Base angle,
Contrast and White cutoff set the main marks. Darker areas gain a second
hatch pass; Crosshatch shadows adds a separately penned pass above Shadow
threshold. Contour outlines traces one image tone boundary, and Light dots
can mark midtones. Outline, Hatch, Shadow and Dot pens are independent. The
Artwork output combines all four; the remaining outputs let each be wired
separately. Hand wobble and Seed are deterministic. The image fits inside
Margin without cropping; very dense settings coarsen uniformly. Processing
stays local. Help: Engrave Image · Flow study, Straight hatch and Facets.

**Image Compare** — loads two local images independently and lays out two or
four plotter studies on one sheet. Image A fills the left column and Image B
the right; if only one image is loaded, it fills both columns. A–D each choose Flow (curved tone hatch), Straight
(diagonal hatch), Facets (short gradient-aligned strokes) or Spiral (one
continuous tonal route inside its panel). All panels share Line spacing,
Contrast and White cutoff, so style differences are easy to judge. Panel gap,
Margin and optional frames set the layout; each panel has a separate Pen and
output, in addition to the complete Sheet output. The panel letters are plotted
as strokes. Both images remain on the device. In the default four-panel
arrangement the top row uses Flow for A/B and the bottom row uses Spiral for
A/B. Help: Two images, two styles.

**Spiral Image** — turns a local PNG/JPG into exactly one continuous open
spirographic line, from centre to rim or the reverse. Ellipse fills more of a
wide/tall source; Circle gives a round engraving. Turn spacing mm sets the
spiral density. Darker pixels make the single path oscillate radially; Tone
wiggle mm, Wiggle wavelength mm, Contrast and White cutoff shape the ink
texture. The base spiral still travels through white areas, so this is a
one-pen route rather than a background removal tool. Strong wiggle can cross
neighbouring turns. Center X/Y %, Start angle and Direction position the
route. The whole line stays within the image's fitted margin and within the
paper; overly dense settings enlarge the effective turn spacing uniformly.
There is no Style input, because dashes would break the one-line guarantee.
No seed is needed and processing stays local. Help: One continuous line.

**Photo Trace** — recovers a real object's outline at true physical size and
position from a photo. Print `public/markers/muusia-markers-a4.png` (or `-a3`)
at 100% scale — the bar on the sheet must measure exactly 100.0 mm — lay the
object on the sheet, photograph it from as overhead as possible and load the
photo. The four 15 mm corner markers (the hollow one is the orientation anchor,
so any camera rotation works) fix a pixel→millimetre perspective homography; the
largest dark shape inside them is contour-traced into one closed path.
*Threshold* and *Invert* set the dark cutoff, *Simplify* (RDP) and *Smooth*
(Chaikin) clean the contour, *Grow* offsets it outward in mm for glue clearance
(negative shrinks), *Rotate* matches how the printed sheet lies on the plotter
bed, and *As photographed* keeps the outline exactly where the object lay — plot
around the blank spot, then glue the object back in. Chain into Wind Tunnel's
Obstacle or Container. The sheet plane is perspective-corrected but object
height adds a small safe-side parallax, so tall objects trace slightly large.

**Image** — *Vector dither* adds Bayer 4×4/8×8, a seeded dispersed 16×16 screen and Floyd–Steinberg error diffusion. Tone controls occupancy of fixed-size circles, short lines or outlined cells. Cell / spacing and Mark size are in paper millimetres. Dither threshold biases density; Gamma, Strength and White cutoff tune source tones. Ordered/dispersed patterns remain fixed when sources animate, while error diffusion can move marks between neighbours. Dense requests enlarge spacing across the complete image. Select the existing file or blue Drawing source. The original render modes are unchanged.

Turn a local PNG/JPG or any wired path drawing into vector pen
marks. Connect a blue output to *Drawing*. *Source* Auto prioritises a connected
drawing and otherwise uses the file; Image (file) and Drawing (wired) force the
source. An empty connected drawing stays empty. *Drawing stroke mm* controls
the source interpretation width, not the output pen width. *Fill closed shapes*
uses even-odd interiors per source pen, retaining nested holes; open paths remain
strokes. Source colours samples the incoming Pens colours. Drawings keep their
canvas position, clipped to Margin; no automatic bounding-box enlargement. Very
dense drawings use a coarser intermediate raster across the whole canvas. The
purple Style input still styles the output and old Style wires remain valid.

*Rams contour* makes long parallel lines that bend and gather around tonal
features, like a line relief. *Cell / spacing mm* sets the base pitch; *Contour
depth mm* sets the relief distance and *Strength* scales it. *Contour angle*
rotates the stroke direction. *Contour smoothing mm* softens fine detail before
line shaping; *Gamma* changes the tonal response. Neighbouring lines remain
ordered even across steep transitions. This is a sculptural interpretation,
not calibrated grayscale reproduction. *White cutoff* splits strokes around
light areas; *Keep white background* retains the full line field instead.
*Min stroke mm* removes tiny fragments. Use a well-lit portrait against a plain
light background: there is no face recognition or automatic background removal.
This mode also accepts the blue Drawing input, uses one selected *Pen*, and
ignores Seed. Dense settings coarsen sampling across the full image to stay
below 104,000 points before Style. Very fine spacing may merge physically with
a thick pen. Help includes Image · Rams contour (choose a photo) and
Image · Drawing contours (a ready wired Lissajous example).

New imports retain grayscale and RGB at up to 640 px on the long side;
reload an older stored photo to gain detail. *Organic dots* makes varied circles
on softly jittered rows, with non-overlapping neighbours. *Dot fill* chooses
Outline, a continuous Spiral fill, or Concentric rings. Darker tones make larger
circles. *Short strokes* draws short straight marks with direction from Image
contours (a local image-gradient field), Flow field or Fixed angle. *Base angle*
sets the fallback direction; *Follow / flow* controls its variation. *Shadow
passes* adds parallel strokes in dark regions. *Cross stitches* adds a second,
perpendicular stroke family. *Square weave* makes tonal squares: their area
follows darkness. *Square layout* offers Staggered or Grid; set Jitter to 0 for
regular rows. *Square fill* offers Outline, a continuous Hatch fill, or Woven
fill with alternating horizontal/vertical hatching. Neighbouring squares stay
separate, including with jitter. These four new modes support *Colours* 1–6 with
independently selected pens. *Source colours* chooses the closest colour from
those actual inks in Pens; some chosen pens may be unused if the source has no
matching colours. *Tone bands* maps light-to-dark tone ranges from the main Pen
through Pen 6; grayscale-only old image data uses this fallback. Changing colour
assignments leaves geometry unchanged. *Cell / spacing mm*, Strength, Gamma,
White cutoff and Invert control tone and detail. *Jitter* loosens the rows.
*Fill / pen pitch mm* sets spiral/ring, square-hatch or parallel-stroke spacing; match
it to the physical pen when seeking a filled appearance. Dense settings cap
candidate work and thin whole marks across the image to stay below 112,000
points before Style, so increase spacing if the result becomes too sparse.
The image fits the margin box with its aspect ratio intact; the selected node
shows that fitted region. Help includes Image · Organic dots, Image · Short
strokes and Image · Square weave (choose a photo after loading a template).
Image · Drawing to blocks demonstrates a live Lissajous → Image wire, without
an image file. The five earlier modes
retain their original geometry and single-pen behavior: *Scanline wave*,
*Halftone dots*, *Hatch levels*, *Flow shade* and *Contours (trace)*. Contours
uses 1–6 tonal thresholds and a minimum-contour speck filter; gamma, strength,
cutoff and seed have no effect there. Image Rasterise remains the separate CMYK
workflow; Stipple remains the adaptive packed-dot alternative.

**Image Underlay** — shows an image behind the preview without ever plotting it —
a tracing reference for drawing over a physical print. Without calibration the
image fits the margin box; with *Calibrate* on, jog the machine so the laser dot
hits 2-4 corners of the physical print, type each DRO X/Y reading into its
anchor, and a least-squares similarity fit (position + rotation + uniform scale)
lands the on-screen image exactly where the print lies on the bed (laser offset
and canvas origin from the machine profile). Per-anchor residuals draw as red
arrows — a long arrow means that reading is off. The *Frame* output is the image
outline as a closed path for region/containment masking. Uses the 2.51 bgImage
engine seam; the photo travels inside the patch.

**Image Rasterise** — true CMYK halftone separation of a loaded photo: each
plate plots with its own pen at its own screen angle (the *Angles* select's
Standard 15/75/0/45 is a one-click reset; Custom frees the four sliders). Dot
styles: *Dots* (circles sized by density), *Rings*, *Spiral* (ink-coverage
spirals) and *Dashes* (a cheap line screen for large sheets). Press-defect
controls — *Misregistration* (seeded per-plate shift), *Plate skew*, *Dot gain*,
*Doubling* (slur ghosts) and *Ink noise* — turn calibration into art. *Black
(GCR)* sets how much gray moves to the K plate; *Cell* is the raster pitch
(raise it if the point budget truncates — plates draw K first so a truncation
eats yellow). Requires the 2.61 rgb image intake; photos loaded by older
builds fall back to a grayscale K-only separation until re-loaded.

**Growth** — differential growth: a loop that grows (random edge splits + long-edge
splits) while short-range repulsion keeps it self-avoiding and cohesion keeps it
smooth — the organic meander classic. Circle or canvas bounds (guide overlay),
optional history rings every N iterations for the nested look. Point-capped.

**Test Card** — calibration sheets: line weight sweep, converging line spacing, hatch density, arcs & tight circles, pen-lift dot grid, fill swatches, registration marks, speed-ramp zigzag, and a *Pen palette* drawing one labelled swatch per pen (all 12). The three pen tests also come as *(thick)* variants with series chosen for 2 mm+ nibs — gaps 8→2 mm, hatch 8→2.5 mm, wider pass offsets and 4 mm numerals (they shrink with the cell). *Label size mm* scales every numeral and the cell titles — a 2.3 mm marker wants ~10 mm to stay legible; the header band grows with it and long titles wrap onto two lines. Or set *Pen* to the thick pen and keep *Label pen* fine. Line-spacing groups each stay in their own lane with labels on two alternating rows, hatch labels sit below their squares. The grid auto-shrinks its cells to fit the current canvas. Set **Card → Thermal receipt** for a 72 × 100 mm Epson TM-T88V print-quality card: 1–4-dot vertical and cross grids, concentric circles and tight arcs, diagonal lines, five ordered-halftone swatches from white to black, small type and dots, and alternating thermal-load bars. The grayscale swatches are deterministic black/white dot patterns, since Muusia's receipt output is one bit per pixel; this tests the full Muusia-to-printer path rather than printer-native grayscale.

**CMYK Registration** — prepress furniture as art: thirteen authentic
registration and control marks (crosshair target, letterpress bullseye,
GATF-style star target, Japanese tombo center/corner, Western crop marks, a
CMYK color bar at real screen angles, slur ladder gauge, flexo eye-mark stack,
quartered survey target, micro cross, bookbinding collation steps, graduated
scale cross). Registration-color marks plot once per plate with seeded
*Misregistration* (+ per-mark *Wobble*) for classic out-of-register ghosting;
single-channel patches stay on their own plate. Mark checkboxes choose the
population for the *Grid/Ring/Border/Scatter* layouts and filter the full
*Press sheet* imposition arrangement; *Single* draws one mark at the canvas
center chosen by the *Single mark* dropdown (Tombo corner and Crop marks place
four oriented corner marks instead).

**Clouds** — old-etching cumulus: each cloud is a row of overlapping lobe circles plus a few stacked on top, drawn as scalloped visible arcs. *Inner creases* lets each arc continue a little way behind its neighbour, like an engraver's line; *Hatch shading* adds horizontal rows that thin upward plus a dashed drop shadow under the flat base.
Drift moves clouds with a depth-dependent phase. Light controls the direction opposite the shadow offset. Check crossings marks intersections of each cloud’s horizontal shading with its own outline.

**Stone** — faceted rocks/boulders: irregular polygon outline with interior facet
lines from a highlight point (3-D chunk look) and optional hatch shadow (own pen).
Layouts: Scatter, Pile (gravity-stacked), Wall (grid — dry-stone look). Angularity
from smooth pebble to sharp shard.
Merge below removes shallow turns from the outline before the internal spokes are attached. Inspect hatching lists lengths in clockwise order, grouped by the sectors between spokes.

**Asteroids** — vector-game asteroids: irregular polygons with in/out spikes (the
classic silhouette), plus an optional player ship (triangle) and stray bullets.
Jaggedness and vertex count shape the rocks.
Spin each rock by a signed number of turns. Drift carries the field across the sheet and splits each crossing outline at the margins.

**Seismic** — seismograph / EEG channel rows: a calm baseline per channel with 1–3 seeded burst events per row. Detail sets the channel count; annotations (ticks) go on their own pen.
Sweep through synthetic traces or pasted numeric samples. A connected Series path supplies samples from its Y coordinates in drawing order. The scale stays fixed while the traces grow. Inspect clipping shows saturated samples.

**Concrete Poetry** — text as image, using the built-in single-stroke font.
Layouts: *Fill region* (repeating text rows clipped glyph-by-glyph to any closed
shape wired into the Region input — a poem in the shape of anything), *Spiral*
(text winds inward along an Archimedean spiral, letters rotated to the tangent),
*Wave* (undulating baselines, letters lean with the slope), *Scatter words* (seeded
dada scatter with size/rotation variation).

*Columns* repeats a phrase in 1–4 columns; `|` separates alternating row phrases.
Long phrases compress horizontally to fit their column. *Outer edges* anchors
alternating columns left/right; *Left* and *Centre* are also available.
*Motion* adds fourteen treatments: **Zoom, Shift, Row squeeze, Word collapse,
Wave, Breathing, Accordion, Row slide, Ripple, Orbit, Vortex, Swarm, Letter flip,
Typewriter**. These change actual stroke geometry, including exported frames.
*Zoom* builds a growing letter from fixed-size copies of itself: N becomes a big
N made of small Ns, and each letter in a word uses its own character. *Size mm*
stays constant throughout the animation. *Max rows* sets the height of the largest
letter grid; *Cell spacing ×* controls the gap between its small letters. Growth
happens in whole-cell steps. Zoom uses a single centred text block instead of
Layout; spaces separate words and `|` starts another centred line. *In & out*
grows and returns to one copy per character (Phase 0 → 0.5 → 1); *Zoom in* and
*Zoom out* go one way and restart at the cycle boundary. Timeline, Cycles and
Phase work as in the other motions. Amount, lags and Layout controls do not
apply. The Region input centres the block in its bounds and admits only stamp
centres inside the region; Clip to page clips strokes at the page margins.
Large text can leave the page; lower Max rows to keep a whole phrase visible.
Zoom never increases the small font size to reduce load: very large jobs stop
at the 112,000-point / bounded-work limit. Unsupported characters leave spaces.
Help examples: **Poetry · Zoom letter** and **Poetry · Zoom word**.
*Shift* keeps a filled set of fixed letter cells while their order changes in
whole-letter steps. *Rows* wraps each row cyclically (with Row lag), *Columns*
cycles vertically, and *Shuffle* follows a Seed-controlled permutation. Each
occupied cell receives exactly one letter; letters are neither faded out nor
duplicated. Use *Fill region* for a full text field. Spaces, `|` and unsupported
characters are omitted in Shift, and cells have uniform advances even for narrow
letters. Cycles sets the number of complete permutations per loop; Phase selects
the current order. Amount does not apply to Shift. The normal point budget still
applies to extremely dense fields. Help example: **Poetry · Shift field**.
*Timeline* follows ANIMATE / Play directly (no Frame node required); choose
24–36 frames for a smoother loop. *Phase input* uses only the Phase 0–1 slider or
its green numeric input. In Timeline mode Phase offsets the loop; integer
*Cycles* repeats it within the frame set. Phase 0 and 1 are the same moment.
*Amount* controls strength, *Travel mm* controls displacement where relevant,
and *Row lag* / *Letter lag* stagger the motion through the text. *Word collapse*
shrinks and removes letters toward *Short text* when that text is an ordered
subsequence of the phrase (e.g. `THURSDAY 1 OCTOBER 2026` → `THU 1 OCT 26`);
otherwise it condenses the whole phrase. *Swarm* disperses/reassembles letters
with repeatable Seed. *Clip to page* splits moving strokes at the margin box;
except in Zoom, the Region input determines initial placement, not an animated
clipping mask.
Dense active compositions other than Zoom adapt their effective font size and retain a stable
selection of complete glyphs within 112,000 points before Style. *Motion Off*
preserves the four original layouts byte-for-byte, including existing patches.
Help examples: **Poetry · Living columns** and **Poetry · Living waves**. Pause
to export one drawing, or use SVG/G-code × frames for one file per frame.

**Point Cloud** — 3D point clouds projected to the sheet. Source: a file
(.xyz/.csv/.txt with x y z per line, or ascii PLY) or a built-in parametric
cloud (Torus, Sphere, Cube, Octahedron, Pyramid, Spring, Mobius, Trefoil,
Klein bottle, Roman surface, Helicoid, Wave sheet, Galaxy). *Keep size* scales
by the rotation-invariant 3D bounding sphere so the object stays the same size
while Yaw/Pitch turn; off = always fit to sheet. Bitcrush: *Crush %* randomly
drops points (seeded), *Quantize %* snaps to a 3D grid — both act before
meshing. Output: dots, wire (3D k-nearest mesh) or both; *Max edge %* trims
long jumps, *Depth pens* splits near-to-far across pens.

**ASCII Art** — renders line work or an image as plottable ASCII characters in
the single-stroke font. *Source Lines* rasterizes the wired paths into a density
grid — the more line length in a cell, the darker its character; *Source Image*
samples a loaded picture's darkness. *Ramp* orders characters light-to-dark
(Custom takes your own string); characters missing from the stroke font fall
back to uppercase or are skipped. Gamma bends the mapping, Invert flips it,
Threshold leaves the lightest cells empty. Columns sets resolution; characters
are real pen strokes, so the result plots like any other geometry — and loop
letters (O 0 D Q 8 Ö, dots) come out as real closed shapes, so Pattern Fill,
Container and the other region nodes see them.

**Receipt ASCII** — Merge overlays multiple outputs at their original positions, preserving different fonts and sizes. Native printing uses one stable area per bounded Page mode page, with explicit horizontal positions and font-scaled baselines (TM-T88V A:21/B:16 dots), rather than concatenating strips; up to 32 flattened layers. Requires Print asciiOverlayVersion 2 to avoid the clipped native overlay in 2.193. A long composition must have a shared glyph-free row boundary within 1024 dots, otherwise native export asks for a larger Row gap or shorter canvas before any print is queued.  native ESC/POS character art for 80 mm receipt paper,
inspired by an accidental error print. Error weave makes small drifting groups
and diagonal waves; Waves, Stream and Noise offer alternate rhythms. Characters
accepts printable ASCII (spaces remain gaps); control codes and non-ASCII are
removed. Density, Repeat columns, Drift per row, Wave, Wave rows and Corruption
control the composition. Seed repeats it exactly. Character size × enlarges width and height together from 1× to 8× using native
GS ! scaling. Columns automatically fit the enlarged glyphs; row count follows
the enlarged line height plus Row gap. At 1×, Font B supports up to 56
columns and Font A up to 42; the block is centred in the 512-dot print area.
Canvas aspect sets the roll length, bounded to 353,357 dots; Row gap dots adds
space above the font's minimum line height. All rows remain in long rolls.
Select this node and use PRINT ASCII RECEIPT (updated print server required),
or DOWNLOAD ESCPOS for a native command file. Preview uses a substitute
monospace font with the same characters and layout; the device uses Epson's
built-in glyphs. Use **Rows %** to reveal the design. Native output can feed
Merge. Enable **Convert text to pen paths** for path modifiers, plotter output
or animation frame export. LATU currently reads
image receipts only. Help: Receipt ASCII · Beautiful error and Dense stream.

**Braille** — Grade 1 braille as a grid of dot circles at standard geometry
(2.5 mm dot pitch, 6 mm cell, 10 mm line at Scale 1). Letters a–z plus Nordic
å/ä/ö; digits get the number sign, capitals the capital sign, punctuation
follows the Finnish table; | starts a new line. *Mirror* flips the whole block
like a stamp (cells reverse AND dot columns swap) for punching from the front
and reading the embossed bumps from the back — chain into Needle Punch with
*Punch at: Centers* to pierce every dot, or plot the circles directly with a
pen. When the node is selected, an overlay shows each cell's letter above it,
unmirrored and readable; unknown characters are skipped.

**Numerals** — numbers in sixteen numeral systems from around the world as
plottable strokes. Digit scripts (Western, Eastern Arabic, Persian, Devanagari,
Mongolian, Chinese) render digit by digit; value systems convert the whole
number: Roman (subtractive, N for zero), Maya (base-20 dot-and-bar stacks,
shell zero), Cistercian (one monk-glyph per number 0–9999), Babylonian
(base-60 cuneiform wedges), Counting rods (alternating orientation per place),
Kaktovik (Iñupiaq base-20 connected strokes), plus Braille, Dot matrix 5×7,
7-segment and 14-segment displays. *Value* takes several numbers separated by
spaces and *Tokens per line* wraps them into a table — run a counting table
per system, or stack the same number in every system down the sheet.

**Slide Rule** — slide rule scales with the real mathematics: C/D (log), A/B
(two decades), K (cubes), CI (inverted C on its own pen — the classic red),
L (linear mantissa), S (sines at 1+log10 sin) and T (tangents), each a
checkbox. Tick subdivision adapts so gaps never drop below *Min tick gap*;
three graded tick heights, stroke-font numerals and scale letters. *Straight*
stacks a Mannheim rule with body frame and slide separators around B/CI/C;
*Circular* wraps every decade around a full 360° ring — multiplication is
angle addition, like a real circular rule. The *Cursor position* hairline is
value-drivable: wire Frame into it and the cursor sweeps the scales.

**Nanotubes** — 3D carbon wireframes: Fullerene C60 (exact truncated-
icosahedron coordinates — 60 atoms, 90 bonds, 3-regular), armchair (n,n) and
zigzag (n,0) nanotubes built by rolling a real honeycomb lattice into a
cylinder (n sets the diameter), Graphene sheet, Nanotorus (the lattice closed
seamlessly in both directions) and Onion (nested C60 shells). Yaw / Pitch /
Perspective are value-drivable — wire Frame into Yaw for a spinning molecule;
*Front half* culls bonds facing away by surface normal for a solid look;
*Atom dots* marks the carbons.
Trace lattice bonds across the roll seam. Separate concentric shells by pen and rotate each by an extra angle. Inspect atoms measures the closest projected pair.

**Plaid Grids 3D** — overlapping hand-drawn grids as planes in a fully
rotatable 3D world. Each grid gets a seeded character: cell size, band
structure (every line is a bundle of 1..*Bands* parallel strokes, the tartan
look), extent, wobble and dropout. *Arrangement* Stack floats parallel panes
in depth like sheets of glass so orbiting slides them past each other in
parallax, Box aligns planes to the three axis orientations, Random tumbles
them freely; *Depth spread* scatters the panes. *Yaw* and *Pitch* orbit the
camera by hand and *Perspective* bends the view from flat orthographic to a
deep pinhole lens (a true perspective — straight lines stay straight).
*Phase* adds a full 360-degree orbit turn from 0 to 1: wire ANIMATE Steps
into it and the loop closes byte-perfectly, with *Bob* adding a pitch sway
that also loops. Dropout and wobble are hashed per line, never from phase, so
frames never flicker, and the scale is measured over the whole orbit so no
frame ever leaves the sheet. *Pen per grid* cycles pens by plane.
Weave alternates which band passes below at intersections on the same plane. Warp and weft gaps use paper millimetres after projection. Check density locates the smallest spacing between consecutive underpasses on each plane.

**Broken Grid** — a grid falling apart by regions, in the early-computer-art
tradition. Every cell edge is its own seeded decision driven by two noise
fields: *Zones* sets the size of the territories, *Contrast* sharpens them
into hard either-or regions, *Density* scales everything and *Mix* couples
the fields — at 0 vertical and horizontal zones live separate lives (columns
of dashes here, rows there), at 1 they agree and the drawing becomes solid
boxes against empty voids. Every drawn edge is a dash: *Gap* shortens it with
per-edge jitter, *Shift* knocks it off the lattice, *Doubles* gives a share a
second parallel stroke and *Wobble* bends them. A built-in guard scans the
lattice for isolated swastika-reading motifs (both chiralities, arm lengths
1–2) and deterministically removes one bend edge from any it finds — motifs
buried inside dense regions do not read and are left alone; the guard is
always on by design.
Fracture advances through seeded zones. Intact cells reserves a share of the cells with all four edges. Check cells counts complete cells. Double spacing gives the offset of the parallel strokes.

**Grid** — vertical/horizontal line grid. The plain sheet of paper of generative art;
feed it to Warp, Stretch or Lens to bend space itself.

**Tracks** — concentric rings (athletics-track offsets) around a centre. Ring count,
spacing, start radius.

**Flow Field** — Trace a noise field, or choose Vortex, Sinks or Mixed poles. Even spacing grows lines forwards and backwards, stopping them near existing traces. Separation mm controls density; Steps and Trails remain upper limits. Wire closed marker centres or open path starts to Poles; otherwise a ring supplies them. Poles phase turns the fallback ring. Dots marks each trace with real tiny circles. Seed and phase are repeatable; wire Frame rot degrees to Poles phase for motion. Even spacing traces both directions; the separation is a stopping-distance floor rather than an exact equal gap. Poles takes at most 24 marker paths. Curve endpoints stop near older traces; very short proposals are rejected. Even placement and Dots uniformly bound trace work. Original Noise / Random starts / Lines output is unchanged. Help: Even pole streams.

**Truchet** — Tiled quarter-circle patterns. Pattern mask (Tiles mode) changes tile orientation inside closed Mask paths, including holes, or a loaded darkness image fitted across the whole canvas. Inside orientation % blends random orientation with the mask; it does not clip tiles. Closed text outlines work, open centreline text does not define an interior. Custom tile adds a draggable corner gesture with fixed quarter-edge anchors: edit points in the corner diagram or with X/Y numbers, add/remove points and toggle Square corner. Linked mirrors one gesture across four corners, Alternate swaps axes on alternate corners, Paired shares opposite corners, Independent edits each separately. Rotations preserve the matching edge anchors. Inset copies shrink inside each tile and deliberately do not join across edges. Colours cycles corners/copies through up to four pens. Dense custom grids enlarge the effective tile size uniformly. The editor diagram is the control polygon; the paper preview is the smooth result.  Tiles mode draws arc or diagonal tiles; Tile fill leaves a seeded share of tiles empty; Separate clamps arc radii and forces an edge gap so strands never meet or cross. Concentric bands and Butterfly add outlined or arc-hatched bands; Band width controls the dark-to-gap ratio and Row offset sets Butterfly orientation rhythm. Loop mode grows a spanning tree and emits one single closed line that fills the canvas - a maze you can plot without lifting the pen. Tutorial: Weave, build and prepare.


**Truchet Multiscale** — the Carlson-style multiscale sibling of Truchet:
strands cross cell edges at fixed stations, and the node **chains** them tile
to tile, so the labyrinth comes out as closed loops and border-to-border
strokes instead of thousands of tiny arcs. *Strands* 1–4 parallel lines,
*Tiles* Arcs / Lines (45° chamfers) / Mixed, *Subdivide* + *Sub levels* split
seeded cells into quarter-size tiles (strands break at scale seams — that is
the style), *Pens by depth* inks each scale level separately.

**Zigzag** — rows of zigzag, sine or square waves. *Skew* tilts the zigzag toward a sawtooth; *Envelope* modulates amplitude with a seeded noise envelope (bursts and quiet passages); *Row phase* offsets rows for interference. Wire any path into **Spine** and the waves follow it as parallel offset rows.

**Star Chart** — a coordinate chart drowning in observations, after Roland
Kayn's Galaxis. *System* Polar draws concentric ring bundles (every ring is
1..*Band* close-set lines with seeded spacing jitter), radial spokes, rim
ticks and tangential degree labels, with a clean center *Hole* for a title;
Cartesian rules a banded graph grid with axis numbers instead. *Wear* breaks
the graticule into worn seeded fragments and *Wobble* gives it a drafting
hand. *Hits* scatters up to thousands of dots through a density field:
*Patchiness* clumps them into drifts and voids, *Falloff* pulls them outward
or toward the center, and every dot is a tiny filled polygon between *Dot
min* and *Dot max* (small ones common, big ones rare). *Grid pen* and *Hit
pen* split the layers — graticule in one colour, observations in another.
Accumulate observations on a stationary grid. Grid hits measures which observation discs touch the surviving grid lines, excluding labels.

**Lissajous** — x/y sinusoids with frequency ratio and phase; the *damping* parameter
turns it into a harmonograph decay spiral.

**Phyllotaxis** — sunflower-seed spiral (golden angle); dot size can grow with index.

**L-System** — turtle rewriting: Koch, Dragon, Plant, Sierpinski, Hilbert,
Lightning, Sparse tree, Bush, Fern and Custom. **Generation per frame** cycles from the axiom to the selected iteration count. Original presets keep their exact
output when the new controls are neutral. For plants, **Stochastic rules** selects
Continue / Branch / End productions using repeatable Seed and relative weights
(no required total; all zero ends tips). **Branch scale %** shortens nested branches
and restores the parent length on return. **Branch angle**, **Angle variation %**
and **Length variation %** separate structure from the original Jitter. Custom
accepts weighted alternatives such as `X=50:FX|35:F[+X][-X]|15:F;F=FF`; enable
Stochastic rules to choose by weight, or disable it to use the first alternative.
**Composition Forest** fits one independently seeded plant per cell: Plants,
Columns, Spacing and Height variation control layout, with roots aligned to each
row's baseline. If margins/gaps leave no drawing area, output is empty. **Growth %**
reveals the complete final drawing in turtle order with fixed framing; Forest
reveals each plant simultaneously. Wire **Frame t → Math ×100 → Growth %** for
animation; keep Seed and structural settings fixed. This is a drawing reveal.
Enhanced systems cap whole rewrite iterations per plant so later trees survive;
very dense Style patterns coarsen uniformly within the output budget. Lightning
retains its original generator and gains Growth. Margin/cell guides are not plotted.
Help examples: Seeded forest and Growing fern.

**Spirograph** — hypo/epitrochoid gear curves: ring/wheel teeth ratio and pen offset.

**Pendulum** — chained damped oscillator arms (1–3). Each arm's pivot rides the
previous tip; *Coupling* modulates an arm's frequency by the previous arm's angle
(real interaction: 0 = pure epicycles, high = chaos); rotating table; exponential
damping. One continuous stroke.

**Belt Drive** — a tape threading between pulley circles like film through
rollers, built from exact directed-circle tangents: *Weave* Alternate crosses
the belt between pulleys (the serpentine look), Same side hugs them all one
way, Random mixes per pulley. Pulleys are generated inside the *Margin* or
wired in — every closed path becomes a pulley (centroid + mean radius; Polka
Dots and Circle Pack work directly) — and *Loose pulleys* scatters extras the
belt ignores. *Order* picks the visiting sequence, *Loop* closes the circuit,
an open belt curls *End wrap* degrees around its end pulleys. The tape never
cuts through a pulley: a straight run that would hit one deflects around it
like tape pressing on a roller, and where a wide belt would pinch through
itself at a tight wrap, *Auto idlers* inserts a small guide roller — every
candidate fix is measured and reverted unless it genuinely helps. *Belt
width* 0 is a single line; wider belts render as Edges or Ribbon (outline
plus rail lines at *Fill pitch*, a closed capsule on an open belt). *Gap*
lifts the belt off the pulley edge and a wide belt rides half its width
further out so the inner edge clears by exactly Gap. *Pulley draw* adds
outlines plus Rings or Spiral fills on a seeded *Filled %*. The **Empty**
output carries every unfilled pulley circle as clean closed regions for a
fill node, untouched by Style; Show tape / Show pulleys plot each part alone.

**Cycloid Machine** — simulation of the classic wooden drawing machine: two cranks,
two linkage rods, the pen at the rods' circle-intersection, paper on a slowly
rotating table. Continuity-safe branch selection; auto-fits to canvas.

**Contours** — marching-squares contour lines over fBm terrain or wave interference;
segments are chained into long polylines.

**Circle Packing** — Pack non-overlapping circles, optionally inside a wired closed Region with even-odd holes. Fill chooses original Outline, one open Spiral per circle, or nested Rings. Pitch is the radial spacing in millimetres and stays the same in small and large circles. Clearance separates neighbouring circles and keeps them off the region boundary. Colour by Size puts small-to-large circles on the selected pens; Sequence cycles the circles. Dense fills reduce curve sampling detail uniformly while preserving physical pitch. If the minimum ring samples still exceed the budget, fewer seeded packing attempts are used across the whole page. Outline with no region and zero clearance preserves the original drawing. Very detailed regions above 4000 points are rejected; simplify them first. Tutorial: Packing, stitching and growth / Spiral Packing.


**Barcode** — vertical bars of varying width filled with boustrophedon strokes;
a stark rhythm generator (feed it to Stretch).
Decorative stripes only. Repeat widths in relative units and set the unit in millimetres. Check gaps estimates clear paper between filled bars after subtracting the nib width.

**Solids** — wireframe 3-D: Sphere (lat/lon rings; *Solid* hides the back
hemisphere, *Transparent* shows all), Cube, Tetra/Octa/Icosa/Dodecahedron (edges
derived from geometry). *Fit canvas* keeps an existing sphere on a receipt even
when its stored X/Y point to a larger sheet; on A2 it centers and enlarges a
small default. Turn Fit canvas off to use exact Center X/Y millimetres.
Rotate X/Y/Z and perspective remain value-drivable. Visible sphere arcs remain
continuous across each ring's sampling seam and are clipped at the back-visibility
boundary.

**Mountains** — fBm heightfield rendered as ridge lines with true hidden-line removal
(screen-space horizon buffer). Perspective (rows converge and compress with depth),
oblique skew, island edge-fade, optional cross-line mesh.

**Random Lines** — Molnár-style random segments: free endpoints or fixed length with
angle constraints (any / H+V / diagonals / 45° quantized).
Choose Weighted to pair angles and relative weights in order. Fix starts grows each stroke from its original point. Check directions plots a rose of sampled directions.

**Starfield** — stars (uniform or noise-clustered, size variation) plus connection
modes: none, all pairs within a distance, k-nearest, or *Constellations* (chained
3–9-star figures). Separate star and line pens.

**Ruler** — tick scales with a minor/medium/major hierarchy. Linear or logarithmic
(slide-rule) spacing; numbers (built-in single-stroke font) or cycling symbols at
majors; ticks up/down/both. Optional **Spine input**: the ruler follows any path —
feed a Ribbon or Tracks ring to get curved measuring tape.

**Cables** — tangled wires: inertia-driven noise walks with soft edge steering.
*Edges* layout (cables enter and leave) or *Pile*; optional pen per cable.
Draw free coils or pair ports on opposite edges. Paired edges keeps both ends fixed while Phase moves the waves. Choose parallel, reversed or shuffled partners and advance the destination by Shift slots. Inspect maps crossings between cables before styling.

**Lathe** — revolved profile rendered as stacked ellipses ("Rings"), a mirrored
silhouette ("Profile"), or both. Shed shapes: *Skirt* (the ceramic high-voltage
insulator default), round wave, sharp zigzag; view tilt; ends taper automatically.

**Blob Mesh** — a procedural 3D blob built to be sliced, wired straight into
Mesh Slice with no STL round-trip. The body is 1-5 metaballs fused by a
smooth-min union and solved as a star-shaped radius per direction, so
overlapping balls melt into one swollen mass instead of reading as separate
spheres; *Blend* sets how far they melt (0 leaves a hard crease). Placement is
*Seeded* (Spread, Size variation, shuffled by the seed) or *Manual*, which
exposes X/Y/Z and size per ball — drag a ball outwards and the surface stretches
into a lobe behind it, the direct way to sculpt something asymmetric. *Radius
X/Y/Z* squashes round to oval. *Profile* reshapes further: presets (Egg, Pear,
Hourglass, Barrel, Teardrop) or any paths wired into the **Profile** input, read
either as a *Cross-section* (the outline becomes the horizontal shape — wire a
Superformula star and the blob goes star-shaped in plan) or as a *Vertical
profile* (half-width as radius per height, the Sweep 3D convention); *Profile
amount* blends it in, and at 0 the profile does nothing at all. Surface
distortion is three seeded layers: fBm noise along the normal, angular *Lobes*
and *Vertical waves*, finished with *Twist* and *Taper*. Outputs **Wireframe**
(ring/meridian cage at View angle/elevation, no hidden-line removal, every Nth
line), **Silhouette** (the true outline — edges where a front face meets a back
face, chained, so interior folds appear too) and **Mesh** for Mesh Slice. The
mesh is centred and normalised exactly like an imported STL, so both sources
slice identically. Keep Rings x Segments low while sculpting and raise it before
slicing.

**Topology** — six distinct 3D surfaces and links with a plotted grid, a
separate **Boundary** path output and a normalized triangle **Mesh** output.
Möbius strip is one-sided with one continuous boundary; 1, 3 or 5 Half twists
keep that property, and Twist direction reverses it. Cylinder band has two
boundaries. Torus and Trefoil tube are closed single-component surfaces, while
Hopf link contains two interlocked closed tori. Klein bottle is a closed
one-sided immersion that necessarily crosses itself in 3D. Band width and Tube
radius shape the relevant forms; Around/Across segments set mesh resolution,
and Draw every Nth line simplifies the plotting preview without changing the
mesh. Size, centre, margin and view angles affect Drawing only. Boundary pen
highlights the open sheet edges within Drawing and on the separate output.
Wire Mesh to Mesh Render for hidden-line or shaded views. Möbius and Cylinder
are open sheets, and Klein self-intersects: use those for imaging, not solid
slicing. Torus, Trefoil and Hopf have closed triangle surfaces. Help: Möbius
one edge, Möbius mesh render and Linked torus loops.

**Mesh Slice** — imports an STL and cuts it into flat sheet contours for
building a layered object (lamp, sculpture) out of cardboard or plexi. Takes geometry from either
source: a mesh wired into the **Mesh** input (Blob Mesh, or any future mesh
generator) wins, and unplugging it falls back to the loaded file. Binary
and ASCII STL, up to 120k triangles (decimate larger meshes first); the model
is centred, scaled so its longest dimension is *Size*, rotated by *Rot X/Y/Z*,
then sliced by horizontal planes at each sheet's mid-height — *Slice by* Count
or by real *Sheet thickness*. Up to three negative primitives (Sphere, Cube,
Dodecahedron; position and size in % of Size) carve the interior: the holes are
cut per-plane in 2D rather than by 3D CSG, so the outer contour is clipped
outside them and the hole contours are clipped inside the slice, and where a
primitive breaks the surface the shell opens into a window. *Rod holes* adds
1-4 threaded-rod clearance holes (ISO medium fit M3-M10, or Custom) on every
sheet, evenly spaced on a ring or placed by hand — a hole disappears on sheets
with no material under it. The workflow runs preview first, cut second. CUT
outputs are always true scale and never fitted to the canvas: *Single slice*,
*Frames (ANIMATE)* (one slice per frame), *Grid layout* (the run tiled from the
bed corner, columns fitted between the *Bed margins*, overflowing downwards
when it is long) and *Grid pages (ANIMATE)* (the same tiling split into
canvas-sized pages, one page per frame, each labelled P n/total — set the frame
count to the page count and export SVG xN / DXF xN for the whole job as one
zip). PREVIEW outputs are scaled to fit and stamped PREVIEW NOT TO SCALE:
*Contact sheet* shows every sheet shrunk onto one canvas, which is how the
negative primitives get placed without touching Size, and *Isometric stack*
projects the real sliced geometry as a 3D stack (*View angle*, *View
elevation*, *Layer spacing x* for an exploded view). *Preview every Nth sheet*
thins dense runs, and preview sampling coarsens automatically so no sheet is
ever dropped from the overview. *All contours* overlays every contour in place,
a topographic drawing — and the honest way to find the core where every sheet
has material before choosing a rod ring radius. The mesh travels inside the
patch, so decimate before loading.

**Sweep 3D** — a profile repeated along a 3D path and projected flat: the
transparent-wireframe sweep where the overlapping outlines build a moiré body
(no hidden-line removal, on purpose). Profiles: Circle, Rectangle, Polygon,
Star, Line — or wire any paths into the Profile input (fitted to the
Width/Height box). Paths: Helix, Cone spiral, Flat spiral, Circle, Figure 8,
Line, with elliptical Path width/depth, Rise, Turns, Phase and *Path end %* for
the shrinking spirals. Along the way the profile can taper (*End scale %*),
breathe (*Mod amount/cycles*, a deterministic sine) and *Twist*; orthographic
*Tilt/Yaw* view. Fully deterministic — no seed; a point budget coarsens the
profile before Instances × resolution explodes.

**Fabric** — warp and weft lines deformed by one shared displacement field (so the
weave stays coherent): *Curtain* folds deepening downward with sag, *Flag* traveling
wave, *Silk* pure noise flow; plus fine rumple.

**Vector Field** — draw directed strokes as wind, a vortex, radial rays, waves
or seeded noise. Connect Vectors to Field on Fur, Hairs, Grid Hairs, Root Web,
Mycelium Fill or Smoke. Animate Phase through one turn. Field influence mixes guide direction
with the local stroke. A drawing can also supply guides by stroke direction.

**Hairs** — Field samples a Vector Field or drawn guide. Check tips marks clustered ends without plotting the guides. Area fill of short curved hairs. Direction: noise flow / fixed angle /
radial; curl with random handedness; gravity droop. Optional **Region input**: wire
closed shapes (Text outlines, silhouettes) and hairs grow only inside (even-odd).

**Potato** — asymmetric blobs (low-frequency harmonics + random squash) with optional "eyes" texture as dots or curved arcs. Placement: *No overlap* keeps every potato fully separated using its true extent (fewer may fit on a tight sheet); *Loose* allows touching and light overlap.
Choose Dots or Arcs to enable Sprouts. Size delay gives larger potatoes a head start. Check eyes flags eye strokes that cross the skin.

**Trunks** — birch trunks only, no branches: two wandering edge lines per trunk.
Smoothness (edge waver), lean, upward taper, and *Artifacts*: horizontal bark
dashes (some doubled), on their own pen if desired.
Season strength changes the length and sag of bark marks across one year. Check crown highlights nearby strokes with overlapping horizontal spans near the top.

**Water** — lake/sea surface: ripple rows compressed toward a horizon
(perspective), wave + slower swell + noise, and *Choppiness* that breaks lines into
glinting dashes via a noise gate.

**Skyline** — horizon silhouettes in 1–4 receding layers. *Forest*: fBm hills with
conifer-spike tops and optional trunk texture; *City*: stepped building skyline with
height distribution, antennas and window dashes (some dark). Shares its Horizon Y
convention with Water.
City and Texture enable the Window cycle. Night animates a wave of lit windows. Roofs sends just the horizontal roof segments to another node and is empty in Forest mode.

**Tiles** — Disarray envelope modulates Field variation from Start to End across Vertical, Horizontal, Radial or a closed even-odd Mask. Off preserves the original field. The mask only affects cell centres; use Clip to own cell to keep motifs within the page. Grid of tiles, each a separate closed path: parametric Superellipse, Circle, Triangle, Hexagon, Star, Reuleaux or Cross, with per-tile rotation and jitter. Layout: Grid, Brick (odd rows offset half a cell) or Hex pack (offset rows at 0.866 pitch - circles and hexagons at Size 100 touch their neighbours). Alternate flip rotates every other tile 180 degrees so triangles tessellate. Field variation shares a coherent noise field across tiles, driving scale, angle and shift; Phase loops the field. Clip to own cell keeps the transformed motif inside its original cell. Arc is an open circular sweep. The natural Explosion input. Tutorial: Weave, build and prepare.
Enable Paint cells and drag in Shape map to substitute the Painted shape in individual cells. The map repeats. Shift it in whole columns. Show overhangs marks a tip outside each affected cell before Clip to own cell is applied.

**Reg Marks** — registration marks in selectable corners (+ optional centre):
cross, printer's circle-and-cross, or inward corner-L; adjustable insets. For
multi-pen registration and scan alignment.

**Single Marker** — one movable marker at an exact X/Y mm position — at its
simplest a solid ink dot (a single spiral stroke). Styles: Dot, Circle,
Cross +, Cross ×, Circle + cross (registration style), Circle + dot; a dashed
guide shows the spot while the node is selected, and X/Y are value ports so
the marker can be animated. Made for marking points: drop several, Merge, then
Bridges (*Path centers* + *Source order*) joins them in the exact order they
are wired into Merge. Every style collapses to exactly one Bridges point at
the marker's center. *Coordinates: DRO (laser)* (2.51) reads X/Y as DRO
values — jog the laser dot onto the target, type the reading in, and the marker
lands at that exact bed position (laser offset and origin from the machine
profile, same convention as Image Underlay anchors).

**Clock Face** — a clock dial without hands or numerals: hour batons around a
circle (count is a parameter — 12 is a clock, 24 a day dial), minute marks
between them (*None / Dots / Lines*, on their own pen), an optional spiral-dot
center and a rim circle at an adjustable percentage of the radius. Each baton is
a closed quad: *Keystone* tapers it (positive = wider at the rim, ±1 collapses
to a triangle, like a classic radial baton) and *Quarter scale* enlarges the
markers sitting on exact quarter fractions of the circle (12/3/6/9 on a
twelve-hour dial). Outlines only — hatch downstream for solid batons. Diameter
and center are value ports, so the dial can be driven.
Highlight interval moves the hour baton and its following minute ticks onto the Highlight pen. Animate Highlight over 360° for one circuit. Check minutes shows the actual fitted tick length or dot diameter.

**Noise** — animated analog-TV snow made from square/circle pixels or horizontal
*scanline dashes*, with size/position jitter and rolling *interference bands*.
*Mode: Full sheet* keeps the original open field. *Patent TV* draws a plotter-ready
line illustration of an antenna-free vintage CRT set, with recessed screen, knobs,
vents, numbered leader lines and FIG. 1 caption. Wire any path node to the blue
*Program* input: its canvas is scaled into the screen and clipped to the rounded
glass, with its pen colours retained in normal mode. *Screen signal: Auto* shows the wired
program, or snow when nothing is wired; *Snow*, *Program* and *Program + snow*
select the other combinations. *Black frame chance %* inserts seeded blackout
frames into either signal, drawn as dense real pen strokes inside the screen.
*Invert screen* reverses the screen's black and white by plotting dense monochrome
scanlines around the original strokes, which become white gaps. This also makes
a black interruption an empty white screen. The TV cabinet is unaffected.
The first Timeline frame stays visible unless the chance is 100%. *Motion:
Timeline* follows ANIMATE without wiring; *Manual* selects a frame number, and
*Still* holds the seed. Scrubbing and export are repeatable. The cabinet stays
fixed. Dense blackout frames take longer to plot. Help: Noise · Patent TV and
Noise · Program signal and Noise · Inverted broadcast.
Persistence slows cell refresh with staggered updates. Stuck cells keep fixed positions on a separate pen in the snow layer. Inspect changes compares snow occupancy with the previous frame.

**Net** — netting with selectable mesh: Diamond (fishing net), Square, Triangle,
Hexagon (chicken wire, drawn without doubled edges). Whole net sags like it hangs;
irregularity jitters the knots; strands are subdivided so they bend smoothly.
Suspend a net between specified percentages of the top edge, or take support positions from the first point of each incoming path. Check mesh flags local reversals of the displacement field.

**Follow Lines** — the "follow the previous stroke" marker technique: iterative
offsets whose distance varies along the length (*Drift*), so bundles pinch into
dense ridges and fan into light sheets; *Relax* straightens successive lines.
One-sided or both; multiple generated wave bands, or wire any curve as the Spine.

**Wood Rings** — tree cross-section: growth rings with year-width variation grouped
by slow noise, shared angular wobble (rings never cross), eccentric reaction-wood
stretch, radial drying cracks, rough bark, pith. *Grain* mode instead renders the
split-face cathedral flame arches with vertical checks.
Drought compresses a run of growth years in either cut. In cross-section Show narrow year identifies the tightest nominal growth interval before texture and canvas fitting.

**Worm** — worm or centipede: an inertia-walk spine dressed in flattened cross-hoops
with a tapered width profile (round head, pointed tail). *Centipede* adds two-joint
leg pairs with alternating gait; optional antennae.
Leg swing animates opposite steps on a centipede. Pair lag delays successive leg pairs. Foot gap marks tips close to an earlier footfall.

**Origami** — crease-pattern style folded-paper facets.
Fold order draws each new crease once. Alternate mountain and valley pen assignments in construction order. Inspect pieces highlights the smallest remaining polygon. Decorative diagram, no foldability guarantee.

**Mesh** — jittered structural grid with selectable diagonals (none, \\, /,
alternating, random) — truss look (compare Fabric/Net for cloth).

**Ribbon** — a wandering backbone with parallel companion lines (1–60). Shape *Line*
runs the spine left to right across the sheet; *Ring* closes it into a seamless loop
around the canvas center (Ring radius sets the base size, Wander makes the loop
breathe; the noise is sampled periodically so there is no seam) with every filament a
closed stroke. At lines = 1 it is a clean single guide curve — a good Spine for
Ruler or Follow Lines.

*Angular* creates long straight spans with sharp turns. *Free folds* is a seeded
crossing path; *Turns* controls its length. *Zigzag* alternates across the sheet,
and *Star* is a closed polygonal star with an odd number of *Star points*.
*Rotate* turns the composition. *Corners* Sharp intersects parallel offset
segments at each turn; *Corner limit* changes excessively long mitres into short
bevels. Bevel always uses the shortened corner. Crossings deliberately overprint;
use **Woven Ribbon** when you want over/under gaps. The nodes remain separate:
Ribbon covers smooth/straight parallel bands; Woven Ribbon covers lattice weaving.

*No crossings* grows an open seeded route with mixed left and right turns,
keeping the complete band apart, including its corners. It starts near an edge,
seeks open space and avoids repeatedly curling inward. *Clearance mm* reserves extra space between separate spans. *Turns*
is a maximum: a wide band or large clearance may produce fewer turns. It checks
a padded strip, not just the centre line. In this layout inside corners always
meet cleanly; Sharp/Bevel and Corner limit control the outside tips. Clearance
scales with width when the whole composition needs to shrink to fit the page;
choose a gap suitable for the physical pen. Existing Free folds, Zigzag and Star
retain their original behaviour.

*Angular fill* Lines uses the existing Lines count, one continuous filament per
line. Stripes fills the width with real parallel pen strokes at *Pen pitch mm*.
*Colours* selects 1–6 independently chosen pens across the band; *Stripe gap mm*
leaves space between colours. Matching the pen width to the final pitch produces
solid-looking bands. The whole Angular band fits inside Margin, shrinking width
and pitch together only if needed. Extremely dense settings increase the pitch
to stay below the point budget. Preview colours are opaque; real ink mixing at
crossings depends on the pens and paper. Colours also assigns pen bands to the
existing Line and Ring filaments without changing their geometry. One-pen Line
and Ring output, including old patches with no Colours field, is unchanged.

*Organic* makes flowing sheets and narrow waists, in two forms. **Pleated** turns
the sheet edge-on with *Fold turns*, creating dark seams from overlapping real
filaments. **Channels** bends filaments around *Pockets*; *Pocket size* changes
the openings. *Pocket fill* Open leaves only the surrounding strokes, Outline
adds the pocket boundaries, and Hatch draws their interiors at *Pocket pitch mm*
(actual spacing after page fitting). Choose a matching nib for solid-looking
dark patches. No screen-only fill is exported.

*Bends* controls the wandering spine, *Flares* the broad swells, *Width variation*
the narrowing between them, *Fine tails* the taper at both ends, and *Edge ripple
mm* the shared waviness. *Wander mm* sets lateral movement and *Rotate* turns the
whole composition. *Width mm* is the band's maximum nominal width, before
shrink-only page fitting; Channels narrows it further at tight spine bends to
avoid offset cusps. Pleated crossings deliberately overprint. *Lines* counts
complete filaments (internally capped at 200); *Colours* 1–6 and the pen selectors
recolour the geometry without moving any stroke. Dense settings reduce sampling
and may widen pocket hatch pitch to keep base output below 110k points before
Style. Margin shows the fitting box. Existing Line, Ring and Angular results,
including old patches without the new fields, are unchanged.

*Long* is the roll-paper mode, with *Long form* Line, Pleated or Channels and
*Orientation* Vertical / Horizontal. *Bend repeat mm*, *Swell repeat mm*, *Fold
repeat mm* and *Pocket repeat mm* set physical repetition, so increasing the
canvas length adds detail rather than stretching one small picture. *Tail length
mm* sets the end taper distance; *Fine tails* controls its strength. *Width mm*
is capped to the drawable width; Wander and ripple use the remaining lateral
room. The entire spine retains the canvas length between margins, without
shrinking the whole drawing to fit. Each filament is continuous from end to end.
Channels shares Pocket size / fill / pitch with Organic, including real hatching.
The base budget is below 100k points before Style; extreme requests coarsen
sampling, repetition and hatch pitch evenly along the entire roll. Existing
Line, Ring, Angular and Organic outputs are unchanged. Help: **Ribbon · One metre
pleats** and **Ribbon · One metre channels**, both on 80 × 1000 mm paper.

Help examples: **Ribbon · Organic pleats**, **Ribbon · Open channels**,
**Ribbon · Ink pockets**, **Ribbon · Six ink pleats**, **Ribbon · No crossings**,
**Ribbon · Sharp stripes**, **Ribbon · Sharp zigzag**, and **Ribbon · Star loop**.

**Halftone** — dot/pattern shading driven by a noise field.

**Sound Line** — turns sound into pen lines. Import a WAV (PCM or float; mixed
to mono, peak-normalized, frozen into the patch) and draw it as *Wave* (the
signal as one line) or *Envelope* (mirrored min/max outline, the classic
waveform block). Unwired: stacked *Rows* inside the margin — a sound poster.
Wire paths into Anchor and the sound rides them instead, displacing each line
along its normal, the timeline continuing from path to path. *Fit* maps the
clip onto the available length; *Speed mm/s* plays at a fixed rate and *Loop*
repeats a too-short clip (off: the line goes quiet when the sound ends).
Start/Segment slice the clip; Smooth tames noise. Needs the v2.49 fileBinary
engine intake.

**G-code In** — imports G-code back onto the canvas — the return leg of the
Muusia → Latu → Muusia roundtrip, and a general importer for foreign plotter
G-code. With everything on Auto, Muusia's own output returns 1:1: the header
comment gives canvas/origin/Y-flip for an exact inverse transform, CHANGE PEN
comments map to pen layers, closed paths are reconstructed, drawing order is
preserved and Brush Z immersion returns to the points' third component (*Brush
Z: Keep/Ignore*). *Pen detect*: Auto reads SET_SERVO angles or standalone bed-Z
moves in context (contact after a travel, lift after drawing — z-hop travels
stay lifted); *G0 travel / G1 draw* and *Z threshold* cover foreign files.
*Layers*: Auto (pen comments), Split at pauses, or Single pen. *Coordinates*:
Auto (header), As written, or Flip Y (content-box mirror for Y-up foreign
files). *Placement*: True scale with Offset X/Y nudges, or Fit to margin.
Understands G90/G91, G20/G21 and G2/G3 arcs (IJ and R forms, tessellated at
~0.5 mm); dips, maintenance blocks, Latu's INK_DOSE/AIR_PULSE/E words and other
macros pass through as non-motion. Simplify drops points closer than the given
pitch. Deterministic — no seed.

**Import SVG** — load vector paths from an SVG. **Groups %** reveals groups in source order while keeping hidden layers off. Source groups become separately visible layers: Show all, Hide all, each checkbox, and Solo. Hidden source layers start hidden but can be shown. Drag the import in Preview, use its lower-right handle to resize and its top handle to rotate. Offset X/Y, Size %, and Rotation also have numeric controls. Text and CSS styling are not converted. Example: import a grouped logo, solo one group, then wire the result to a pen modifier.

**Import PDF** — import drawn vector paths from a PDF, page by page. Choose Page, fit to the canvas or use physical PDF scale, then drag, resize and rotate in Preview with the same handles as Import SVG. Embedded images and text are skipped; a scanned page has no vector paths to plot. Example: import a two-page vector illustration, choose page 2, set a single pen, and export SVG or G-code.

**Stroke** — not geometry: produces a *style* (dash patterns etc.) for generators'
Style inputs.

**Text** — single-stroke plotter typography: built-in geometric uppercase font
(A–Z 0–9 **ÄÖÅ** punctuation), `|` for new lines, size = cap height, tracking, line
height, alignment, canvas centring. Every letter is pen strokes, not outlines.

**Caustics** — top-down shallow-water light caustics: the surface is a sum of
crossing noise wave trains, brightness is its curvature (Laplacian), and the bright
focus ridges are traced as marching-squares iso-contours stitched into flowing
threads. Focus gain, brightness threshold, contour bands, ripple scale, depth
stretch, minimum line length.

**Text on Path** — single-stroke text laid along a wired spine (same font as Text):
each glyph sits at its arc-length position rotated to the local tangent. Align
Start/Center/End, start offset %, baseline offset along the normal, Flip side,
Repeat-to-fill with gap, curve sampling. Open and closed spines; falls back to a
horizontal line when unwired.

**Lace** — Braid weaves two pen colours around a ring with alternating gaps at crossings. Classic lace in four patterns: *Doily* (center flower, ring bands with
seed-picked motifs — plain/double rings, zigzag diamond mesh, sector fans, picot
loops — and a scalloped picot edge), *Edging* (header lines, mesh strip, scallops
with fans and picots), *Mesh ground* (torchon diamond net with hashed spiders).
Sectors, rings, detail, picots on/off, edging depth.

**Knot** — a torus knot p·q drawn flat with real over/under crossings: at every planar self-intersection the strand passing underneath is cut with a gap, so the knot reads as woven. Coprime p/q give true knots; Tube sets the torus thickness.

**Murmuration** — choose **Bird flock** or **Reindeer herd**. The original
closed-form starling flock is unchanged: every bird is a deterministic
function of (time, index) — flock center follows a guide path, the flock breathes
(pulse), swirls and stretches along travel. All time terms are sampled on a circle,
so t=0 ≡ t=1: wire Frame's *t* into Time for a seamless loop. Flock paths: Wander /
Oval / Figure-8 / Lissajous 2:3 / Trefoil, with a wander-mix for organic drift.
Bird shapes Dash/Chevron/Dot with size variation for depth; optional flight-history
trails whose point order equals flight direction.
Reindeer herd is a ground view with persistent animal identities. Migration
follows a shared winding route with delayed followers; Milling circulates in
lanes; Gather & roam contracts and spreads while travelling. A spatial neighbour
search applies symmetric separation forces plus attraction to the follower's
moving target. It is a phase-driven loop model, not a biological simulation.
Neighbour avoidance reduces crowding; Preferred spacing is a soft distance,
not a collision-free packing guarantee. No animals are culled at page edges.
Point marks are short physical pen strokes, Circle marks are closed outlines,
and Dash marks follow each animal's actual motion. Mark size stays stable through
the loop. Timeline uses frame index / frame count: set 24, 36 or 48 frames and
press Play. Manual uses Time; for a wired loop use **Frame rot ° → Math ÷ 360 →
Time**, avoiding the duplicated endpoint of Frame's t output. Evaluation is
deterministic at any phase and independent of scrubbing/export order. Impossible
margins return an empty drawing. The margin overlay is never plotted.
**Highlight one animal** assigns **Highlight pen** to the stable **Animal number**
(1–Animals), including a bird's trail. Off preserves old output exactly. Keep
Seed and Animals fixed across the sequence. A missing animal number highlights
nothing; using the same pen intentionally produces a monochrome drawing.
**Camera → Follow group / Follow animal** follows the world-space herd or selected
individual. The ground does not rotate with the animal: **Sparse dots / Short
dashes** are fixed, seeded world marks, seen through a moving page-sized window.
Ground spacing controls their density and the base Pen draws them. Camera
following opens the route beyond the page rather than reflecting animals from
its edges; off-screen strokes are clipped. Follow animal falls back to the group
centre if that number does not exist. Fixed camera and Ground Off retain the
original composition. Camera and ground share the periodic route, so the final
to first frame is the next step of the same loop.
For separate ink passes choose **ANIMATE → Export order → All frames by pen**.
The ZIP has pen-number folders, one monochrome job per frame, plus a manifest and
printing instructions. It skips empty pen/frame jobs and records them as null.
All files retain the same canvas coordinates and page size: no per-pen fitting.
For one A4 per frame, use Frame Grid Custom 1 × 1, Map canvas, Light outlines,
Marker pen matching the base pen, and equal Total frames / ANIMATE Frames.
Plot every base sheet, change pen once, then run the highlight files on the same
numbered sheets. Physical paper stops/jigs preserve registration; Liike's photo
markers cannot position the paper on the plotter. SVG/DXF software must keep the
page scale and origin, even when a file contains only one tiny animal.
The normal One file per frame mode remains available; Stack → Pens still splits
only the currently selected frame.

**Dazzle Camouflage** — WWI razzle-dazzle: recursive straight-chord splits carve the
sheet into convex patches; each patch gets hatching at a quantized clashing angle
(never repeating its neighbor), with blank, cross-hatch and wavy patch styles, and
optional bold outlines. Serpentine stripe order.
Minimum angle separates primary stripe directions across shared edges. A six-angle palette cannot always meet the target. Check angles outlines conflicts and uses a 10° threshold when Minimum angle is zero. Stripe turn rotates all patches together.

**Mushroom** — Follow rim redistributes gills by distance along the sculpted cap without changing the mesh. Seven Finnish forest species as true 3D revolution models
drawn from any camera angle: *Yaw* spins, *Pitch* tilts from side profile (0)
to straight overhead (90). Chanterelle and Funnel chanterelle are wavy
funnels with forking decurrent false gills that run down the stem; Black
trumpet a deep ragged horn with sparse wrinkles; Gomphidius a slick cone cap
with thick sparse gills; Bolete a barrel stem with net reticulation and a
contour-arc bun cap (no gills); Fly agaric the classic dome with white warts,
ring and bulbous base; Sheep polypore a lumpy bracket with wobbly contours —
Mix rolls a species per copy. Gills are traced on the actual 3D surface with
arc-length forking (*Gill spacing*) and visibility comes from one
surface-normal test, so funnels show their inner wall and full rim when you
look in and capped species hide their gills from above. *Chaos* is the
organic-disorder master: multi-octave lobed rims, folds that twist with
height, trunk sway, wandering gills with seeded breaks and loose interstitial
dashes. *Count* scatters seeded copies with spin, lean and size jitter —
instant shirt-print sheets — and *Cap texture* Stipple dusts the cap top with
dots for the classic top-view print. The **Mesh** output carries the FIRST
mushroom as a watertight normalized mesh for Mesh Slice.
Profile section traces a pair of opposed meridians. Rotate Section to sample the same cap and stem from a different direction. The camera, placement and Mesh remain fixed.

**Root Web** — Field steers tips, Join radius fuses tips to older branches and Colour new branches selects a second pen for late forks. Hyphal growth: queued tips step through noise-steered incremental
turns and split into binary branches at a seeded rate; edge and point budgets end
strands. Spore count, growth cycles, split rate, wander, internode, spawn radius.

**Sand Line Hatch** — broken multi-segment scanlines whose ink probability is
noise × density, producing grain-gradient fields; runs collapse to 2-point
segments and lines alternate direction (serpentine).
Choose Uniform, Short bias or Long bias, then vary Length variation. Check lifts estimates moves between strokes before route optimisation.

**Gravity Cascade** — particles launched into a field of gravity wells trace decaying orbits. *Wells layout* places the attractors (Triangle, Line, Ring, Center + ring, Random with a Wells count); *Launch* picks the start (Ring around the center, Top rain from the upper edge, Spiral). Paths end at the sheet edge.
Multiply the pull of each well in layout order. Negative values repel. Escape pen colours tracks that leave the margin. Inspect wells marks the centres and exit points.

**Hyperbolic Truchet Maze** — Truchet arcs on a polar grid whose rings crowd toward the center or the rim (Ring Crowding), so the maze reads as a hyperbolic disc. Arc strands connect seamlessly across cells; *Solve* traces the strand network and recolors one strand running from the center to the outer rim onto the Solve pen (arcs style only).

**Voronoi** — Classic preserves the original half-plane diagram, Lloyd relaxation
and optional site crosses. Bounded adds Canvas/Circle or wired closed Boundary
paths with even-odd holes, up to 2,000 sites, Random/Even/Hex placement, up to
eight density-weighted relaxation passes, and Linear/Radial density gradients.
Holes outputs inset closed contours with Web width mm (half on each adjacent
cell), fitted rounded corners and Min hole size. Edges emits each shared edge
once; Include outline adds the region rings once. Cells and Seeds are separate
outputs: separated cell regions and a small closed start loop in each piece.
Wire them to Differential Growth Boundary and Start; use Bounded there and keep
at most 64 pieces within its shared point budget. Multiple cells require lifts.
Regions wrapping around a boundary hole receive material bridges, which may
split a cell. Small or vanished holes stay solid. Style affects Drawing only.
Wired boundaries retain their coordinates; Margin affects built-in boundaries.
Invalid/excessive geometry returns empty. No kerf compensation. Based on the
Voronoi Studio idea by Gilbert Chen, using d3-delaunay and Clipper2-TS.

**Metaballs** — a blob field (sum of r²/d²) contoured with marching squares into
1-5 nested iso-bands; segments are stitched into closed organic loops that merge
where blobs meet.

**Trace Image** — legacy alias, hidden from the palette since 2.51: merged into
Image as the *Contours (trace)* render mode. Old patches keep loading and
rendering unchanged (byte-identical compute).

**Harmonograph** — the classic twin-pendulum drawing machine: two damped
oscillators per axis trace one continuous stroke that spirals inward as it dies.
Near-integer frequency ratios plus a small detune give the iconic almost-closing
loops.

**FM Rose** — Maurer joins 360 samples of r = sin(n × angle), using Angular step degrees between samples; Rose outline adds the smooth curve. Ring pens colours complete rings, preserving continuity. FM synthesis as a polar curve: a modulator warps the carrier that shapes the radius. Low index gives rosettes, high index chaotic flowers; Rings stacks scaled copies with per-ring rotation, and Ring pens cycles successive rings through that many pens starting from Pen. Tutorial: Weave, build and prepare.
Lock FM ratio and change Multiples to scale both frequencies together. In Maurer mode First cycle removes repeated passes for integer angular steps. Check closure reports the repeating period.

**Conway** — Game of Life replayed deterministically from a seeded board for N
generations per compute; wire a value into Generations to animate growth. Live
cells drawn as squares, dots or diamonds, with optional edge wrap.

**Superformula** — the Gielis superformula: one equation spanning stars,
flowers, polygons and diatoms via m/n1/n2/n3. Rings with twist fill the shape
concentrically.

**Delaunay** — triangulation of input path points (resampled or raw vertices)
or seeded random sites; the dual of Voronoi. Shared edges emitted once. Feed any
artwork in for a low-poly version.

**Attractor** — Clifford / De Jong maps or the Lorenz system iterated thousands of times, fitted to the sheet. In Lorenz mode the four sliders map to the system (a→rho, b→sigma, c→beta, d→speed) and *Plane* picks the projection (x-z / x-y / y-z). Polyline is one chaotic thread, Dashes the classic attractor dust.

**Julia** — escape-time fractal contours of the Julia or Mandelbrot set, banded
by normalized iteration count. The c-parameters accept value wires, so an LFO
turns the fractal into a living, loop-seamless organism.

**Differential Growth** — **Classic** keeps the original seeded-circle simulation
and Iterations behavior unchanged. **Bounded** grows the final line inside a
closed **Boundary** input (blue port 1) or a built-in Circle/Canvas. Auto uses a
wired boundary when supplied; Wired requires one. Nested closed contours are
even-odd holes. **Start** input (blue port 2) accepts simple open or closed lines;
Auto uses them or makes a small circle in the roomiest region. Circle and Line
ignore the wired start, with **Start size %** measured against local clearance.
One start grows inside one connected region; provide starts for other islands.
Imported lines are clipped at boundary edges/holes and disconnected pieces stay
separate; crossing, touching, degenerate or oversized starts are refused.
**Growth %** controls simulation progress up to **Steps**. **Spacing mm** controls
repulsion reach/density, not a guaranteed physical nib clearance. **Max points**
caps all strands together (200–12,000). Seed and Chaos give repeatable variations.
Boundary/segment checks hold back invalid motion, including whole segments across
holes, with a valid fallback and a 16-million node-step work budget. Large requests
may stop before all Steps; lower Spacing needs more detail and time. Initial
built-in circles are sampled evenly to the point budget. Fixed-checkpoint caching
makes increasing Growth faster and scrubbing deterministic. A first dense growth
can take a few seconds. Only final strands export; boundary guides and history
do not. One strand stays one stroke; separate strands need lifts. Style is port 0
and applies last, so dashes can split strokes. No spline smoothing after the
geometry check. Based on Gilbert Chen’s MIT Line Growth; see
`MUUSIA-LINE-GROWTH-NOTICE.md`. Help: **Bounded disc**, **Keep the hole**,
**Grow a drawn line**, **Own boundary**.

**Runes** — asemic writing: a seeded alphabet of invented angular glyphs laid out
in words and lines. Repeating letters from a finite alphabet make it read as
language; every seed is a new script.
In Text mode the same capital and seed produce the same symbol anywhere in the text. A vertical bar or newline starts a row. Key prints the capital and its rune for each symbol that fits. The original Random mode leaves Key empty. Write reveals the drawing in order of pen travel along the strokes.

**Network** — A seeded graph laid out by force simulation (nodes repel, edges pull), replayed deterministically for N iterations - wire a value into Iterations to watch it untangle. Drift instead moves a seeded population through looping noise and rebuilds radius-limited nearest connections each frame. Use Timeline and ANIMATE or wire Drift phase. Nearest-neighbour links plus a few long-range ones give constellation diagrams; node circles can scale by connection count. Drift rebuilds undirected nearest-neighbour edges within Connection radius. Links per node caps each point’s proposals, not final degree. Fixed node identities move along a closed noise-domain phase; topology changes at distance thresholds. Timeline excludes a duplicated endpoint; Manual Drift phase accepts Frame rot degrees. Help: Drifting neighbourhoods.

**Tubes** — tubes wandering and crossing in 3D, projected with perspective and
drawn with real hidden lines: tubes break where they pass behind each other and
their own back side is hidden. Surface is one continuous spiral per tube or a
ring-and-line wireframe; radius is noise-modulated; wire Drift to animate.
Fork a thinner tube from each centreline. Rotate the departure direction around its local tangent. Pen per tube reveals which surface hides the other. Centres isolates the projected spines.

**Girih** — Islamic star patterns by Hankin's method: rays leave every tile-edge
midpoint at a contact angle and weave a continuous star-and-polygon lattice over
a hexagon or square tiling. One angle slider (54 deg classic) morphs the family.
Draw braid joins each ray to the matching continuation on the next tile. Set Underpass gap to zero for uninterrupted strands. The Braid port always supplies the joined geometry without outlines or styling. Check joins distinguishes open ends at the perimeter from failed joins.

**Aggregate** — WASP-style discrete aggregation: copies of a module (wired in,
or built-in) snap together at bounding-box connectors with collision checks,
growing a crystal-like assembly part by part. Wire Iterations to animate growth.

**Turtle** — classic turtle graphics from a command string: F/B move drawing, M moves pen-up, R/L turn, U/D pen up/down, [ ] branch, N[...] repeats. *Preset* picks a ready-made program (Hex flower, Pentagram, Spun squares, Rose window, Radial burst, Turning square, Branch tree, Zigzag ribbon); Custom uses the Program field. Auto-fits to the sheet; deterministic.

**Lichen** — map-lichen and crustose growth after the real thing: Map builds
polygon patches split by continuous wandering cracks, each patch grain clipped to
its own cell; Rosettes grows ringed thalli with dark textured centers and pale
rims (target-lichen); Colony scatters mixed-age patches across bare rock. Pens
splits species across the palette; Crack width tunes the gaps (0 = seamless);
fill style (mosaic / rings / stipple) is seed-mixed; sizes follow a natural
small-to-large distribution.
Join patches merges neighbouring map regions in order of site distance. They share a pen and their internal boundary disappears. Count patches reports the number of groups. Cracks contains only the remaining Map boundaries, ready to feed Stencil. It is empty in Rosettes and Colony.

**Smoke** — Field steers the column in the front view before yaw and final fitting. Incense smoke in 3D: a laminar stream rises smoothly, then breaks
into turbulent curls past the break height. The line is a ribbon of parallel
filaments twisting around the stream and folding like real smoke sheets. Wind
bends the column, View yaw orbits it, and Drift wired to Frame makes the smoke
flow through an animation. Each filament is one continuous pen stroke.

**Smoke Mesh** — floating smoke veils in 3D: each sheet is a ribbon surface
swept along a noise-wandering spine while the sheet direction rotates (Twist)
and folds back on itself (Folds) — drawn as hundreds of parallel filaments, so
a face-on veil reads pale and an edge-on fold turns into a dark seam, like
long-exposure smoke. Sheets layers 1–4 veils in one camera; Pens spreads a
gradient across the sheet; each filament is one continuous stroke. Rotate with
View yaw/pitch; wire Frame into Yaw to drift the smoke through an animation.

**Orbit Scribble** — the looping-thread tangle: each strand is ONE continuous
stroke that keeps drawing circles while its center wanders inside a rounded
noise cloud and the loop radius breathes — scribbled orbits without lifting
the pen. Built-in *Beads* stamp ink dots (tiny filled spirals) along the
strands on their own pen, and *Core falloff* thins them toward the cloud edge
so the fringe loops run bare.

**Radial Burst** — lines fleeing a center point: squiggly hairs radiate
outward and new hairs are born mid-flight wherever the neighbour gap exceeds
*Hair spacing*, so the coat stays evenly dense from core to rim relative to
the LOCAL blob edge at any *Edge variation*. Waveform: Zigzag, Sine, Square,
Saw, Seismic (quiet stretches broken by bursts) or Straight; *Inner radius*
opens a hole; the pivot is movable. Each hair is one stroke drawn inside out.
Sectors sets a repeating length profile in percent from the inner rim, starting at the right and moving clockwise. Phase turns the profile while ray seeds stay fixed. Inspect rim measures the closest pair of visible root starts.

**Fingerprint** — fingerprint ridges: evenly spaced rings grow from seeded
centers and MERGE where systems meet — contours of a soft-min distance field,
so the gap between neighbouring lines stays constant everywhere. *Merge* sets
the fusion softness (0 kissing circles, 1 one big swirl), *Wobble* warps the
ridges loose, *Max rings* leaves white pools, and *Line breaks* + *Gap dots*
cut the ridges like a drying pen with ink dots dropped into some breaks.
Heavier than average — lower Centers or raise Ring gap while sketching.

**Himmeli** — the traditional Finnish straw mobile in 3D: octahedral straw units
built into classic forms — Single crystal (nested at higher complexity), Column
(units tip to tip on threads), Chandelier (center with hanging side units), or
Cluster (a two-layer cloud with pendants swinging on seeded thread lengths and
angles). Rotate with View yaw and pitch; wire Frame into Yaw and the mobile
spins through the animation. Shared straws are deduplicated.
Swing the hanging assembly about its suspension point with a fixed camera. Show knots marks the ends of the strings.

**Polka Dots** — plain dots or circles on a grid: Square rows, Hex (net-like
offset rows), or Random with even spacing. Dot size 0 plots a bare pen touch;
larger sizes draw circles; Size variation makes the field breathe.

**Subway Map** — a transit map in classic Massimo Vignelli style: octilinear
routes (0/45/90 only), lines bundling into shared corridors with even spacing
and splitting off at 45 degrees, station dots on each line's own pen, larger
interchange rings where lines meet, and terminal bars at route ends. Lines
cycle through the pens — one color per route.

**PCB Tracks** — printed circuit board copper: octilinear tracks (45-degree
bends only) routed between round pads, IC footprints as twin rows of pads
feeding tracks outward, and via dots along the runs.

**Moon Craters** — cratered lunar terrain from a heightfield of bowl-and-rim craters. Top view (default) draws rim/floor outlines or a relief-displaced mesh; 3D view looks across the plain to a horizon — rotate with Yaw, raise the camera with Pitch. 3D Mesh uses classic silhouette occlusion; 3D Outlines drapes the crater rings over the terrain.
In Outlines, Shadow arcs rotate with Light. In 3D, Check rim bounds highlights clipped rings and projections less than a quarter as high as they are wide.

**Contour Field** — early-computer-art contour plot: a random height field
sampled on a COARSE grid and contoured with straight-line interpolation, so
the level lines stay hard-cornered and angular — nested angular diamonds
around peaks, tight parallel bundles on slopes. *Cells* sets the coarseness,
*Roughness* blends smooth terrain into independent random spot heights, and
*Edge numbers* stamps each level's index where its line runs off the field,
like hand-annotated 1970 plotter output (collision-avoided, own pen). Pens
cycles levels across the palette.

**Comets** — nucleus and sweeping tail. Detailed draws the ball with coma arcs
and a fan of curved tail streamlines; Minimal is just a dot and a single line.
Body and tail on separate pens; tails point away from the sun direction. Unlike
Pins' order-to-chaos needle field, Comets is a few scene comets sharing one sun.
Orbit radius moves the head and turns the tail about a fixed centre. Check sheet edge marks the first point on each open stroke that needs clamping.

**Pins** — sewing pins: straight shafts with a ball head at the tip. Chaos runs
from a neat grid where every pin points at Angle (0) to a fully scattered jumble
of random positions and directions (1); the shaft stops exactly at the ball's
edge, pen travelling tail → head. Head fill draws the ball as an outline,
concentric rings or one continuous inward spiral; Head pens cycles the balls
across several pens like a real pin assortment while shafts keep Shaft pen; Bend
curves the needles. Every pin fits the margin whole. Unlike Comets, whose few
tails share a sun direction, Pins is an order-to-chaos field of up to 200 needles.
Order pens by length ranks the pins from short to long and colours the heads in groups. Show overlaps connects the centres of intersecting head discs in the preview.

**Blueberry Sprig** — hand-drawn blueberry sprigs after an embroidered original:
a wandering main stem with sharp little kinks, sparse side branches, berries as
small circles on stalk tips (sometimes clustered), and loose open cup flowers.
Tip mix balances berries against cups; Leaves adds pointed ovals; a light ink
wobble is baked in — chain into Hand Drawn for more.
Bud opening grows one tip at a time from the lowest branch to the terminal bud. Show joints marks branch and leaf origins in the preview.

**Leaf Field** — a page of separate botanical leaves. *Leaves*, Length, Size
variation, Width / length and Shape control the silhouettes: Lance, Oval,
Lobed, Serrated or a seeded Mixed assortment. Scatter moves from even rows to
loose placement; Direction can align the leaves, wave them across the page or
turn them into a Whorl around its centre. Base angle and Angle spread steer
the blades, while Leaf bend curves each midrib. Vein pairs and Stems add
details. *No overlap* places each complete leaf, including its stem, clear of
every other leaf by at least *Leaf gap mm*. If all requested leaves cannot fit,
the remainder are omitted; the switch defaults off to preserve older patches.
Artwork combines Leaf pen outlines and Vein pen details. The Leaves
output is closed outlines for Hatch Fill; Veins is open detail strokes. All
three stay inside Margin, and Style affects Artwork only. Help: Leaves apart,
Breezy scatter and Whorl.

**Power Pole** — wireframe 3D utility poles: Finnish Wood (single pole, crossarm, pin insulators, guy wire), US Utility (double crossarm, cylinder transformer), Japanese Concrete (stacked arms, transformer drums). Wires hangs catenary cables from the insulators; rotate with Yaw/Pitch, wire Frame to orbit.
Draw a row of poles on one rolling height profile. Adjacent spans share attachment points. Mark lows shows each projected wire low point.

**Parallel Lines** — a dense field of vertical lines rising from the bottom
margin to a terraced height field, with expressive tops. *Grass* flops every tip
in its own random curl; *Shoulder* combs the lines near each terrace edge over a
shared pivot in concentric arcs and hangs them down the face; *Cascade* sweeps
them over the edge into parallel diagonal falls that steepen back to vertical.
Levels quantizes terrace heights (1 = one flat field), Plateau width and Relief
shape the steps, Tail length scales curls/hangs/falls, Messiness and Wobble
loosen it. Pen travel is uniformly bottom → top → over the tail (brush-friendly).

**Perforated Mesh** — a 3D wireframe solid (pole-free cube-sphere, cube or
pyramid) as an organic quad mesh with hidden faces removed. *Mesh flow* warps the
grid with noise so the quads swim; *Mountains* raises 4-octave terrain radially
(continuous across edges); *Holes* punches funnel craters with raised rim lips,
concentric collar rings and converging radials, the center opening cut through.
*Surface* picks Solid (hide back) or Transparent. Adaptive refinement keeps
funnel walls curved. Rot X/Y to spin — wire Frame for a rotating meteor.

**Glyph Halftone** — A designer's halftone: a grid where each cell renders its darkness as a glyph — a filled dot, a donut ring, a cluster of mini dots, a stack of stripes, or a stacked chevron. Source is either a seeded noise field (create from nothing) or an imported image (PNG/JPG, fitted to the margin box). Type by Value assigns glyphs by darkness band (clusters in light areas through to filled dots in dark ones, like classic poster halftones); Random picks freely per cell. Big cells merges some cells into 2×2 giants for scale contrast, Size jitter loosens the grid, Pens used sprays glyphs across several pens starting from the base pen. Select Motifs: Wired motif and connect any drawing to the second input to replace the built-in marks. Size maps darkness to motif area; Occupancy keeps fixed-size motifs and varies their count. Tone gradient aligns to tonal contours. Keep motif pens preserves every source pen, or Cell pen assigns the whole motif to one pen. Each cell is one explicit group. Complex motifs enlarge the cell spacing over the whole page; a motif above 108,000 points is refused rather than truncated. Fill pitch is the concentric-fill line spacing — match it to your pen width for solid blacks.

**Pebble** — a rock two ways. *Spiral shells* fills a pebble outline with
continuous spirals winding from the edge into 1–3 eye points — Edge packing
crowds the shells at the boundary, Weave rotates each turn so they cross into a
moiré net; Rot Y spins the drawing, Rot X tilts it flat. *Mesh* renders the same
rock as a 3D wireframe (Surface: Solid or Transparent). Round–Angular morphs
from smooth pebble to faceted chunk in both modes; Facets, Irregular and Detail
shape it. Distinct from Stone (flat facet illustration).
In Spiral shells, Place eyes opens a point editor for up to three centres. Positions are local to the shell before rotation. Check gap compares samples one turn apart, so a tight local crossing may still need closer inspection.

**Organic Rings** — concentric organic rings from mixed strands — solid wavy
lines, beaded dot rings, dashes, doubled lines — around a clean hollow center,
like an agate slice or dot-art mandala. All rings deform in one shared noise
field; *Bundling* clumps them into tight groups, *Merges* peels strands across
to the next ring, *Bulges* plants knot-like eyes that part a band of rings in
both directions (lens pockets), *Halo* scatters a clumpy dot mist dissolving
outward. Pens used cycles ring colors — four metallics on black is the classic.

**Retro Mesh** — 80s diagram wireframes in true perspective. *Hourglass* is the
wormhole double funnel (rings + meridian spokes from a shared throat; Flare,
Throat, Height shape the profile), *Funnel* and *Horn* its single-ended
siblings, *Laser floor* the synthwave grid receding to a vanishing point with
noise Terrain that leaves a flat center corridor and an optional Horizon line.
Flare, Throat, Height and Perspective appear for Hourglass, Funnel and Horn;
Terrain and Horizon appear only for Laser floor, with Seed available when
Terrain is positive. Perspective runs from near-orthographic to wide-angle
for the funnel shapes; Laser floor uses its own projection. Drawn transparent
(no hidden-line removal) like the retro prints. Pair with Solids for a planet disc.
Horizon cut removes the top part of the projected drawing without rescaling it. Check hidden length compares the visible line length with the complete projection before styling.

**Diagram** — flow-diagram generator: numbered circle or square nodes joined by
directed orthogonal arrow lines (L/Z routing with node avoidance). Line styles:
thick filled arrows (outline + parallel fill + solid head), thick outline, or a
single line with a V head. Crossings *Under* cuts a clean gap into the lower line
where another passes over; corners Rounded / 45° / 90°. Node and line pens separate.

**Volcano** — a 3-D volcano with hidden-line removal: the flank climbs to a crater
rim, then dips into a bowl. Render as Rows (terrain scanlines), Rings, Spokes, Mesh
or Dots (polar grid of small circles sized by altitude, with grow direction and
seeded size jitter). Tilt is the viewing elevation — low angles hide the crater
floor behind the near rim; Yaw spins the volcano (flutes, rock noise, spokes and
dots turn with it). Steepness, Dip, fBm Roughness and radial Flutes shape the rock.
Animate Tilt or Yaw with the frame clock for a fly-over.
Crater offset shifts the peak along the local X axis while the base stays fixed. Yaw rotates the offset. Check contours flags close samples on separate visible strokes after canvas fitting. It is a preview estimate.

**Nested Circles** — overlapping ring- or ray-filled discs woven into an over/under
illusion. Order: *Weave* interlocks two discs along their center line (the classic
yin-yang poster) and cycles three-plus into a pinwheel; *Weave fill* uses angular
sectors so the central multi-overlap stays filled; *Stack* is painter order.
Background Opaque gives every disc a solid backing (hides what lies beneath even
between its own rings); Transparent overprints complete discs like stacked pen
layers. Gap cuts a white halo around the covering disc. Discs alternate Pen A/B.
With Rings, Inner spacing changes the pitch progressively towards the centre. Check spacing reports the minimum radial step after canvas fitting. The measurement includes the inner outline and precedes any styling.

**Road Map** — procedural city map. Seeded Voronoi districts each get a street
pattern — grid, organic, radial rings-and-spokes, sparse blocks — built by
recursive block subdivision, so streets meet in T-junctions, kink at discrete
points and trail off into dead ends (Irregularity drives all of it; Raggedness
breaks strokes into the worn dashed look). Three road weights: single-stroke
streets, double-stroke arterials between district centers, triple-stroke motorways
in long straights with wide rounded bends (Motorway bend 0 = dead straight) plus
slip-road Ramps at crossings. River and lakes carve water with shorelines —
streets keep off the banks, motorways bridge over. Fields hatches farm patches
into empty districts, Landmarks stamps filled squares. Pens: roads, water, fields.
Grow local streets from a selected block while waterways and arterial roads stay in place. Inspect connections marks local runs with neither endpoint near another road.

**Map Import** — plots a real city from an OpenStreetMap GeoJSON extract
(overpass-turbo.eu → Export → GeoJSON). Roads weight by OSM class (motorway 3
strokes, primary/secondary 2, residential 1), Minor paths gates footways, Water
draws rivers and lake outlines, Buildings their footprints — each family on its
own pen. Fit Contain/Cover (Cover crops exactly at the frame), Rotate, and
Simplify decimates dense OSM vertices in mm. Full guide: docs/MUUSIA-MAP.md.

**Spore Print** — Deposit reveals an angular sector of dust. The Dust output isolates specks even with the same pen as the gills. Mushroom spore prints with real gill anatomy: primaries run
from the blank stem disc to the rim and shorter lamellula tiers spawn in the
widening gaps (closed-form binary hierarchy), keeping line spacing even across
the whole cap. Wobble bends the gills at constant mm amplitude, Swirl twists the
print, Edge roughens the cap rim, Fade breaks lines into a dusty falloff that
strengthens toward the rim, Dust scatters spore specks (own pen), Rim band adds
a dense edge ring. Count drops up to six varied caps on one sheet.
Inspect gill bases measures the closest pair of visible gill starts within each print after dropout.

**Double Pendulum** — two modes. **Gravity** retains the real coupled RK4
simulation: two arms fall and swing under gravity; Trace selects Bob 2, Bob 1,
Both or Midpoint; Traces and Perturb compare chaotic trajectories, optionally
with one pen per trace. Damping settles the passive motion towards the bottom.
**Full disc** is a driven drawing extension: incommensurate rotating arm phases
with a bounded RK4 perturbation and slow radial breathing distribute a single
continuous stroke around the whole circular area. **Bounce %** blends this with
seeded, irregular flights between outer and inner waypoints: 0 preserves the
original orbit, 70–100 produces more radial bouncing; **Seed** changes the
repeatable route. Rounded turns keep the pen moving through the corners. At 100,
the random flights replace the arm dynamics and Gravity controls flight tempo.
All flights still use Traces and the shared retracing protection. **Fill centre** removes the
unequal-arm inner hole; equal arms already reach the centre. The inner arm-circle
guide is omitted in this mode. **Avoid retracing** defaults on: **Line spacing mm**
sets clearance from older near-parallel ink, including reverse-direction passes.
Short, checked smooth detours can rejoin later free motion without lifting or
teleporting; every connector is tested against prior ink. The bounded search
ends the one open path if it cannot continue, so Time is an upper limit in this
mode. **Traces** (1–8) adds successive runs to the same continuous drive, with
**Time** per run and **Perturb deg** gradually changing the second arm phase
after the first run. More runs add density until the clearance, search or point
budget limits it. All runs share one ink history; they never restart on top of
the first stroke. Crossings at other angles are allowed; this does not guarantee
paper wear is impossible with any physical pen/pressure/paper. Trace and Pen per
trace controls are hidden in Full disc, which uses one pen and one path before
Style. Dashed Styles or cutting modifiers can split it. Fit canvas fits the whole circular
guide first, preserving the clearance in final millimetres. Help includes
**Double Pendulum · Full disc**, **Fill centre**, **Dense full disc** and
**Random bounce**.

**Gyroid** — the triply periodic minimal surface sliced into stacked contour
rings with the Retro Mesh camera (Perspective, Rot X/Y, fit). Cells sets the
period count, Iso slides through the level-set family, Warp bends the field
with seeded noise, Shape clips to Cube / Sphere / Cylinder. Surface Transparent
overprints retro-style; Solid ray-marches the implicit field for exact hidden
lines — front shells occlude the back while the holes still see through —
with framing shared between the two so toggling never rescales.

**Cracked Paint** — peeling paint craquelure: a hierarchical crack network
splits the sheet into flakes, early cracks wide dark gaps and later ones
hairlines (Hierarchy), every crack noise-curved (Wobble), breathing in width
and pinching to hairline tips. Horizontal bias steers the primaries. Wide
cracks draw as varying-width outlines with lengthwise fill; Chips bulges dark
blobs along the cracks and knocks small flakes out as hatched voids (own pen);
Edge curl adds the lifted-flake inner line.

**Wave Hatch** — wave bands of dense vertical strokes: blank noise-wave seams
(structurally non-crossing) divide the sheet and every band fills with tight
upright lines seam to seam. Seam gap is the negative space that draws the
waves; Lean fans the strokes with the local slope, Hand wobble bends them and
jitters the pitch for the hand-hatched textile read. Serpentine ordering for
plotting economy.

**Burr Cluster** — a clustered mass of overlapping seed pods grown by chaining
noise-edged lobes. Each lobe fills with near-horizontal hatch (Angle jitter per
pod, Speckle gaps, Wobble), lobes layer so internal seams read like pressed
pods, and short bristle spikes radiate from every visible edge — silhouette
and seams — with jittered angles and crossing X pairs. Blots splatters small
filled ink dots.
Spike sector limits the direction of visible bristles. Rotate Direction to move the sector around each lobe. Check seams flags doubled spikes along internal edges.

**Stipple** — organic adaptive stippling (the Kusama look): image darkness sets each
dot's SIZE and seeded dart-throwing packs dots until they almost touch, so dark areas
become a honeycomb of large concentric-filled cells while light areas thin to sparse
specks. Gap is the constant white web between neighbours, Light spread adds extra
spacing toward white, Wobble deforms circles into organic blobs (inner rings inherit
the shape so fills never cross), Fill pitch matches your pen width for solid blacks.

**Blob Rings** — Above 120k points all three outputs stop together. Increase Ring pitch or reduce Blobs. Combined preserves the source order. Rings includes satellites and weight passes. Connectors isolates the links for a second pen. Check ring gaps reports the minimum opening between neighbouring bands in each blob after Line width, before styling. Breath contracts rings around fixed centres. Animate Phase with Delay for a travelling pulse. Bold ink blobs with nested rings: each blob is a stadium (spine
segment swept by a radius) so nesting is a true EROSION — rings keep the spine and
shrink the radius, leaving slot-like centers in elongated blobs. All rings of a blob
sample one coherent wobble field (quasi-parallel, hand-sloppy from per-ring center
jitter); Weight vary doubles rings into thick strokes, Solid cores fill blobs black
from halfway in, thin curved Connectors string nearest neighbours, Satellites scatter
small ringed dots in the gaps, Cluster pulls placement toward the canvas center.

**Line Zones** — op-art line compositions in the Vera Molnár tradition: a seeded BSP
splits the canvas into rectangular zones (always the largest, along its long axis),
each filled with a strict vertical or horizontal grating at shared pitch. A share of
zones go Solid (0.45 mm pen-width black) or Dither (checkerboard dashes with seeded
dropouts — the noisy data-column look); Diagonal cuts truncate a corner at 45° so the
line ends form the classic staircase; Frame draws a solid border band, Zone gap a
white gutter, Phase jitter de-syncs neighbouring gratings. Every line is strictly
axis-aligned.
Paper phase aligns line rows and dither cells to a shared origin. Dashes repeat without random omissions. Paper offset moves the grid by two pitches per turn. Density legend reports the number of zones of each kind and their pitch.

**Type Grating** — typography concealed inside a strict line grating, readable up
close, op-art from a distance. The single-stroke font is thickened into a mask and
shaped by a Glyph style first: Plain, Modular (letterforms quantized onto a module
grid — blocky Atype abstraction), Fragments (a seeded window of each stroke), Outline
(only the edge band disturbs the grating) or Stencil (periodic cuts cleared ACROSS
the thick stroke). The grating reacts with Break / Phase shift (half-pitch square
jogs, one continuous stroke per column) / Density / Dashes / Weight; Invert swaps
figure and ground, Slant shears an italic, text auto-fits the margin box.
Grid phase slides the whole screen through one pitch over 360°. Fragments adds Scatter in millimetres. Each piece moves in a seeded direction. Check gaps measures projected spacing after slant and stroke width, before rasterisation. Negative values indicate overlapping bounds.

**Scribble Type** — the medical alphabet as real pen strokes: the pen traces each
character's skeleton as one continuous stroke while a Scribble mode displaces it —
None (clean trace + hand tremor), Coil (small dense loops advancing ALONG the strokes
like a coiled spring, form readable at any messiness), Sine (perpendicular wave, Loops
= cycles), Seismic (calm baseline + seeded quake bursts), or Glitch orbit
(character-sized loops that swallow the form). The Alphabet select swaps the skeleton:
Latin, Runes (the real 24-rune Elder Futhark with standard Latin transliteration),
Hieroglyphs (invented Egyptian-flavored pictograms), Cuneiform (cuneiform-STYLE
invented wedge signs — real cuneiform is syllabic, no faithful letter map exists),
Alchemy symbols, or Asemic — the Seed generates a whole coherent invented script where
the same letter always maps to the same glyph. Tracking goes negative for piled
scrawl.
Repeat by letter ties noise, coils and tails to the character. Letter variation gives characters different amounts of messiness. Tail clearance marks close or crossing tails on adjacent characters in a line. Write advances by drawn distance.

**Mini Squares** — A field of axis-aligned squares packed on a hidden grid: larger multi-cell squares are placed first, then single cells fill in around them, so neighbours share edges like a mosaic. Density comes from patchy noise multiplied by a Spread falloff (Corner / Center / Linear) so the field crumbles away at its edge. Nest depth tucks smaller squares inside squares - concentric insets or corner-anchored knots (Mixed picks per square). Gap shrinks every top-level square so shared edges separate. Rectangles packs variable-width and height cells into a gap-separated mosaic with optional rounded corners; Max width/height replace square nesting in this mode. Chain into Container or Wind Tunnel as an obstacle field, or drive Density with a value wire for animated growth. Rectangles packs integer-width and height modular cells with separate Max width/height, Gap and Corner radius. Square nesting controls are bypassed. At Density 1 all allocated rectangles draw; very large gaps may remove their visible outlines. Extreme density coarsens Cell uniformly. Help: Rounded rectangle mosaic.
For square packing, Generations reveals the nested outlines in stages without reseeding the outer mosaic. Nest depth sets the maximum. Pen clearance stops a branch when its inset is too small. Coverage counts occupied cells, including their gaps.

**Color Mesh** — crumpled-paper facet field filled with fine cross-hatch mesh. The
sheet is fractured into convex facets by random BSP cuts; each facet gets its own
hatch angle (*Angle* + *Angle spread*) and a line-spacing gradient aligned to the
global *Light angle*, so facets shade like folded paper. Facets take pens from a
coarse noise field (*First pen* + *Pens used*, region size via *Color patch*),
producing large coherent color regions. **Mode 3D** lifts every facet corner to a
deterministic hash height (*Relief*) — shared cut vertices lift identically, so the
surface never tears — interpolates facet interiors over centroid-fan triangles for
sharp folds, bends the resampled hatch over them, applies true Lambert spacing
modulation (facets facing away from the Light go denser; normalized so Relief 0
reproduces Flat line-for-line), then tilts the sheet (*Tilt*) and refits it to the
margin box. Lines alternate direction per facet for efficient plotting; *Outline*
draws facet borders, folded too in 3D.

**Weave Draft** — Draw a textile from a repeatable over/under draft. Warp runs vertically, weft horizontally. Plain, 2/2 Twill, 2/2 Basket and 5-end Satin are built in; Custom rows uses 1 for warp over and 0 for weft over, with | between equal-length rows (up to 16×16). Warp and weft colour sequences use pen-slot:thread-count entries, for example 1:8,2:4,3:8. Pen slots refer to the selected Pen 1–4 controls, not machine pen numbers. Repeat repeats bands, Mirror doubles the end bands, Point turns back without repeating either end band. Underpass clearance removes the lower thread beneath the full crossing band. Parallel lines gives each thread physical width; dense requests reduce parallel lines uniformly, retaining all requested warp and weft threads. Fit to margin only shrinks an oversized cloth; Keep pitch clips it to the margin. Pitch used and Lines used report the actual drawing values. This is drawn textile structure, not loom instructions.

**Loom** — a dense woven mesh: warp (row) and weft (column) threads on a
regular grid; *Density* is the thread spacing in mm, auto-coarsened to the
point budget. *Drape* bends the fabric with low-frequency noise, *Shape noise*
adds finer rumple at its own scale, and *Drift* drags the whole cloth toward an
angle with a ramp across the sheet — all three are shared displacement fields,
so the two thread directions stay woven together. The intact companion of the
Torn modifier.

**Op Tunnel** — op-art perspective tunnel: an (optionally irregular) polygon is
split into wedge sectors from a vanishing point and each sector is striped
parallel to its outer edge with geometrically shrinking spacing — *Edge gap*
sets the stripe period at the rim and a per-sector ratio keeps rim density
uniform even off-center. *Depth %* is the center hole, *Fill step* hatches
every second band solid for the painted look, and *Glitches* punch seeded
rectangular patches where stripes shift half a period inward, flipping the
apparent color. VP X/Y place the vanishing point.
Layer limit reveals stripes from the outside inward. Zero enables the full depth. Pen clearance omits extra fill strokes where the projected band is too narrow. The test uses band geometry before local glitch offsets.

**Woven Ribbon** — a multi-track ribbon woven over and under itself: a seeded
lattice walk (no edge reused; an already-visited point is crossed straight
through, so crossings are always perpendicular) becomes a spine with exact
corner arcs, offset into a center line plus *Offset pairs* parallel tracks. At
every self-crossing the under pass is clipped by the full over-pass width plus
*Gap* — cover-underpasses weaving, so nothing in the output intersects
(validated). *Weave*: Alternate (basket parity), Later over, Earlier over;
*End caps* close the loose ends with nested semicircles. *Fill* Tracks draws
the parallel tracks; Rays replaces them with a perpendicular comb across the
whole ribbon width every *Ray step* along the spine — the teeth fan out on the
outside of every bend like radial-comb lettering — and Square wave draws that
same comb as ONE continuous meander (across, along the edge, back across), the
plotter-friendly version; both keep the under-pass gaps, and *Ray overhang*
lets the teeth stick out beyond the ribbon. *Two-tone comb* cuts every tooth
at the *Split* line (0 = the spine, ±1 = an edge) and draws the two halves on
*Pen* and *Second pen* — for Square wave that is two meanders sharing the
split line, each zigzagging on its own.

**Flow Traces** — circuit-atlas routing: strictly self-avoiding traces walk an
orthogonal grid steered by a flow field — *Flow angle* plus *Swirl* around the
canvas center plus *Wave* (periodic side-urge that turns runs into square-wave
detours) plus *Turn bias*. Every lattice point is used at most once, so nothing
touches or crosses (validated). Corners are exact arcs; ends get terminals
(*Dots* double rings, *Rings*, *Pads*, *None*) with the centerline trimmed
back clear of its own terminal. Sibling of PCB Tracks — that one is octilinear
copper with pads, this one pure orthogonal flow.

**Gull Tracks** — seagull footprint trails on wet sand: seeded walks that steer
themselves back inside the margin box, steps alternating left/right at Straddle
width, each webbed three-toe print turned slightly inward (Toe-in) like the real
bird. Every print is unique — Variation jitters toe angles, lengths, curvatures
and the web attach points per print (0 = identical stamps). Web sag pulls the
webbing toward the heel; Hind toe adds the tiny rear hallux mark. Several nodes
at different Foot sizes reads like a whole flock came through.
Walk reveals footprints along a fixed route. Pause adds resting beats after each group. Alternate feet assigns every second print to another pen.

**Ink Burst** — Direction bias gathers filaments and droplets around a rotating direction. A decalcomania squash print: dense radial filaments around a
blank core void, bent together into suction channels by a coherent noise field
and torn into lens gaps by Breakup; beyond the body, Tendrils launch outward
with long-tail lengths (Reach), curl as they go, and each ends in an ink droplet
drawn as the SAME continuous stroke — stem flows into an inward spiral fill, one
pen-down per tendril. Beads dot the stems, stray blobs spatter the mid ring,
Aspect ovals the burst, Edge roughens the outline. Loves a thick pen.

**Moire Disc** — one disc filled with fine regular structure, built to be
overlapped: Rings, Spiral (one continuous line), Spokes, Hatch, Mesh, Hex / Grid
/ Random packed circles (optionally concentric via Circle rings) or Phyllotaxis.
Pitch is the spacing, Angle rotates the pattern, Disorder morphs order toward
chaos — and content never leaks outside the disc, so overlaps stay clean. Drop
two with Pitch off by 5%, Angle off by 2-5 degrees or centers a few mm apart and
the interference becomes moire; every knob has a value port, so Frame-driven
moire breathes through an animation. *Sector deg* cuts the disc down to a pie slice — every content mode clips to the wedge with clean cut edges, *Sector start* turns the slice and the rim becomes the closed wedge outline (arc + both cut radii); wire the Frame clock into Sector deg and the disc fills up like a pie chart, or butt two complementary sectors with different contents into one two-fill pie.

**Millimeter Paper** — technical millimeter / graph paper: a grid of Fine-step
lines with every Nth line promoted to Medium and every Nth to Major, each level
on its own pen — the classic three-weight look from three colors, or plot the
same pen 2–3 times for real line weight. *Whole major cells* snaps the grid
down to complete major squares centered inside the margin; Border toggles the
frame. Each line draws once at its highest level and lines serpentine for
faster plotting; set a level's *every* to 0 to disable it, untick Fine lines
for a cm-only grid. Wire a Stroke style for dashed engineering grids, or feed
the output through Wave/Lens for distorted graph-paper art.

**River** — meander-migration solver: the river centerline's per-point
curvature is measured with an upstream flow-memory lag and every point migrates
toward the outer bank a little each step — bends grow, wander downstream, and
when a loop folds back on itself the neck is cut and the abandoned arc is left
behind as a closed oxbow lake. All simulated steps stack into one drawing:
*Steps* sets the simulation length, *Draw every* picks the inked intermediate
channels, the final channel and the oxbows draw with their own pens. Migration
is the erosion speed, Flow memory shifts meanders downstream, Channel width is
the neck-cutoff distance, Confinement pulls the river back toward the valley
axis. Wire Steps or Migration from the Frame clock to animate the river
carving itself.

**Video Test Card** — a collection of broadcast and imaging test cards redrawn
as pen-plotter line art: *Philips circle* (the PM5544 composite — 19×14
crosshatch, geometry circle, castellations, colour bar band, multiburst
gratings, staircase and the two station-text boxes), *EIA 1956 resolution*
(converging TVL wedges at the centre and in all four corners, focus circles,
greyscale steps, stripe boxes, overscan border arrows), *Monoscope grid*,
*Convergence crosshatch*, *Convergence dots*, *Siemens star*, *Zone plate* (true
Fresnel spacing — ring radii follow the square root of the index, so every ring
encloses the same area), *Multiburst sweep*, *Colour bars* (the EBU seven over
reversed castellations, a PLUGE wedge and the white/black references),
*Greyscale staircase*, *Overscan frames*, *Focus chart*, *Checkerboard*,
*Line-pair ladder* and *Circle geometry*. A pen cannot lay down grey, so every
tone is hatched: *Tone* and *Ink spacing* set the density and the greyscale
steps ramp their hatch spacing instead of their darkness — the honest
translation of a grey ramp. *Aspect* letterboxes the card into a true 4:3, 16:9
or 1:1 frame, because a test card drawn at the wrong ratio tests nothing.
Colour elements map onto the palette (bars run Gray / Ochre / Sky / Green /
Magenta / Red / Blue, the closest analogues of the EBU order) or collapse onto
one pen. Two knobs turn the instrument back into an image: *CRT warp* barrels or
pincushions the card (pinned at the corners, so it never leaves the sheet) and
*Line jitter* tears each scan line sideways with seeded noise.

**Polyhedron Studio** — polyhedra rendered face by face in 3D. The catalogue is
generated rather than tabulated: the five Platonic solids are exact and every
Archimedean and Catalan form is derived from them by three operators the node
implements — rectify (edge midpoints), truncate (corner cutting) and dual (polar
reciprocal) — so Cuboctahedron is a rectified cube, Rhombicosidodecahedron a
twice-rectified icosahedron and Rhombic triacontahedron the dual of the
icosidodecahedron, all with planar faces. Prisms, antiprisms, pyramids and
bipyramids take any side count; *Geodesic sphere* subdivides an icosahedron 1–4
times onto the sphere. Each face is filled IN ITS OWN PLANE before projection,
so the pattern rides the perspective instead of lying flat on the paper:
*Concentric inset* nests the face into itself (pair it with *Face inset* for the
white channel along every edge), *Face hatch*, *Spiral*, *Nested rings*,
*Centroid fan* and *Dots*. Back faces are culled by their true normal, kept
(*Transparent*) or thinned (*X-ray*); *Even density* divides the fill spacing by
each face's foreshortening so a face seen almost edge-on thins out instead of
collapsing into a solid sliver. *Stellate* raises each face on a pyramid along
its normal — negative dimples it inward — and reshapes the real solid, so it
reaches the Mesh output; *Explode* slides faces apart as a drawing convention
only. Three outputs: Faces, Silhouette (the projected outline as one closed
path, for a heavier pen or a cut line) and Mesh — the rotated, normalised
triangle payload, so Mesh Slice cuts exactly what the screen shows. Rotations
and Stellate are value ports.

**Chain** — interlocking chain links drawn as flat hatched bands with real
hidden-line removal. Each link is a closed ribbon lying in ONE plane, which is
what makes the occlusion exact and cheap: the depth of a plane is a closed-form
solve at any screen point, so where two links cross the one behind is cut away
exactly and the over/under weave falls out of the geometry — there is no weaving
bookkeeping in the node at all. *Element* picks the outline (Circle, Triangle,
Square, Hexagon); *Corner round* is not decoration but a constraint, because the
band is the centreline offset along its own normal and the inner edge folds over
itself wherever the curve turns tighter than the half-width, so the rounding is
clamped above it. *Layout* runs the chain along a line, closes it into a ring, or
follows any paths wired into the **Spine** input. *Alternate tilt* is the
character control: 90° gives a real chain with every second link edge-on, low
values lay them nearly face-on as overlapping ellipses. *Link spin* turns each
element inside its own plane and *Spin / link* adds to that per link; *Offset*
staggers every second link sideways into a zigzag (both accumulate by index — a
constant rotation or shift would only move the whole drawing and vanish in the
centring). Hatch: Chevron, Chevron alternating (herringbone), Rungs, Diagonal,
Cross. *Link size* is a true millimetre measurement — the fit shrinks and never
grows — and *Hatch spacing* is in paper millimetres, so it survives the fit.
At one link the chain parameters hide themselves and the node is simply a
hatched ring or polygon band.
Link sizes repeats a list of scale factors from 0.4 to 1.5 along the chain. For example, try 1 0.7 1.2. Check openings marks a centre when another band covers it in the current view. It needs Hidden lines enabled.

**Circuit** — constructivist circuit compositions: solid blocks in aligned
columns, orthogonal trace bundles between them, and a baseline the picture rests
on. Blocks stack into *Columns* and every block in a column shares its width, so
the stacks read as one structure. Traces leave block edges in bundles of parallel
lines at *Bundle pitch* and turn at right angles — L routes turn once, Z twice —
ending on another block, on the baseline, at the sheet edge, or in a short stub
with a cross-tick. Routing is corridor-checked against the blocks with a
clearance and a route that cannot be found is **dropped rather than drawn
through a block**. *Crossings* either overlap plainly, as in the steel-wire
originals, or cut *Under gaps* into the lower trace. *Frames* adds empty outlined
rectangles as a counterweight to the black mass. A pen cannot lay solid ink, so
block *Fill* is dense hatching (Hatch, Cross, Contour) and *Fill spacing* is in
real paper millimetres — it sets the plotting time more than anything else here.
*Whitespace bias* slides the block cluster sideways and leaves the other side to
the long runs. Compare **Diagram**: that draws numbered nodes and arrowheads on a
ring or grid; this has no arrows and no node identity, and hangs off a baseline.

**Knot Tube** — a closed 3-D knot swept into a tube and drawn as counter-wound
helices with real hidden-line removal, so the far side and everything passing
behind is cut away and the knot reads as solid. The tube is a canal surface —
the boundary of the union of spheres along the spine — which is what makes the
occlusion exact: for an orthographic camera a point is hidden exactly when some
sphere's near surface lies in front of it. *Curve* picks the spine: a p·q torus
knot, the figure-eight knot, a Lissajous knot, or *Tangle*, a seeded sum of
harmonics that is always smooth and always closed, so the Seed shuffles through
endless genuine knots. *Surface* Cross winds a right- and a left-handed helix
over each other — that is where the diamond moiré comes from — with Right and
Left helix, Rings, Cross + rings and Longitudinals as the alternatives. Density
comes from *Strands*, the number of parallel starts, more than from *Turns*.
The radius is a function of arc length, clamped locally under the curvature
radius: past it the tube's own wall folds inside its body and the drawing
dissolves, so a tight bend quietly pinches instead. Strands passing within a
tube diameter of each other are left to fuse, which the union of spheres renders
correctly. *Size* is a true millimetre measurement, shrunk only if it would run
off the sheet. Tip: wire Frame into Yaw for a spinning knot.

**Signature** — the artist's mark for a finished plot: signature text, date and
edition number in the single-stroke font, anchored to a sheet corner so it lands
in the same place on every print. *Layout* runs the three fields together on one
line with the chosen *Separator*, splits the name off on two lines, or stacks all
three; *Edition* formats the copy number as n/N, No. n or n of N. *Font* is the
hand: Plain is the bare font, Italic leans it, and Hand redraws every stroke with
seeded tremor plus per-letter tilt, size and baseline drift, rounding the corners
the way a moving nib does — *Tremor* sets how much, *Seed* picks a different hand,
and the *Rule* (Underline, Box, Brackets) goes through the same hand so a written
mark is not framed by a ruler. *Anchor* places the block against a corner at
*Margin* distance with Nudge X/Y for the last millimetres, or Custom for a free
position. Plot it last on a finer pen.

**Dice Pips** — classic dice faces. *Single* draws one face; *Sequence* reads
values such as `1-6`, `0 2 4 6 8` or `987` and lays them out as a centred grid
that shrinks to fit the sheet. Values 1-6 are the standard die faces, 0 and 7-9
conventional domino-style extensions on the same 3x3 grid. Pips only, or a square,
rounded-square or circular frame on its own pen. *Rings* and *Spiral* fill turn
each pip into a solid plotter dot — set *Fill pitch* to suit the nib.
Custom mode gives you a single editable face. Click to add pips, drag them or type percentages. Check fill reports the fitted diameter and how many fill pitches span it.

**Sand Painting** — a raked dry garden. *Open rake* draws calm parallel furrows;
*Flow around stones* bends them around seeded rocks; *Island rings* lays nested
contours around each stone; *Spiral rake* is one continuous basin; *Mixed garden*
combines flowing furrows with cleared ring islands. The sand is cleared wherever a
stone stands, so the rake never crosses a rock. *Rake spacing* is the physical
distance between grooves and *Detail* the curve sampling — extreme settings coarsen
themselves to hold the point budget. Stone size variation and irregularity turn the
ellipses into real lumps; sand and stones take separate pens.

**Vision Chart** — a plotter-native eye-chart studio: geometrically scaled Landolt C
and equal-arm Tumbling E logMAR charts, Chinese 5-mark and Golovin-Sivtsev layouts,
and a seeded two-pen pseudoisochromatic plate whose hidden number is packed with its
own finer dots so it reads as a figure rather than a smudge. *Distance*, *Top logMAR*
and *Scale* set true optotype size — every row is scaled by the logMAR step and the
outermost stroke lands exactly on the nominal diameter, so the chart is dimensionally
honest; the 2.5 m default suits an A4 sheet and 5 m fills it with the largest rows
only. *Ink pitch* should match the pen. Artistic and educational output — not a
certified medical test.

**Calibration Sheet** — a test sheet for measuring the machine rather than the
pen: a square of exactly *Size* mm with both diagonals, corner registration
crosses, a tick ruler along two edges, and the same square traced *Repeat
passes* times, each pass starting from a different corner and alternating
direction so backlash shows as a doubled line. Measure the sides for step
calibration, the two diagonals against each other for gantry squareness, and
the repeats for backlash. Unlike Test Card this node **never scales to fit** —
a millimetre on the sheet is a millimetre, and a square that does not fit the
canvas is refused with a printed warning instead of quietly shrunk. *Origin
cross* draws an identical cross as the first and last stroke of the file: if
the two do not land on top of each other the machine lost steps during the
plot, which needs *Optimize route* switched off, since a nearest-neighbour sort
sees two identical crosses as zero travel and plots them back to back. The
square is on its own pen, every mark and label on a second.

**BG Fill** — eight full-sheet background fills in one node, picked with *Mode*.
*Drape*: concentric fur-stroke arc bands folded by sharp creases like hanging
fabric. *Magnet*: iron-filing dashes tracing a two-pole field, *Attract* or
*Repel*. *Grain*: dense woodgrain lines that part around voids — seeded blobs,
an optional *Crack*, or whatever is wired. *Scales*: staggered fish-scale rows
as a rain of vertical dashes (lovely with a light pen on dark paper). *Torn*:
fine strokes fanning off a diagonal spine into a wobbly rip lens — wire a path
into Void and IT becomes the rip, rays leaving it *From center* or
*Perpendicular* (open lines ray both sides). *Pleat*: vertical lines pinched
into a diamond pleat grid like folded wallpaper. *Circles*: greedy largest-first
circle packing, tangent at *Gap* 0 for the Apollonian look; *Rings* fills every
circle with concentric rings at *Line pitch*. *Guilloché* tiles banknote plates
(Rosette, Rings, Fan, Weave or Spiral) across the sheet. Motif size, Overlap and
Fill control the field; Accent assigns curves to a second pen, including Spiral.
At high density, sampling and lattice spacing adjust evenly across the whole
sheet to stay within the point budget. Growth appears for the ring-based plate
styles, where it changes the radial step between copies. The Void input works in every mode
with Negative Space semantics: closed interiors cut out, and every wired line —
open or closed — carves a *Void clearance* band, so a Ribbon clears its own
channel; in Grain the flow also bends around wired shapes like riverbanks.
*Line pitch* is the master density. Tip: two BG Fills on different pens with
different modes make an instant layered backdrop.

**Tick Grid** — a lattice of small marks where every grid intersection makes
its own decision. The sheet is divided into *Cell* mm squares; for each lattice
node a seeded coin roll (from *Seed*) places or withholds one short tick, so the
whole surface sits anywhere between an orderly matrix and a sparse constellation
— *Density* picks that point. Each mark is turned *Angle* ± *Scatter* degrees,
shifted off its node by up to half a cell × *Jitter*, stretched to *Length* % of
the cell ± *Length variation* %, and bowed into a single soft arc by *Bend*. A
share of *Accent* % of the marks is drawn in a second pen without changing
their geometry. The lattice never
truncates the sheet mid-way: if the full drawing would exceed the plotter's
point budget, cells grow silently larger instead, so every sheet stays whole.
Marks are clipped at the sheet edge. Tip: Angle 90° with low Scatter gives
leaning columns; Cell 4–6 mm reads as dense texture, 12 mm and up as a
starfield. 

**Guilloché** — the fine-line plates of banknotes: a whole family of seeded,
near-identical curves drawn on one sheet. *Mode* picks the construction: Rosette
rotates one wavy ring through the sheet, Rings marches a serrated circle inward
(seal-like), Fan radiates from an off-centre point, Weave turns the ring family
into a woven lattice and Spiral sweeps it into a rosette turn. *Waves* is the
lobe count, *Copies* the family size, *Amplitude* the wave depth and *Growth*
the radial step between successive copies in Rosette, Rings and Weave; Growth
is hidden for Fan and Spiral. *Jitter* adds the seeded hand-cut
wobble that separates these sheets from machined engraving; *Angle* rotates the
family. *Accent* % of the family draws in a second pen, like the faint underlayer
beneath a dark plate. The family centres on the sheet inside *Margin* and clips
at the paper edge into open arcs, discarding off-page curves without adding
border lines. Accent also applies to the single Spiral curve. Over the point
budget it thins sampling rather than cutting
the drawing, so exports stay complete. Tip: Waves 60–160 with low Amplitude and
steady Growth reads as security printing; raise Jitter above 0.5 for a looser,
hand-drawn rosette. Export SVG or G-code, or chain into Brush or Warp downstream.

## Modifiers (93)

**Thermal Text** — adds text in the Epson TM-T88V's own Font A or Font B to a
receipt. Wire an image into *Image*, select Thermal Text's output, then use
**PRINT RECEIPT** or **DOWNLOAD RECEIPT FILE**. Leave the input unwired for a
text-only receipt. *Place* chooses Before or After the image; *Align* chooses
Left, Center or Right. Width and Height independently scale 1–8×. Bold,
Underline and Reverse can be combined. Choose any of the printer's 42 fixed
character pages and 18 international sets; enter exact glyph bytes in hex when
a page lacks Unicode conversion. In *Text*, `|` starts a new line. Up to eight
Thermal Text nodes can be chained for multiple blocks. Epson text prints on
paper, so the Muusia canvas and SVG/G-code exports show only the image. Example:
**Test Card** (*Card → Thermal receipt*) → **Thermal Text** (*Text → MUUSIA*,
*Place → Before*, *Align → Center*, *Width/Height → 2×*, *Bold → On*) → select
Thermal Text → **PRINT RECEIPT**. The image and text travel in one job and the
paper cuts once at the end.

**Colour Neighbours** — assigns a chosen palette of two to six pens to
closed input shapes. Touch distance mm treats shared borders, corners,
overlaps and nearby edges as neighbours. The deterministic assignment tries
to give neighbours different pens while preserving every input coordinate,
path order and open path's original pen. Colored is the drawing; Conflicts
marks unresolved same-pen neighbours when the palette is too small or the
colouring search cannot avoid them. Duplicate pen choices reduce the effective
palette. Inputs over 2200 closed regions or 50000 vertices pass through whole
to avoid partially coloured drawings. Wire Adaptive Grid Cells or other closed
regions into Regions. Help: Four inks and Shared colour grid.

**Drip** — grows falling ink marks from an incoming path drawing. Open strokes
can drip along their entire length. For closed shapes, *Facing flow* uses only
the edges whose outward side points along *Flow direction*; *All edges* removes
that restriction. Round makes narrow-necked, bulb-ended open contours;
Pointed tapers to a sharp end; Thread draws one centreline per drip. *Drop fill*
adds Cross hatch inside Round or Pointed contours. Hatch spacing and Angle set
two perpendicular line passes; Hatch inset draws them back from the outline.
Separate hatch pen assigns the fill its own pen, while the source and outlines
retain their original pen. Thread has no enclosed area and ignores fill.
Spacing, Density, Length, Length variation, Width, Sway and Seed control the rhythm.
Keep source determines whether Result includes the original paths. Drips is a
second output containing just the added marks, useful for a different pen or
further effects. Clip drips to margin bounds only the new marks; it does not
move or trim the source drawing. Original pen layers are inherited. Excessive
requests return empty whole, without a partial run. Existing saved patches
default to no fill. Help: Cross-hatched drops, Flowing ink line and Melting
outline.

**Barbed Wire** — turns every incoming line into plotter paths shaped like
barbed wire. *Star barbs* draws a twisted double strand with straight crossed
spikes and small wire knots; *Spikes per side* controls the number of arms.
*Twisted pair* draws two crossing strands and paired hooks;
*Alternating thorns* uses one strand with sharp hooks; *Razor blades* adds
pointed closed blades. *Barb spacing*, *Barb length*, *Barb lean* and *Barb sides*
set the pattern. Both double-strand modes expose *Strand gap* and *Twist pitch*; Razor
blades exposes *Blade width*. *Variation* and *Seed* loosen the regularity.
The source pen is inherited unless *Inherit source pens* is off. Open and
closed input paths work; twists wrap around closed loops without a seam.
*Clip to paper* cuts barbs at the selected margin. Very dense input is evenly
thinned to keep the drawing bounded. Help includes Barbed Wire · Four strands.
Turn limit skips ornaments at tight bends without moving subsequent marks. Preview reach shows the extent of the motifs as a guide. Neither guide strokes nor their outlines appear in exports.

**Wind** — bends paths in the selected wind direction. *Wind direction* uses
page angles: 0° blows right, 90° down. *Position X/Y %* places the wind source
on the page (shown by an arrow guide); wind starts there and *Wind width mm*
sets how far its influence reaches to either side. Move the source to the
opposite side when reversing direction. *Turbulence* adds smooth, deterministic
gusts; *Gust size mm* controls their scale and *Seed* changes the pattern.
*Wind force* increases the push, *Bendability* makes paths yield more readily,
and *Stiffness* resists the bend. Wind pushes across each path rather than
stretching it along itself. Open lines hold *Both ends* by default; *Start only*
releases the far end and *End only* releases the start. *Closed shapes* defaults
to *Windward edge*: a narrow upwind strip stays anchored while the leeward side
bulges with the wind. *Single anchor* holds one windward point instead, and
*Off* passes closed paths through unchanged. Loops stay closed without a doubled
seam point. Pens and path metadata are preserved. Help includes Wind · Anchored loop
and Wind · Free tips.

**Plot Prepare** — One preparation stage for culling short paths, simplifying, joining ends and sorting travel. The built-in node reuses Muusia Cull, Simplify, Join Ends and Travel Sort. Groups above 600 paths skip the quadratic join stage. Joins are always same-pen, never cross explicit groups; when Preserve direction is on joins and reversals are disabled. Scope chooses the whole pen set or separate explicit path.group groups. Simplify only open paths so a closed contour cannot collapse to two vertices. All operations default off except pen grouping / travel sorting; no duplicate-removal claim is made. Before / After lifts are path count minus one and Travel saved measures straight pen-up travel from page origin in mm, excluding machine start/end macros and physical pen changes. A negative saving is possible because shortening, grouping or sorting changes path endpoints. Outputs are analysis, not machine time estimates. Tutorial: Weave, build and prepare.

**Continuous Fill** — Fill closed even-odd regions with continuous routes on a sampled lattice. Tree walk draws one closed, retraced depth-first walk per connected lattice component; every tree edge is drawn twice, so ink can build up. Pitch is the lattice spacing, not uniform hatch spacing. Scan rows makes boustrophedon runs and only joins neighbouring runs when the complete connector lies inside the region. Holes and detached islands may need extra routes. Output Route count and Lifts describe the actual result; there is no universal one-line guarantee. Angle rotates the lattice, not the source. Region borders are tested exactly along connectors; very thin areas between lattice centres can be missed. The lattice coarsens uniformly above 18k samples. No outside shortcut and no cross-pen join is introduced. Source is not included. Tutorial: Weave, build and prepare.

**Fragment Layout** — Rearrange existing fragments without losing their internal contours. Group by explicit path.group identifiers, closed-outline containment, or individual paths. Containment assigns a path only when all its vertices and edge samples lie in an outer outline; crossing fragments stay separate. Explicit groups are the reliable option for overlapping illustrations. Row shelves and Columns use physical gap; Radial places groups on separated concentric rings. Sort by bounding area, total path length, direction or original order. Keep size leaves geometry at original millimetres and reports overflow; Fit page uniformly shrinks the complete arrangement when needed. Blend 0 preserves original coordinates, Blend 100 completes the layout; intermediate positions may overlap. Pen layers, path direction and extra point components are preserved. Tutorial: Weave, build and prepare.

**Marbling** — displace any incoming drawing as ink on water. Drop is radial,
Rake pulls one soft current, Comb repeats across parallel tines, and Swirl rotates
around a soft centre. Direction, Radius, Pull, Tine spacing and Strength shape the
field; Phase cycles the force and accepts animation wires. Strength 0 passes the
source through exactly. The first version uses parameter-driven repeatable gestures,
without mouse-stroke recording. Sparse paths are resampled; dense sources coarsen
sampling uniformly. Source caps 20k paths / 120k points. Pens and closed paths stay
with the drawing. No fit/crop: displaced ink may leave the page; use Crop or Test
crop when appropriate. Help: Combed grid.

**Path Bend** — Drawing + Spine: map a complete drawing along one selected
polyline, with source X becoming spine distance and Y becoming transverse offset.
Vertical swaps source axes. Fit to spine stretches the longitudinal dimension;
Actual length keeps source millimetres. Width, Normal offset, Start and Reverse
control placement. Closed spines can wrap; open spines extrapolate their endpoint
tangents. Vertex tangents interpolate continuously through the joins; consecutive
duplicate spine vertices are removed. Sparse drawing paths
resample before deformation; dense sources coarsen sampling uniformly. Source caps
20k paths / 120k points. Pens and closed paths survive. Sharp spine corners can fold
wide artwork; no automatic crop/refit. Help: Curved grid ribbon.

**Seamless Tile** — wrap arbitrary line art across a periodic rectangular unit.
Straight uses one cell, Half drop uses a two-column unit, and Mirror uses a 2×2
reflected unit so the exported rectangle repeats correctly. Fit motif scales the
source to a cell; Actual mm retains its physical size before Scale. Shift moves the
motif through the seam. Single unit is true size, centred on the page; 3×3 preview
shrinks the whole repeat only when needed to fit Preview margin. Export Single unit
as the repeat master. Clipped closed contours become open fragments without new
border strokes. Source caps 12k paths / 120k points; oversized clip work/output is
rejected whole (1M segment clips / 118k points). Switch to Single unit or simplify the input. Help: Mirrored repeat.

**Mesh Render** — Mesh + Style into Drawing, plus normalized Mesh pass-through.
Wire a mesh source, load a local binary/ASCII STL (up to 120k triangles), or start
with Sphere / Cube. One camera renders visible world-axis contours, silhouette,
normal creases and light-driven cross-hatching. Light-space depth tests provide
self-shadow, while mesh projection onto the base plane gives a floor shadow hidden
behind the object. Shadow can use its own pen. Illustration, Contours, Hatch and
Edges hide irrelevant controls. View angle, Elevation and Perspective share a fixed
bounding-sphere Size; moving the light does not refit the object. Raster detail
uniformly coarsens for dense meshes; thin features may disappear. Margin clips the
render and long floor shadows. Dense output coarsens the whole raster/Style rather
than dropping source components. Output is 2D plotting geometry, not machine Z.
Help: Crystal illustration.

**Line Drape** — generate parallel pen lines bent by any text or drawing wired
into *Shape*. The source is a mask and is not drawn. *Orientation °* sets the
background direction; *Bend angle °* sets the relative direction inside the mask.
*Strength %* blends the fields, *Softness mm* smooths their boundary and *Shift mm*
slides one field against the other. *Line pitch mm* is the perpendicular spacing
outside the shape; fold transitions can crowd more tightly. *Phase mm* shifts
levels and accepts animation wires. *Fill closed shapes* uses even-odd interiors
per pen, preserving holes; open paths use *Stroke width mm* in either setting.
Turn Fill off to thicken every path, including closed strokes. Empty Shape gives
a straight field. *Pens* cycles whole levels from Pen. *Detail mm* requests the
mask raster resolution: thin features may disappear. Dense jobs uniformly
coarsen Detail or Pitch; no page-prefix truncation. Input cap: 120k points / 30k
paths; output cap: 118k points. All output clips to Margin. Use Lettering with
Depth 0 / Outline for filled text, Text with a thicker Stroke width for single
strokes, or any shape source. Style is applied last. Help: Line Drape · Folded type
and Line Drape · Angled shape.


**2D to 3D** — five ways to turn paths or an image into a real 3D surface.
Connect vector geometry to *2D paths*. Mode *Inflate* swells closed outlines
using a relaxed interior field; *Roundness* controls the profile and *Back
surface* selects Inflated or Flat. Mode *Extrude* makes flat caps connected by
vertical walls. *Path interpretation* Auto selects Stroked paths for open or dense linework,
including Type Studio. Stroked paths gives every trajectory a *Stroke width mm*
and sweeps rounded (Inflate) or rectangular (Extrude) strips. Closed glyph loops
stay hollow; overlapping strips remain separate solids. Surface detail refines
extra strip samples, while letter corners remain fixed. Choose Stroked paths
explicitly to keep that interpretation while changing the upstream drawing.
Closed outlines keeps the original filled-region approach: ignore open strokes,
use even-odd fill (nested contours make holes, overlaps alternate) and sample
boundaries at Surface detail;
gaps narrower than a few cells may disappear. At zero depth or below mesh
precision these two modes give an open flat sheet. Mode *Tubes* wraps open or
closed strokes in round tubes: *Diameter mm* and *Tube step mm* refer to the
source drawing before normalization, *Tube sides* controls the cross-section,
and *Cap open ends* closes open strokes. Closed paths loop without caps.
Normal letter corners are retained even when Tube step is larger than a
small character. For dense text, try 0.5–1 mm Diameter; 6 mm can cover the gaps.
Intersecting tubes remain separate surfaces; there is no Boolean union, and
tight bends/crossings may self-intersect. Diameters below mesh precision are
refused. Mode *Ink height* deposits a Gaussian footprint along vector strokes:
*Ink width mm* sets its source-space width, *Ink buildup* increases accumulation
at dense overlaps. Density is integrated along arc length, independent of
source point spacing; it is not pen pressure. The ink grid refines automatically for thin footprints within a fixed
cell budget; sub-cell footprints still broaden for stable sampling. Mode *Depth map* needs no paths: choose *Depth source* Image
file, then *Choose image…* to load grayscale or color pixels. Light is high by
default; *Dark is high* reverses it. Alpha becomes white. The image retains its
aspect ratio, is sampled at up to 160 pixels on the long side, and its pixels
are frozen into saved patches. Wave study supplies an immediate built-in
relief without a file. View angle 0/elevation 90 preserves image orientation.
Ink height and Depth map share a closed flat underside with *Base %*, *Height
curve* (tonal exponent), and *Smooth passes*; at depth zero only the base remains.
*Depth %* and Base % refer to the source's longest XY dimension. Only controls
relevant to the selected mode are shown; unused saved values survive switching.
Sources accept up to 120000 points / 30000 paths. Tube and strip
tessellation reserves corner rings and caps for the complete source, then adapts
extra samples to the 120000-triangle limit. Small closed marks narrower than
Stroke width become compact solid stamps, avoiding inverted thick loops. Under
heavy load, stroke curves adapt their approximation with maximum deviation of
one eighth of the physical stroke width. Overloaded Tubes uses this fallback
with its Diameter, sides and cap setting; normal tube geometry is unchanged.
Every mark and curve receives its own allocation. Tiny stamps are faceted;
there is no Boolean union. Minimum required complete geometry must fit;
widths below mesh precision are refused. Closed outlines can reduce effective
detail on complex regions, and ink integration also has a fixed work budget. *Drawing* Surface grid joins lattice lines (tube rings/rails in Tubes);
*Grid every Nth* thins them. Mesh edges includes triangles; Silhouette draws
the visible contour. *Hidden-line removal* uses face culling and a conservative
raster depth buffer; dense previews are thinned with a fixed pattern. *View
angle/elevation*, *Preview size mm*, *Margin*, *Pen* and Style affect only
projected pen paths, uniformly fitted to paper. The separate Silhouette output
uses the same camera and placement. Orange *Mesh* (third output, index 2) is a
normalized triangle mesh capped at 120000 triangles: wire it to **3D Spikes**
Surface with Body Wired mesh, or to **Mesh Slice** Mesh input. Those nodes choose
their own size and view. Everything is deterministic without a seed. Fine dashed
styles may coarsen gaps and simplify strokes to bound the point count. The saved
node key stays `inflate3d`; older Inflate patches preserve their exact geometry.
Help includes three Inflate examples and four mode tutorials.

**Stripe Discs** — op-art rotated discs after Bridget Riley: a field of
stripes is cut by circles, and inside each circle the field is rotated about
the circle's centre while outside it runs on untouched, so the stripes twist
through round lenses and meet the rim point-exactly (segment/circle
intersections are solved analytically; collinear points are dropped so
straight stripes stay 2-point lines). With nothing wired the node draws its
own stripes (*Stripe spacing*, *Stripe angle*); wire any lines into the
optional *Field* input to twist those instead — hatch, text, a map. *Layout*
Grid (*Columns* × *Rows*, *Jitter*) or Random (*Count*, *Radius variation*, no
overlap); *Radius*. *Rotation* modulates the disc angles: Progressive steps by
*Angle step* disc by disc, Rows / Columns per row or column, Alternate flips ±
step, Random and Noise are seeded; *Angle* is the base — wire Frame into it to
spin every disc. *Gap* parts the rotated content from the rim, *Rim* draws the
circle, *Disc pen* recolours the twisted content. Overlay shows the discs and
the margin box.
Lock disc phase aligns built-in stripes relative to each disc centre. One turn of Disc phase moves the stripes by one spacing. Wired drawings retain their own geometry. Check tips marks short chords in the preview.

**Fray** — loose threads fraying off the source line, like yarn ends pulled
out of an embroidered outline: strands leave the path at *Spacing* intervals
(*Spacing jitter*), head Outward — or Left / Right / Both / Alternate for open
lines — within *Spread* of the normal, wave with *Wave amp* / *Wave length*,
*Wander* off course and lean toward the *Drift angle* by *Drift*; lengths
scatter by *Length variation* (most short, a few long) and stop at *Margin*
when *Clip to margin* is on. Along the way *Hitches* tie small self-crossing
loops and *Beads* hang tiny rings; every thread ends in a Coil (loose
overlapping loops), a Ring, a Knot (tight tangle), a Mix, or None (frayed tip)
at *Coil size* ± *Coil variation*. Each thread is ONE continuous stroke from
root to coil end. *Avoid source* keeps threads, beads and coils off the
interior of closed shapes. *Crossings* None makes the whole result
crossing-free: coils turn into inward spirals, hitches vanish, beads move
beside the thread, and threads steer around or stop at other threads and the
source (spatial-hash segment test). *First pen* + *Pens used* picks a seeded
colour per thread; *Inherit source pens* uses the root path's pen. *Keep
source* passes the input through.

**Ray Fill** — fills every closed shape with straight rays that fan out from a
centre and are clipped to the shape by even-odd rules, so nested shapes act as
holes. *Centres* Per shape gives each shape its own centre by *Placement*:
Centroid (starburst), Random inside (off-centre burst), Edge (a fan from the
outline) or Outside (sweeping near-parallel chords through the shape) — Mix
lets each shape draw its own kind for the varied look of a hand-filled map.
Shared scatters *Centres count* seeded centres over the margin box
(best-candidate spread); Nearest centre fills each shape only from the centre
closest to it, All centres lets every centre radiate through the whole sheet
so one burst spills across many shapes. *Spacing at rim* sets the ray gap at
the far edge — rays converge toward the core exactly like a real pen
starburst; *Core gap* opens a hole there instead of an ink pool. *Fill
fraction* fills only a seeded share of the shapes. *Jitter* wobbles ray angles,
*Min length* drops slivers, *Alternate direction* plots rays as a zigzag (off =
every ray drawn from the core outward). *Keep outlines* passes the shapes
through, *Inherit shape pens* colours the rays with each shape's pen.

**Mosaic** — mosaic tiling of the sheet with an optional figure. Wire closed
shapes into *Shape* and they are laid in **opus vermiculatum** (*Figure style*
Contour rows: tile rows following the outline inward, cut at *Tile* × *Aspect*
and staggered; rows from the outer edge and from holes collide in the middle
into the irregular core tiles of a real mosaic), as a clipped **Grid**, as a
**Fan** of polar rings and sectors about the figure centre, or left blank
(**None**: one outlined tile). The ground is **opus regulatum**, a square grid
snapped so whole rows fill the margin box (*Grid fit*), clipped to a grout
gap around the figure and continuing inside holes; the outermost *Border
rows* take *Outer row pen* and *Inner row pen*. With nothing wired the sheet
still fills with grid and border. Everything comes from one tile-id field: a
fine raster (*Field cell*, 0 = Tile/8) gets a tile id per cell — nearest-
outline distance and arc-length for the figure, grid cell for the ground —
and tiles are the id boundaries. *Render* Tiles draws every tile as a closed
outline shrunk by *Grout*/2 so the grout shows on paper; Seams draws every
boundary once (lightest plot); Both draws both. *Smooth* rounds the raster
boundaries (Chaikin passes), *Min tile* drops slivers, *Irregularity*
jitters cuts, row edges and grid lines with the *Seed* for a hand-cut look.
Pens: Figure, Ground, Outer row, Inner row. Ground None leaves only the
figure.

**Zigzag Path** — redraws every input path as a patterned stroke following
the original line. Mode: *Zigzag* (sharp triangle wave, apex points inserted
analytically so corners stay exact), *Sine* (smooth wave) or *Coil* (dense
serpentine — perpendicular runs joined by rounded U-turns, pitch = half the
Wavelength). *Amplitude* is the half-width; *Vary amp* and *Vary wavelength*
drift the pattern smoothly over the *Vary length* scale via seeded noise —
hand movement, not per-vertex jitter. *Fade mm* ramps open strokes smoothly
in and out at both ends (in Coil the runs shrink toward the tips); closed
paths snap to whole periods and the drift wraps seamlessly. Each path keeps
its own pen.

**Apply Style** — applies a Stroke style to existing paths.

**Wave** — Deform incoming paths with Along path waves, circular Radial waves or multi-source Interference. The original mode follows each path independently. The new modes share a canvas-space field: wire marker centres to Wave sources or use the fallback centre/pair. Wavelength is in paper mm; Phase degrees moves the field, Decay attenuates distance, and Displacement angle controls the common direction. No automatic fit or crop: leave room for the amplitude. The new field amplitude is the average of source waves. Supplied closed paths contribute vertex-average centres, open paths their first point (24 maximum); a wired input replaces the fallback centre or pair. Phase degrees is separate from the legacy Phase radians. All incoming paths keep their pens. No refit or crop. Help: Two-source interference.

**Squiggle** — replaces each line with a waveform travelling along it in the
path's own frame. *Loops* draws overlapping pen coils (trochoid — loops appear
when Amplitude × 2π exceeds Period); *Sine*, *Triangle* and *Square* are classic
waves; *Seismic* is seeded noise bursts between calm stretches; *Glitch* holds
quantized offset steps that jump every period. On closed paths the period snaps
so whole cycles fit and the seam stays continuous. Compare Zigzag's Spine input:
that draws wave rows around a path — this rewrites the line itself.
Rhythm repeats signed heights from −1 to 1, each lasting one Period. Animate Rhythm phase to shift the sequence. Use Paper X or Paper Y to align waves across paths. Seismic and Glitch retain their own timing.

**Jitter** — per-point random displacement (densifies first).

**Rotate** — rotates content around a point.

**Glitch** — segment displacement/slicing artifacts.
Protect a circle in millimetres and position it as a percentage of the sheet. Segments touching the circle keep both endpoints. Strokes crossing it survive Drop strokes. Show dropped strokes adds preview guides only. Check the paper edges after large displacements.

**Offset** — parallel copies at a distance, with *Clean corners* cusp removal.

**Symmetry** — mirror/radial kaleidoscope repetition.

**Smooth** — smooths paths in two modes. *Relax* runs an arc-length moving average (Radius mm) over the line — visible on typical densely sampled geometry; endpoints stay pinned and closed paths wrap. *Round corners* is classic Chaikin corner-cutting for sparse polylines like Random Lines or Delaunay edges.

**Magnet** — attracts/repels points within a radius (guide overlay).
Turn on Second pole or wire a drawing to Pole 2. Its first point overrides the manual position. Negative strength attracts. Show neutral samples marks approximate cancellation, and the readout measures sampled points after deformation.

**Trim/Extend** — shortens or lengthens path ends.

**Bridges** — connects points of the input with bridge lines. Points from *Path centers* (Polka Dots / Phyllotaxis circles become nodes), *Vertices* (resampled at a spacing) or *Endpoints*; rules *k-nearest*, *Within distance*, *Chain* (one continuous nearest-neighbour stroke, split at long jumps), *Source order* (connects points in the order their paths arrive — Merge input order, so Single Markers join exactly as wired; *Trim ends* gives separated segments and *Close loop* returns to the first point, unless *Max bridge* has split the run), *Hull (outline)* (a closed convex outline around all the points — no interior lines, interior points excluded) or *Delaunay* edges. *Trim ends* stops each bridge short of its points so lines never pierce the dots.

**Join Ends** — connects nearby path endpoints into longer polylines
(distance × angle scoring, rounds of batch pairing, optional same-pen-only).
Run before export to reduce pen lifts.

**Simplify** — removes points within a tolerance (Douglas-Peucker-style).

**Lens** — original Bulge/pinch, plus Twist and Vortex. Twist angle turns the
interior with radial Falloff; Vortex winds more tightly toward the centre. Angle 0
passes the source through exactly; exterior geometry stays fixed. New modes
resample sparse paths and uniformly coarsen dense ones. Wire Frame to Twist angle
for animation. Centre coordinates hide when Use canvas centre is on; mode-only
controls hide and are ignored. No automatic fit/crop. Help: Vortex.

**Warp** — Warp a drawing with four corner offsets, a smooth Grid lattice or piecewise bilinear Cell interpolation. Cell interpolation keeps horizontal and vertical runs straight inside each coarse cell and bends them at the shared edges. Prevent folds uniformly reduces displacement until every cell has positive corner Jacobians. Cell phase drives repeatable continuous lattice motion; edges stay fixed. The two original modes keep their original output. Cell interpolation inserts exact source crossings at coarse grid boundaries. Prevent folds scales all displacement vectors together until every cell corner has positive Jacobian. It preserves cell orientation, not arbitrary source-path simplicity. Dashed overlay is the undeformed reference cage. Help: Piecewise woven grid.

**Mirror** — reflection orbits around a movable centre: left-right, up-down,
quad (4), or full 8-way D4 (cardinal + diagonal). Axes shown as guides. Mirrored
copies honestly reverse stroke direction.

**Move / Scale** — translate + scale (X/Y separable) around content centre, canvas
centre, or a custom point. *Motion* Off keeps the original static transform;
Sway moves back and forth, Orbit follows an ellipse, and Breathe animates scale
only. *Time source* Timeline follows ANIMATE / Play without a Frame wire.
*Travel X/Y ±mm* are amplitudes around the static Move offsets, so 2 mm means
4 mm total travel. *Scale swing ±%* multiplies both base scales, retaining their
X/Y ratio. *Cycles* is the integer loop count per sequence; *Phase °* offsets the
motion. Manual ignores the timeline: scrub Phase, or wire Frame's rot ° to it.
The final frame is one step before the first, avoiding a duplicated endpoint.
The chosen phase is also shown without a multi-frame timeline. Centre-travel
guides are preview-only. No automatic clipping or fitting is applied, so leave
room for the full motion. For moving moire, Merge a stationary Moire Disc with
another through Move / Scale: try Orbit, X 3 mm, Y 1.5 mm and Scale swing 0.
Two animated copies with Phase 0 / 180 give counter-motion. Help contains both
*Moire orbit* and *Moire counter-motion* examples.

**Fit to Canvas** — scales and centres content into the margins: contain, stretch,
fit-width or fit-height. The "fix my composition" node.

**Shuffle Seams** — moves the start point of every closed path so pen-down
seams stop lining up: concentric Rings fills otherwise plot a visible seam
column where every circle starts and ends. *Golden spiral* steps each seam by
the golden angle so no two ever align (the right choice for nested rings and
needs no seed), *Random* scatters them with the *Seed*, *Fixed step* rotates
each successive path by *Step* degrees. The cut lands at an exact arc-length
position — a new point is interpolated, z plunge values included — so the
geometry is untouched, only the draw order around the loop changes. *Overlap*
makes each path run past its seam by that many millimetres and emits it as an
open path, hiding the pen dot under fresh ink (0 keeps paths closed; try
0.8–1.5 mm for gel pens on dark paper). Open paths pass through untouched.

**Reverse** — flips path direction: all, every 2nd (manual boustrophedon), or
random. Because direction is data.

**Skew** — X/Y shear in degrees (italicise Text, axonometry from Grid).

**Align** — snaps the content bounding box left/centre/right and top/middle/bottom
within margins.

**Crop** — clips to a rectangle (keep inside or outside), with bisection-accurate
boundary points; fully-inside closed paths stay closed. Guide overlay.

**Eraser** — erases a region: everything inside the zone (rectangle or circle,
dashed guide when selected) is removed and crossing paths are cut cleanly at
the border. *Invert* keeps only the inside instead — a circular or rectangular
crop for any geometry. *Gap* grows (+) or shrinks (−) the erased area from its
edge, so a positive gap leaves breathing room at the cut. Closed paths that get
cut reopen as arcs.

**Explosion** — rigid per-shape translation preserving Brush Z on each stroke. Blast from a
point (*Outward/Inward* with distance falloffs) or *Directional* at a fixed angle;
effect limited to a circle or rectangle zone, and in rectangle mode movement can be
constrained to the horizontal or vertical axis only. Jitter + angular spread keep it
organic. Guide overlay with arrows.

**Fresnel Lens** — lens refraction that resets per concentric zone, exactly like a
real Fresnel lens: within each groove the radial mapping is monotonic (no folds),
and the groove boundaries produce the characteristic concentric shear
discontinuities. Circular or linear (sheet-lens) mode, groove pitch, smooth-lens or
prism profile, edge falloff; overlay shows the lens and a few grooves.

**Smear** — pixel-stretch for lines inside a rectangular zone (guide overlay). *Vertical* / *Horizontal* replace zone content with straight axis-aligned streaks at the boundary crossings (sign follows travel direction; Streak length 0 runs to the far edge). *Free (bridge)* instead joins each path's entry and exit with one straight chord, so the line continues unbroken through the zone. *From edge* picks which zone edge feeds the effect — e.g. Right continues only right-edge crossings seamlessly along their own tangents while other edges are simply cut. Compare Stretch: that remaps geometry, this replaces it.
Edge taper shortens streaks near corners. With Free (bridge) and All edges, Bridge limit marks spans over the threshold in the preview. Zero disables the check.

**Stretch** — monotonic band remap: geometry entering the band stretches uniformly
along it and everything beyond shifts by the amount — no folds, straight smears.
Directional or vanishing-point perspective mode; edge falloff shapes; per-path
jitter. The pixel-smear effect, done right. Guide overlay.

**Tangle Zone** — melts geometry into wandering tangle inside a zone, anchored at
the zone edge (guide overlay).
Unwind clears the edges first and restores the original at 100%. Compare crossings counts proper intersections, excluding shared endpoints and collinear segments. Simplify very dense input if the comparison reaches its limit.

**Scatter** — breaks paths into displaced fragments.

**Pen Cycle** — assigns pens to whole paths in rotation.

**Set Pen** — recolors the input onto another pen. *All* moves everything to the target pen; *Single* remaps only one source pen and leaves the rest untouched — handy for swapping a single color in a multi-pen patch.

**Direction Passes** — separates any incoming path drawing into horizontal,
vertical and other runs for a tool rotated manually between two jobs. Joined
paths and closed rectangles are split at direction changes; every directed
segment keeps its position, size, pen and optional point depth. Closed-loop
seams are joined within the same direction. *Angle tolerance °* (default 0.1)
accepts near-axis segments without straightening them; diagonal and curved
portions outside that tolerance stay in *Other*. *Preview* changes only the
first output; the Horizontal, Vertical and Other ports always carry their full
passes. A marker on a split path is retained once.
The selected node's **Direction passes** pane offers individual G-code files
or one ZIP with `01-horizontal.gcode`, `02-vertical.gcode`, optional
`03-other.gcode`, instructions and a manifest. Empty passes have no file.
Run Horizontal, raise and turn the tool 90° about its centre, then run Vertical
with the same paper placement and machine origin. No tip layout is modelled.
Route optimization applies independently within each file; per-stroke automatic
brush rotation is disabled. Origin, Flip Y, lift, feeds, pen changes and profile
start/end commands remain active. **Test crop passes 1:1** clips both passes to
the same sample and margin. External SVG profiles can select a Preview direction
and use ordinary SVG export. The Help example *Grid islands* is a starting graph.

**Travel Stop** — inserts a pause or pen-change after a set distance of drawing, for
wearing/refilling media (chalk, charcoal, dip/fountain pens). Every N mm of drawn
length it tags the next path so the G-code lifts and pauses (M0) with your message
("Advance chalk / refill"), or treats it as a pen change. Unlike the machine
profile's Maintenance pause (which is fixed per machine), this lives in the graph and
travels with the patch. Place it LAST and keep route optimize off so the distance
spacing stays accurate.

**Chop** — cuts paths into arc-length pieces (length ± variation, optional physical
gap) and deals the pieces across 1–6 pens, cycling or randomly. Multi-colour within
a single stroke.

**Mycelium Fill** — Field bends strands independently of the network. Nutrients takes a second drawing that swells nearby strands. Growth reveals each path progressively. Grows organic flesh along a line network: parallel strands follow each input line and the width swells near junctions (3+ path ends meeting, or crossings between paths), so joints read thicker — a slime-mould look on a Voronoi or Network input. Strands invading a neighbouring strut's territory are cut, except near junctions where they merge; *Waviness* adds hyphal wobble, *Taper* thins open ends.

**Line Shadows** — fill wired closed regions with parallel pen lines and fan
1–12 projected copies around their shared bounding-box Bottom/Top/Left/Right
hinge. Line angle and source Line spacing define the hatch; Fan angle spans
0 to ±80° across the Layers. Foreshorten compresses the projected height;
turning it off makes pure sheared planes. Shift / layer slides copies along the
hinge. Even-odd filling preserves holes independently of pen and contour winding;
open source paths are ignored. Draw outlines adds each projected contour. Single
pen makes dark overlapping shadows; Cycle pens uses Pens used consecutive slots
starting at First pen. Fit to margin centres the entire stack and shrinks it only
if oversized; Keep coordinates neither fits nor clips. Spacing used mm reports
source spacing before projection/fit; Fit scale % reports uniform final scale.
The active-edge sweep coarsens spacing for the whole drawing to stay within
118k output points, never truncating later regions or planes. More than 24k
source contour points, or outlines alone over budget, produce an empty result.
Guides show the common hinge and optional fit region. Try Container with Draw
region on, or filled Lettering O. Frame may drive Fan angle or Shift / layer.

**Hatch Fill** — fills closed shapes with hatching (angle, spacing, inset from both
edges with parity checking); *Outside* region mode inverts via a synthetic frame
ring.

**Glitch Loom** — slices paths at horizontal loom rows and shifts each row by a
seeded warp offset (clamped to the sheet); torn ends may spawn frayed threads that
drip downward. Pitch, max shift, fray probability and length.
Fabric combines the hanging threads (Warp) and shifted strokes (Weft). Select a port to export one group. Alternate gaps shortens opposite ends on successive rows. Segments shorter than the gap can disappear. The readout measures the longest thread.

**Origami Glitch Fold** — mirrors everything on one side of an adjustable fold line
back across it, with a distance-proportional crease warp; optional Keep Original
for layered folds. The fold pivots around a movable point (Pivot X/Y or the
canvas center) and *Axis Position* slides the line along its normal; dashed
guides show the fold line, pivot and mirrored side. Output clamped to the sheet.
Repeat up to eight folds with a turn between passes. Reverse every other side changes which half moves. Print intermediate folds adds every stage to the actual drawing. Turn it off to reduce ink and point count.

**Flash Distort** — the lightning-bolt poster cut: slices everything into
parallel strips and slides each strip along its own direction. *Angle* rotates
the whole cut, *Segments* + *Widths* (Uniform/Random/Ramp/Wave) shape the
strips, *Shift pattern* picks Alternate (the classic zigzag), Ramp, Wave,
Random or Walk with *Jitter* on top. Cuts are exact; *Close cut faces* clips
closed shapes into per-strip closed polygons (new edges along the cuts) — feed
those into Hatch Fill for the filled flash-stripe poster. Guides show the cuts.
Set Shift pattern to Rhythm and enter up to 64 numbers from −1 to 1. Each multiplies Shift for one strip. Rhythm phase interpolates between steps over a full pattern. Show closures marks edges made by Close cut faces.

**Cellular Mosaic Displace** — assigns points to lattice cells, splits paths at
cell borders and displaces each fragment by its cell's seeded offset; optional
sub-lattice quantize snap for a crystalline look. Duplicate points cleaned.
Linked seams pairs cells Across or Down. At 100% Pair influence, paired cells share a displacement and a continuous run. Check edges measures the shortest surviving sampled edge.

**Occlude** (occlusion) — hidden-line removal. Wire closed shapes into the
Occluders input to hide the Lines input behind them, or leave it unwired for
painter mode where later closed shapes in the set hide earlier paths. Gap grows
(+) or shrinks (-) the occlusion region so lines die cleanly before an edge.

**Cage Warp** (deform) — a seeded 2-6-cell FFD lattice bends everything smoothly;
Pin edges keeps the canvas border still. Output clamped to the sheet.

**Carve** (deform) — parametric window t0..t1 of every path by arc length, with
interpolated cut points. Wire Frame t into End t for a write-on animation; Invert
keeps the complement, wrapping correctly on closed paths.

**Echo** (deform) — 1-12 progressive copies where translate, rotate and scale
compound per copy; pivot at canvas center or path centroid; optional pen cycling
per echo.

**Displace by Image** (deform) — a loaded raster (fileImage) displaces paths:
darkness pushes along a chosen angle, or the darkness gradient makes lines flow
toward tonal edges (emboss). Untouched passthrough when no image is loaded.

**Travel Sort** (penout) — greedy nearest-neighbour reordering of the plot:
open paths may be reversed, closed loops are entered at the vertex nearest the
pen, and pen groups stay intact. Same geometry, drastically less pen-up travel;
place last before export.

**Cull** (penout) — drop paths by criterion: Random keep-probability (seeded),
Every Nth, or Shorter/Longer than a length, with Invert.

**Granulate** (deform) — granular synthesis for paths: the line is chopped into
grains that each get jitter, rotation and scale, dissolving geometry into a
cloud of its own fragments. Density thins the cloud.

**Fold** (deform) — a wavefolder for geometry: points beyond the window reflect
back inside, repeatedly. Gain drives the shape outward before folding, exactly
like input gain on a synth wavefolder, multiplying the creases.

**Bitcrush** (deform) — sample-rate and bit-depth reduction: coarse resampling
makes paths angular, grid quantization snaps coordinates. Consecutive duplicate
points are removed.

**Tile Shuffle** (deform) — the canvas is cut into a grid and tiles are permuted
with optional flips/180s (bounds-safe). Cuts at tile borders are exact, so no
ink is lost at the seams. Amount selects how many tiles join the shuffle.

**Kaleidoscope** (deform) — clips the source to one wedge around the canvas
center and replicates it N times, mirroring alternate copies. A mandala from
anything.

**To Polar** — Wrap a drawing into polar rings or a continuous spiral. Morph blends from the original paper coordinates into the target; local noise varies the blend spatially. In Spiral, each horizontal revolution also increases radius by Spiral rise. The default Rings / Morph 100 preserves the original mapper. At Morph 0 the source passes through exactly. Wire Frame t through Math times 100 to Morph, or animate Start angle. Spiral rise reallocates radial progression from source Y to source X. Morph variation locally reduces the blend, including at 100; use variation 0 for a complete target. This is coordinate remapping, not two-source shape matching. Help: Spiral morph.

**Fourier** (deform) reconstructs closed outlines from 256 samples. Increase Harmonics to capture more detail and compare the RMS error in mm. Epicycles has its own output pen. Animate Epicycle phase to rotate the chain. Include epicycles in Drawing adds the same circles on the original pen.

**SDF Contours** — Distance-field isolines around ALL input geometry: unlike per-path Offset, nearby shapes merge into one smooth halo, like metaballs. Start/step/count set the contour distances; Inside adds negative offsets within closed shapes. Cell controls field resolution. Soft union rasterizes filled regions or thickened strokes, builds a signed-distance field, then Gaussian-blends that field before tracing. Blend radius softens and joins nearby forms independently of Contour offset, which may be zero or negative. Even-odd preserves counters and cancels overlapping fills; Union treats each closed outline as solid. Open paths use Stroke width in either interpretation. Source interiors remain present at offset zero; large blends can close small holes. Negative offset erodes the result. Resolution adapts across the whole sheet, never truncating the last contours. Keep source retains the original paths as well.

**3D View** (deform) — Surface bend None preserves the original projection.
Bend / Twist / Cylinder deform a resampled drawing before that camera. Bend axis
chooses the source direction; Bend / twist angle and Cylinder radius shape the
surface. Cylinder wraps physical source arc length. These are projected sheets
with all input paths visible, without solid hidden-surface removal; use 2D to 3D
and Mesh Render for a solid surface. New mode sampling coarsens uniformly to bound
output. Controls for Z sources and surface modes hide when inactive. Help: Twisted
type. The camera puts the drawing into 3D and views it from any angle:
yaw/pitch/roll with adjustable perspective (0 = isometric, 1 = dramatic).
Z source Flat tilts the sheet like paper, Pens stacked gives each pen layer its
own depth (parallax when rotated), Noise relief bends the drawing over a
heightfield. Wire Frame into Yaw for a spinning-drawing animation.

**Pattern Fill** — shades every closed shape with a drawn texture from a pattern
library: Hatch, Cross-hatch, sketchy Scribble, Stipple, small Circles, Chevron
rows, broken Dashes, Crosses, random Sprinkles — or *Mix*, giving each shape its
own pattern like a swatch sheet. Offset from edge is distance-based (negative
bleeds past the outline and into holes); nested shapes act as holes; *Gradient*
fades ink toward the Light angle per shape; *Vary per shape* rotates and loosens
the pattern; Wobble adds hand tremor; pens spread or inherit. Compare Hatch
Fill: that is the fast plain hatcher, this is the texture library.

**Round Canvas** — crops everything to a round canvas whose rim can be
distorted: *Distort* pushes seeded noise into the outline, *Lobes* sets the
bulge count — clean circle to wobbly blob. Content is clipped at the rim
(*Edge gap* keeps a quiet margin), *Invert* keeps the outside, *Draw edge*
plots the rim on its own pen, offsets move the canvas. Same seed in two
instances = registration across layers.

**Ripple** — water reflection with surface disturbance. Everything above the
Waterline is mirrored below and disturbed by horizontal ripple bands whose
displacement grows with depth — reed stalks wiggle, a boulder's underside gets
the jagged rim. *Breakup* fragments the reflection into dashes with depth,
*Stretch* scales it, *Pen shift* moves reflections to another pen (originals
pass through untouched). *Area* confines the effect to an adjustable Pool
(half-ellipse pond, wobbly rim) or crisp Box under the waterline; region and
waterline show as guide overlays. Pairs with Water for the surface itself.

**Empty Fill** — fills the EMPTY space around the input shapes with a repeating
texture: the doodle trick where stones stay blank and everything between them gets
dense pattern. Closed paths block by area, open paths by proximity (chamfer
distance field). Patterns: Coils (overlapping occluded circles — the slinky look),
Contours (distance ripples hugging every shape, marching-squares chained), Scales,
Hatch, Crosshatch, Waves. Gap keeps a clean clearance ring, Wobble adds hand-drawn
waviness, Angle rotates the texture. Feed it Potato or Pebble blobs for the
classic stone-doodle page.

**Brush Z** — brush pressure for a real Z axis: encodes millimetres of plunge
below pen-down contact into every point (third component) that the G-code
export turns into simultaneous Z moves — the brush breathes while it draws.
Eight waves oscillate along arc length (Sine / Triangle / Square / Pulse+Duty /
Noise / Ramps / Constant) with Wavelength, Phase and per-stroke jitters; End
taper eases pressure to zero at stroke ends; Ghost width previews the stroke
envelope on its own pen. MUST be last in the chain — downstream modifiers
strip the Z data. Bed-Z profiles only; servo mode ignores pressure.

**Fade Out** — comet tails by lifting the pen SLOWLY while it still moves:
the ink starves and the stroke fades out. Encodes a negative Z (lift above
pen-down) into the point third component; the export turns it into
simultaneous Z moves (bed-Z only, ±6 mm clamp, capped at pen-up — needs the
2.42 export patch). *Fade length* ramps the lift inside the stroke's last
millimetres, *Tail extension* continues past the end along the exit tangent;
ramps Linear / Soft / Long (the pen hugs the paper and lets go late — longest
visible tail) / Quick. End / Start / Both, seeded per-stroke Variation; short
strokes and closed paths pass through. MUST be last in the chain, like
Brush Z. Note: Travel Sort may reverse strokes, turning a fade-out into a
soft landing.

**Shade** — charcoal-style tonal shading for closed shapes driven by a MOVABLE light
(value-drivable X/Y % with an overlay guide): a darkness field is built inside each
shape — edge band × light facing + corner kernels (Concave bias pools ink into
notches) + ambient + body gradient — and rendered as stacked rotated hatch levels, so
tone builds like layered pencil. Directionality 0 is pure ambient occlusion; shapes
nested inside another act as holes; open paths pass through untouched.

**Needle Punch** (penout) — converts lines into needle piercings for a needle
mounted in the pen carriage (paper raised on foam): each punch is a zero-length
path whose points carry z = *Depth* mm below the machine profile's pen-down
contact, read by the G-code export. *Punch at* Interval walks each path every
Interval mm (with Offset and *Punch ends*), Intersections punches every line
crossing including self-crossings, Both combines them, Centers punches once at
each path's centroid — chain Braille or Single Marker into it. *Spacing mod*
varies the interval along the arc (Wave / Noise / Ramp / Jitter, up to ±100 %
swing, floored at 0.1 mm); *Min gap* merges punches so the needle never stabs
the same hole twice. Punches preview as round dots. Bed-Z machines only (servo
mode ignores z), and keep it LAST in the chain — any modifier after it strips
the z component.

**Ink Relief** — finds the places where the pen inks the same spot over and
over and thins them out, leaving the rest of the drawing alone. Two kinds of
pile-up get detected. *Corners*: nested rings from Offset or Morph Layers all
turn at the same vertex, the pen decelerates to a near stop each time and a
ballpoint leaves a glossy bead — **Round** replaces the corner with a fillet so
the pen never stops, **Fan** pushes the stacked corners outward along the spike
by rank, **Notch** cuts a gap so no ink reaches the corner at all. *Overlaps*:
where a shape pinches, dozens of rings collapse onto the same straight run and
one line gets drawn thirty times — **Spread** offsets each run perpendicular by
rank so a black bar becomes a band of separate lines, **Thin** keeps every Nth
pass and cuts the run out of the others, **Taper** cuts most from the middle of
the stack and nothing from the outermost, hollowing the bar while keeping its
silhouette. Relief scales with how crowded each pile is (*Min passes*, *Full
strength at*), so a stack of thirty gets the full *Amount* and a stack of six
barely any. *Target* Both runs the corner pass first and looks for overlaps in
its result, which is stronger than either alone because the edges feeding a
spike are themselves near-parallel. *Show hotspots* draws each pile on its own
pen — circles for corners, a line along the run for overlaps — which is the
fastest way to check detection before committing a sheet.

## Decorators (6)

**Stamp** — repeats a motif (or built-in marks; Line + Perpendicular = railway
sleepers) along paths, with per-path variation. Takes a Motif input.

**Outline** — encloses each stroke in a closed capsule (offset both sides +
semicircle caps); closed paths become two-ring bands. Turns strokes into fillable
shapes: Outline → Hatch Fill = fat filled lines.

**Coil** — replaces the line with a trochoid: overlapping loops when pitch < 2πr
(cursive eee / phone cord), stretched waves otherwise; constant loop density thanks
to arc-length sampling.

**Fur** — Brush tilts the tips along the host. Soft tip delays the bend. Feed a drawing to Field to comb the ends locally. Short hairs along the path edge: spacing, length ± jitter, angle jitter,
side (left/right/both alternating or random).

**End Caps** — arrows, dots, circles or ticks at open-path ends (start/end/both),
oriented by the path's final direction. Flow Field's missing arrowheads.

**Hand Drawn** — makes any line look drawn by hand: smooth low-frequency wobble
along the stroke's arc length, fine tremor on top, optional ink breaks (the pen
skips), and end overshoot / fall-short so strokes don't stop exactly where they
should. Every path wobbles differently, so parallel lines live like a real
sketch. Unlike Jitter (raw point noise), the wobble follows the stroke itself.

**Rect Collage** — cuts random rectangles of different sizes out of the input
and rearranges the pieces at random positions, optionally rotated in 90-degree
steps. Unlike Tile Shuffle's regular grid, pieces vary in size and land
anywhere; Keep rest passes the uncut remainder through underneath.
Bias sizes towards small or large pieces. Align packs them against shared row and column edges, shrinking uniformly to fit. Paper roughens the cut and Pinking makes regular teeth. Depth controls both. Inspect shows unused area inside the margin using the union of placed rectangular footprints, including uninked pieces.

**3D Glitch** — throws the drawing into 3D space and corrupts it: the sheet
undulates with noise relief, tilts with yaw and pitch under perspective, then
glitches in screen space — horizontal bands tear loose and shift sideways, some
quantizing into blocky steps. Color split adds a displaced duplicate on another
pen (plotter chromatic aberration). Wire Drift to Frame and the corruption
crawls through an animation.
Depth delay runs a wave through the relief over one timeline cycle. Its angle controls the local phase difference. Set it to zero for manual Drift alone. With Color split enabled, Show overlaps marks the band overlap in the preview.

**Ripple Chain** — chains of concentric ring clusters strung along the input
path like beads. The walk stamps a cluster every 2 x radius x Spacing (1 =
touching); size breathes via a slow Wave along the path, long-tail per-cluster
Variation, and — when a curve is wired into the Amplitude input — an envelope
sampled from that curve's deviation, so Sound Line's waveform drives ring sizes
along the path. Ring gap, Hollow core, per-ring Drift, Scatter off the path and
Satellite companion rings shape the look. The point budget is shared between
input paths by arc length and an oversubscribed path thins evenly along its
whole length — large radii never leave loops or tails blank.
Birth grows staggered clusters along each path. Source delay spreads their starting times in input order. All paths finish at 100%. Check gap marks nearly tangent rings before styling, including nested rings.

## Combiners (24)

**Emblem Composer** — compose one to four fitted motifs within a shield, oval,
diamond or banner. Optional double border and Plain, Per pale, Per fess,
Quartered or Saltire field divisions are real pen paths. Wire any drawing or
Import SVG into Motif; an unconnected input uses an original star. Empty wired
motifs retain the frame only. Size and rotation operate before clipping every
segment to the actual shape. Keep motif pens preserves input pen assignments;
Border, Motif and Division pens are otherwise independent. Boundary is a
separate closed path for Hatch or Continuous Fill. No online artwork is loaded.

**Shape Packing** — Motif + Region: place seeded copies entirely inside a
closed region with Clearance between envelopes and boundary. Unwired Region is the
margin rectangle; all region contours use even-odd parity, preserving holes.
Copies is an upper bound, Largest size / Size variation / Rotation vary copies, and
Draw region optionally includes the boundary. Conservative convex envelopes keep
source ink apart; very complex hulls use a rectangle, so concave/open motifs may
leave extra space. Search has bounded attempts and geometric checks. Motif caps
12k points / 2k paths; Region caps 12k points; complete output caps at 118k points.
Reduced reports how many copies fit. Incomplete blocks export above the point limits or 3M boundary tests. Pens stay with the motif. Help: Stars inside O.

**Frame Grid** — animation frame imposition: frames land in a grid on one
sheet with photo_trace-compatible fiducial markers (hatch-filled squares,
centers exactly 20 mm from the corners, top-left orientation hole) so a
camera pipeline can homography the frames back out. Fill *Animate* (default)
takes the WHOLE animation through one input via the frameFan engine seam:
*Total frames* defines the frame domain (the upstream Frame node sees
frameCount = Total), and overflow pages onto further sheets — the outer
ANIMATE frame is the SHEET index, so set panel Frames = ceil(Total / cells);
per-frame export writes one file per sheet, numbering runs globally and a
P n/N tag lands bottom-right. Fill *Inputs* gives one pin per cell
(Sheets-shaped, one plot); *Clock* places a single input into cell frameIdx
for per-frame export merging. The whole canvas maps into every cell with ONE
shared scale so frames stay registered; *Fit each* is the contact-sheet
alternative. Cell frames, frame numbers, a Label line and a marker pen
complete the sheet. Evaluation cost multiplies by Total in Animate. Marker style
*Light outlines* replaces the hatching with four square outlines and an X in
TL: six strokes, the same 20 mm centers and adjustable 8–15 mm size. Use
**Liike → Whole sheets → Marker style → Light outlines** with matching paper,
grid, margin, gap, clearance and marker size. These need neither Cell frames
nor Corner dots; Frame numbers remain available. Keep all squares complete
and clear of artwork. Hatched squares stay the default for existing patches
and photo_trace compatibility. Custom 1 × 1 makes one frame per sheet; set
both Total frames and ANIMATE Frames to the animation length.

**Frame Split** — chops ONE drawing into animation frames: N outputs that
wire straight into Frame Grid. Split by exact *Ink length* (paths cut
mid-stroke at the arc position, a z component interpolates through) or by
whole *Path count* in draw order; frames *Build-up* cumulatively (the plot
draws itself — the last frame is the whole piece) or hold disjoint
*Windows*; *Ease* curves the boundary spacing and *Reverse* un-draws from
the end. A closed path stays closed only once fully inside a frame.

**Collect Frames** — the animation fan-out: wire a Frame-clock-animated
branch in and every animation frame comes out as its own output (the engine
frameFan seam re-evaluates the level once per frame with frameIdx 0..N-1 and
frameCount = N — the *Frames* count here defines the frame domain, whatever
the ANIMATE panel says). Evaluation cost multiplies by the frame count; one
collector per dependency chain, and inside a Group the group's bound inputs
arrive frozen at the outer frame.

**Zen Garden** — karesansui raked gravel around the closed shapes wired into
Stones (one Photo Trace outline, several via Merge, or any closed shapes).
Each stone sits in a pool of offset rings (*Rings*, starting at *Clearance*,
traced from an exact euclidean distance field), and the background rake
grooves end cleanly where they meet the outermost ring. Rake: *Straight*
(Direction), *Waves* (sine meander), *Circular* (rings from the canvas
centre), *Rings only* (rings expanding until they fill the sheet). *Spacing*
is the groove pitch; *Tines* splits every groove into a comb of parallel
lines with *Tine gap* between them, like the teeth of a real rake. *Wobble*
adds seeded hand-raked imperfection, *Detail* is the field grid cell in mm.
Lines never enter a stone or its clearance. *Keep stones* passes the
outlines through on Stone pen.
Arc draws a fraction of each ring by length. Phase slides the opening along closed rings or across the available length of open ones. The Rings output isolates these contours. Inspect comb reports the effective tine width after spacing limits.

**Mask** *(deprecated — hidden from the palette since 2.40; old patches keep
working)* — clips paths by closed mask shapes (keep inside/outside). Use
**Container**, which does the same for wired shapes and adds parametric
regions, rotation, ±Gap and bisection-accurate cuts.

**Merge** — preserves native Receipt ASCII layers as an overlaid receipt (including nested Merges), with each layer’s font, size and row positions intact. Native thermal text blocks are retained too. The default draws one input at a time. **Interleave paths** takes one path from each input in turn. **Pen change per input** assigns a pen to each branch.

**Split** — separates paths into multiple outputs by rule (e.g. layer, index).

**Array** — Linear preserves the original per-copy translate/rotate/scale.
Grid, Radial and Spiral centre the input as one motif at Motif size; independent
Grid X/Y pitch, Radius, Turns, Start angle and Follow layout control the arrangement.
Helix 3D and Sphere 3D place flat motifs on tangent planes and project them with a
shared View angle / Elevation / Perspective. All copies remain visible: this is
flat instancing without solid occlusion. Pens can cycle per copy. New layouts
reject complete requests above 118k points instead of dropping later copies.
No automatic fit/crop. Help: Spatial helix.

**Group** — a subgraph in a box (created with Cmd+G); double-click to enter.

**Copy to Points** — instances the Motif input onto the Points input's path
points (resampled at a spacing, or raw vertices): per-copy scale and rotation
jitter, tangent-aligned or random rotation, keep probability, point budget.

**Stencil** — pick ONE closed region from the Regions input (index wraps, so the
slider steps next/previous — or wire Steps to animate the selection) and clip
the Content input inside it, with an edge inset. All-regions mode, outline
preview, and browse mode when Content is unwired.

**Wind Tunnel** — streamlines flowing around the closed shapes wired into
Obstacle, like smoke lines in a wind tunnel: a uniform flow (Angle) is steered
tangentially inside the Influence band, so lines hug and part around the object
at Clearance distance — never inside it (a hard projection guarantees the gap).
Hug shapes how abruptly they wrap; Waviness meanders the whole field; Wake
turbulence churns the flow behind each shape and dies out over Wake length.
Keep shape passes the obstacle through on its own pens; unwired Obstacle gives
plain flow lines. All closed input shapes act as obstacles — wire one via
Stencil to aim the tunnel at a single potato.

**Container** — limits content to a region: wire any closed shapes into Region
(the whole set acts as a union), or pick a built-in Rectangle, Circle or
Triangle placed with Center/Size/Rotate — both parametric and wired regions
show as dashed guides when the node is selected. Keep Inside boxes an effect
into the area, Outside punches a hole; Gap grows (+) or shrinks (−) the region
from its edge, cuts are bisection-accurate at the border and fully-inside
closed paths stay closed. Draw region plots the container outline on its own
pen; unwired Region passes content through. Content → Squiggle → Container
confines every mark of an effect inside a Potato; Container first lets the
wave overshoot the edge. Supersedes the deprecated Mask.

**Switch** — a selector gate: the Select value picks which of the wired path
inputs passes through; unwired inputs are skipped and the index wraps. Wire
Steps into Select for per-frame scene switching.

**Ray** — Houdini-style projection: every point of A is cast along a direction
until it hits B's lines, so A drapes over B like fabric or rain. Misses keep
their place for a continuous drape; Offset lands the line just before the
surface.

**Mini Canvas** — lays out miniatures of full-canvas compositions on one
sheet. Auto grid packs each wired input (A–F) into its own cell — a contact
sheet. Fixed size makes production runs: set one mini size (postcard 148x105)
and a count, and copies fill the sheet cycling through the wired inputs. L cut
marks at every mini's corners and T fold marks (position in mm from the
card's left/top edge, vertical/horizontal/both) go on their own Mark pen — plot in pencil, erase
after cutting.

**Negative Space** — clips Fill into the space a Shape does NOT use: the shape's
lines plus a clearance band, and the inside of its closed paths, count as
occupied, and the fill flows around them — a background behind Tubes without
touching it. Inverse mode keeps the fill only INSIDE the used space. Works with
any geometry, open or closed, unlike Mask.

**Diff Pens** — compares Modified against Original and recolors only what
changed: paths present in both keep their pen, anything NEW in Modified moves
to the Diff pen. Feed a sprig to Original and the same sprig through Fur to
Modified — the sprig stays one color, the fur gets another. Exact match is fast
for add-only modifiers; Distance match tolerates wobble and splits (Hand Drawn)
within the tolerance.

**Sheets** — frame-domain sheet selector for layered plexi/glass pieces:
Merge-shaped inputs, but exactly ONE passes through — the input whose index
equals the current animation frame. Set ANIMATE Frames = wired inputs and
every frame is one sheet: the scrubber flips through sheets in the editor,
Stack View (S) auto-detects the node and stacks the wired inputs in 3D, and
every per-frame export writes one file per sheet. Select Manual pins one
sheet regardless of the frame. Each sheet keeps its full pen colors; unwired
inputs yield an empty sheet.

**Morph Layers** — in-between generator for layered plexi/glass stacks: wire
the first and last compositions in and the node builds the missing layers by
shape interpolation (Layers 2–12). Match picks the correspondence:
*Split & merge* (default) is built for cut/fragmented geometry — the side
with more paths assigns its fragments to the nearest target shapes, and each
target's perimeter is partitioned into consecutive arcs proportional to the
fragments' lengths, ordered by position along the outline, so glitch cuts
morph smoothly into (and out of) whole shapes while keeping the cut
structure; *Nearest* pairs by centroid and lets unpaired paths be born from /
die into their own centroid (separate-blob scenes); *By order* cycles by
index. Pairs resample to a common point count and closed 1:1 pairs align by
start-index rotation + direction so the lerp does not twist. Output Sheets
is frame-domain like the Sheets node (layer i on frame i, source pens kept,
Stack View auto-detects the Layers count); Output Pens draws every layer at
once with pen (First pen + i) mod 12. Ease Smooth slows both ends.

**Zine** — imposition for folded booklets: wired compositions are laid onto the
sheet in the order the FOLDS require, so the plotted sheet folds into a finished
zine. Each input is a full-canvas composition scaled into its page panel, as in
Mini Canvas, and the page pins appear and disappear with the Format — *8-page
mini zine* (the classic one-sheet, one-cut zine: the top row prints upside down
and the middle slit is drawn for you), *4-page folio*, *8-* and *16-page saddle
stitch* (2-up per sheet side, Sheet picks the sheet of the stack) and
*Accordion* (3–12 panels, optionally continuing on the back). Double-sided work
runs through *Side*: plot Front, turn the paper over, switch to Back and plot
again. The back imposition is derived, never typed — the reverse of page k is
its own recto/verso partner and its panel mirrors according to *Flip axis*
(Long edge keeps the artwork upright, Short edge turns it 180°) — so pages land
back-to-back with no hand arithmetic. Registration marks print at identical
sheet coordinates on both sides and are symmetric under both flips, so they
overprint themselves when the sheet is turned. Because a page panel rarely has
the sheet's proportions, *Scaling* decides who gives way: Fit letterboxes, Fill
crops (the overlay then draws the surviving source region on the canvas),
Stretch distorts, and Rotate 90 + Fit lands exactly on A-series page
proportions — an A4 landscape canvas rotated is an A4 portrait page, full bleed
and no distortion, the artwork simply reading sideways on the sheet. Trim marks,
fold ticks or dashed fold lines, the cut slit and panel frames go on the Mark
pen; *Page numbers* draws a numeral in each panel in that panel's own
orientation — print once, fold it, and the imposition is proven.

**Card Sheet** — imposition for postcards and folded cards, both sides of the
paper. A grid of cards (*Card width/height*, *Columns*, *Rows*, *Gap*, *Sheet
margin*; cards that do not fit are dropped and the overlay shows the grid that
did) is laid on the sheet and a full-canvas composition is scaled into each
card face as in Mini Canvas — *Scaling*: Fit, Fill (crop), Stretch, Rotate 90 +
Fit / Fill. *Fold* None gives a flat postcard with Front and Back pins;
Vertical or Horizontal folds the card in the middle and the pins become Cover,
Back cover and the two inside faces (Inside L/R or Inside top/bottom). The
outside of a horizontal-fold card is laid out the way the paper works: cover on
top, upside down, so it reads upright once the card is folded. Two-sided work
runs through *Side*: plot Front (outside), turn the sheet, switch to Back
(inside), plot again. The back layout is derived, never typed — the face behind
each panel is its real partner (behind the cover sits the inside page you see
when you open the card) and the sheet is mirrored according to *Flip axis*:
Vertical axis for turning the sheet like a page (columns swap, artwork upright),
Horizontal axis for turning it end over end (rows swap and everything turns
180°). Registration marks print at identical sheet coordinates on both sides and
are symmetric under both flips. Three ways to nail the back to the front:
*Back offset X/Y* shifts back-side content only (read it off the Duplex test);
*Trim frame* draws one outline around the whole grid — cut the sheet to it after
the front and the sheet edges become plotter-accurate, so the back registers
against them; *Pin holes* marks two 6 mm hole centres on the flip axis in the
waste margin for pin registration, which makes the paper's cut tolerance
irrelevant. *Mode* Duplex test replaces the content with vernier scales at four
points — front ticks 1.00 mm apart above the baseline, back ticks 1.10 mm below
it; hold the sheet against the light with the back facing you and the pair that
lines up, k ticks from the centre toward the arrow, means Back offset = 0.1·k
mm on that axis. Trim marks, fold ticks or dashed fold lines and panel frames go
on the Mark pen. Compare **Zine** (booklet imposition, page order by folds) and
**Mini Canvas** (contact sheets and one-sided production runs).

## Math (12)

**Focal Point** — one X %, Y % and Radius mm controller with five numeric
outputs: X %, Y %, X mm, Y mm and Radius mm. The percentage outputs can feed
Focus X/Y on Adaptive Grid or Portrait and Center X/Y on Spiral Image; the
millimetre outputs use full paper coordinates. Its selected preview shows a
point and radius guide that is never plotted. Frame can animate any of its
three controls. Help: Shared colour grid.

**Surface Context** — numeric paper context for Surface Composer Independent Content. Outputs: stable paper number, visible print rank/count, global centre X/Y, clockwise angle, original physical width/length, distance from surface centre, stable per-ID seed and normalized print index. Wire Paper # to Grid vertical lines, or Seed to a seeded generator. Independent evaluation uses each original paper's full dimensions, including when printing only a resumed segment. Mapped content and the normal graph use the single-canvas fallback. Moving a paper can change position-driven content, while its ID seed stays stable. Example: `surface-context-assembly.muusia.json` (four local grids with 1, 2, 3 and 4 lines).

**Frame** — the animation clock. Outputs: `t 0→1` linear ramp (last frame = 1),
`frame #` integer, `wave loop` and `ping-pong` (seamless: frame N continues into
frame 0). Reads the ANIMATE panel's frame state — or a frameFan collector's frame
domain when one drives the graph. A fifth output `rot °` gives a
loop-seamless rotation in degrees, (frame / frameCount) · 360, for wiring
straight into Rotate inputs.
Outputs six and seven are **Bang** and **Toggle**, both green 0/1 values. The
original five port indices are unchanged. *Bang rate* offers 1/1, 1/2, 1/3, 1/4,
1/6, 1/8, 1/12, 1/16, 1/24, 1/32, Custom and Random. Fractions count displayed
frames: 1/4 fires only on frames 4, 8, 12, etc. Custom exposes *Every N frames*.
Random exposes *Chance %* and *Bang seed*; the same seed/frame gives the same
result in previews, scrubbing and exports. Bang is a one-frame pulse; Toggle
starts Off before frame 1 and flips on every hit, holding until the next hit.
Toggle is derived from the selected pattern prefix, without playback history;
keep rate/chance/seed fixed during each Toggle loop. An even
number of hits returns Toggle to its starting state for looping. Connect to
checkboxes such as 3D Spikes *Body occlusion*, or use the values in Math.
The Help example **Frame · Bang and Toggle** starts with Bang and 16 frames.

**Value** — a constant number.

**Math** — A op B: + − × ÷ min max pow mod; inputs override the sliders.

**Random** — a seeded random number in a range; re-rolls per seed, not per frame.

**Fan** — duplicates one value to several outputs with per-output offsets — one knob
driving many parameters.

**LFO** — a value oscillator for animation: Sine / Triangle / Saw / Square /
Noise loop, an integer number of cycles per loop (so wired Frame t stays
loop-seamless), phase, and min/max output range.

**Steps** — quantized step sequencer: t is split into N steps patterned as
Ramp up/down, Ping-pong or seeded Random, scaled to min/max.

**Shaper** — easing curves for t: Linear, Smoothstep, Ease in/out/in-out,
Bounce, Reverse, Triangle, with an integer repeat. End-inclusive: t=1 maps to
the end of the curve, so a Frame-driven write-on never snaps back on its final
frame; use Triangle for seamless loops.

**ADSR** — a multi-segment envelope for t: attack, decay, sustain level and
release as fractions of the loop. Starts and ends at zero, ideal for animations
that appear, hold, and fade.

**Portrait** (gen / textimg) draws a photo the way a portraitist works. Fine thread saves complete 128-line blocks in preview memory. Raise Thread lines or resume after cancelling. A different image or fitting setup starts a fresh route.
In String art, **Thread fitting** offers Fine thread and Classic. Classic
uses Pen width and a maximum of 6000 chords. Fine thread uses Thread width
and the higher line limit described below.
**String art** turns the photo into one continuous thread of straight chords
between equally spaced circular nails. **Nails (24–400)** sets the anchors
(default 250); **Thread lines (100–20000)** caps the route (default 6000).
**Thread width mm** controls actual preview/SVG width and simulated coverage;
the fine 0.035 mm default lets thousands of thin chords build facial detail.
Match the width to the physical pen for plotting. The fitter integrates subpixel
coverage, models accumulated density, protects local contrast and refines route
sections; a short two-step search avoids stopping at the first unhelpful nail.
It can still stop early when its bounded search finds no useful continuation.
Thread lines reveals an exact prefix. Detail, Quality, Ink strength, Gamma,
White cutoff, Focus and Seed apply. The photo is centre-cropped; no face analysis
is needed. Nail markers are guides only, and chords may cross white areas.
Plain output has no lifts between chords in SVG or G-code. Dashed Styles and
cutting modifiers can split it. Help includes **Portrait · String art** as an A3
starter.

Scribble turns a photo into one continuous wandering line without face analysis:
irregular loops build the shadows and local gradients tighten facial details.
Scribble density, Loop size mm, Wander and Feature contrast control its
handwriting; Gamma, White cutoff, Focus, Pen width, Ink strength and Seed also
apply. Cutoff suppresses loops but connecting strokes may cross white space.
One Pen is used; a dashed Style can split the path. Plain backgrounds and close
crops work best. The bounded route is simplified to at most 118k points.
Load a
photo (JPEG/PNG; EXIF-corrected, resized to 1280 px, frozen to the node) and
press Analyze face to freeze a face analysis into the node - landmark chains,
parsed hair/glasses/skin regions and a hair flow field, all carried inside the
patch. Modes Features+tonal and Features only turn the analysis into drawing:
chains become smoothed splines pruned in importance order by Line economy
(max = every contour, min = just the eyes; the face oval splits into a
high-importance jaw arc and an early-dropping upper arc), glasses come from
the parsed region behind their own checkbox, and hair is drawn as FLOW -
streamlines seeded in the hair mask along the frozen flow field, density from
darkness. Beards are detected as texture at Analyze time (no parsing class
exists for facial hair) and drawn as flow like hair with tighter lanes, and
the jawline is clipped outside the beard mass - the node draws the beard,
not the chin bone through it. Group photos work: every found face is drawn
(analysis carries them all, largest primary) and the warning line reports
the count. Feature lines take the node's Pen; tonal rounds continue on the
following pens with the feature ink already deposited, so shading avoids the
lines. Mode One line is the Picasso portrait: the pruned chains of every
face are ordered by a small endpoint tour and linked with light arcs bulging
over the cheeks and forehead - one unbroken line (requires an analysis,
empty without one). Sketch nerve brings the Tresset look at any nerve > 0:
contours re-stated by nervous drifting passes that fragment into partial
arcs, flyaway line ends, and a structural shift in the shading - tonal ink
is gated to a tight zone around the feature lines and piles onto them as
short scribbles whose density follows local tone (dark knots, light single
lines, white in between), while rare worm-strokes escape outward on
meandering courses; 0 is the clean drawing, bit-identical to before. See
MUUSIA-PORTRAIT-MANUAL.md for parameter meanings and presets. Tonal mode needs no analysis at all: residual rounds (draw only where
the image is still darker than the ink placed so far) under a coarse-to-fine
"squint" blur, Flow/Cross-hatch/Mix hatching, a Focus ellipse for manual
attention, hard stops at the White cutoff so eye whites stay clean, and the
locked prefix invariant that makes round = pen work - the G-code pauses at
every round and you decide at the machine whether to continue. Spiral and TSP
draw the whole image as one unbroken line. Without a valid analysis the
feature modes degrade to pure Tonal. When selected, the overlay shows the
analysis chains and regions as dashed guides before any ink.

**Split Pens** (mod / penout) routes every incoming path to the output of its
pen - one routing output per pen in PENS order on pins 2 onward, passthrough
untouched, unused pens empty, out-of-range layers wrapping modulo the pen
count. Pin 1 is a preview tap: the Preview pen selector picks which single pen
it carries (or All), and since the preview window shows a selected node's
first output, flipping the selector steps through the drawing one color at a
time - without ever changing the routing outputs, so nothing can be
accidentally soloed out of an export. The natural partner of Portrait's
round = pen: split, restyle a round with Set Pen or drop it, and Merge the
survivors.

**Torn** — rips the wired paths open along a tear band: every crossing
deterministically *bridges* the gap as one straight span, is *flung* aside as a
coherent burst (*Fling* mm reach, *Chaos* angular spread), or *snaps* into two
spiky loose ends — *Fling %* / *Snap %* set the mix, the rest bridge. *Gape*
pushes intact geometry apart so the wound opens, *Ragged* roughens the edge,
*Detail* resamples the input first. Tearing is vertex-based: sparse inputs
(e.g. 2-point stripes from Op Tunnel) tear whole-segment with hard quantized
edges — raise Detail for smooth edge cuts; both are intended looks. Stack
several Torn nodes for multiple rips; classic pairings: Loom → Torn,
Op Tunnel → Torn.
Animate Progress to move the tear along its axis. Torn is the complete drawing. Side − and Side + separate the resulting geometry along the straight centre line, leaving cut ends open. Check width measures the narrowest sampled band, which can differ from the final white space.

**Controller** — turns live input into graph values. *Layout* picks
what drives the outputs. **Channels** is the generic 1-6 set nudged by the arrow
keys or driven by gamepad axes. **Sticks** gives four pins — LX and LY from the
left stick, RX and RY from the right — so each stick reaches two parameters at
once. **D-pad + triggers** gives Pad X, Pad Y, L2 and R2: left and right step
Pad X down and up by *D-pad step*, up and down do the same to Pad Y, and the two
analog triggers land on their own pins — a stepped pair for exact increments
beside a pressure-sensitive pair for sweeps. Both d-pad directions act on the
rising edge, so holding the pad does not run the value away.

Every channel, in every layout, is stored NORMALISED 0-1 in v1..v6 and mapped
into *Out min*..*Out max* with optional *Snap*. That one storage model is why the
range, the snap, the keyboard nudge and the panel readout are the same code for
a stick axis, a d-pad step and a trigger — and why the values save with the patch
and replay identically on export. (The inspector rows stay CH1..CH4 in the named
layouts because parameter labels are static; the pin labels and the LIVE panel
show the real names.)

*Axis mode* Absolute maps stick position straight across the range, while Jog
integrates deflection over time so a self-centring stick behaves like an endless
jog wheel — push and the value travels, let go and it stays. Source **Keyboard**
drives the ARMED Controller in any layout: ↑↓ nudge the active channel, ←→ pick
it, Shift is coarse and Alt fine. A Controller stays armed while you go on to
select and preview other nodes, which is necessary because the big preview only
opens on a node that outputs paths and a Controller never can; with it open a
compact readout mirrors the channels above the overlay. *Binding* overrides the
pad index and, in Channels, the axis mapping; `auto` takes the first CONNECTED
pad rather than slot 0. *Freeze* stops all live writing so a tuned value stays
put. Wire a channel into any value port.

## Routing (1)

**Route** — legacy in-graph route optimizer (hidden from the palette; routing now
lives in the export panel as *Optimize route* + *Preserve direction*).

## Region Hatch — image regions and pen strokes

**Region Hatch** divides a loaded image into tonal regions and fills them with
real pen paths. **Posterize** joins adjacent cells in the same tone band;
**SLIC** iteratively balances tone similarity with spatial compactness. This
implementation uses grayscale tone and position for segmentation, then mean RGB
for optional pen assignment. It is not a colour-space SLIC implementation.
Disconnected islands are separated; **Min region cells** absorbs small ones into
adjacent regions. **Resolution** is the working grid's long side (32–144 cells),
**Cell size** is SLIC spacing in those cells, and **Compactness** controls spatial
regularity. Smooth passes blur the tone field before region formation.

Outputs: **Hatching** first, **Region outlines** second. The latter consists of
closed, grid-derived contours with opposite winding for holes. Regions sharing
an edge each retain that edge. The second output is not included in the first;
use Merge if both are wanted. Ink threshold omits faint regions from both.
Angle mode Region shape uses each region's physical principal axis, constrained
to Angle min/max; Fixed ignores Angle max. Pen width, mean darkness, Ink gamma
and Ink strength determine nominal spacing within Min/Max spacing. These are
coverage approximations, not calibrated optical density.

Use **Colours** to select 1–4 existing pens. Tone bands runs from Pen 1 (lightest) to
Pen 4 (darkest); Source colours selects the nearest chosen pen to the region's
mean RGB. One pen is used per region: no CMYK overprint or subtractive ink model.
Old grayscale-only images fall back to tone bands. Hidden higher-numbered pens
have no effect. Hand wobble holds clipped interval endpoints and clips excursions
back to the same region. Seed and Wobble wave are ignored when wobble is zero.
Dense work widens hatch spacing and coarsens wobble sampling uniformly rather than
truncating later regions or pen layers. Input images are frozen in the patch;
computation is browser-local. See `learn/regions/` for two English tutorials,
three patches, an original source PNG and actual exports of both outputs and
Merge. The source PNG can be replaced through Choose image.


## Scanner modifier

**Scanner** — moves vector artwork while a virtual scanner reads it. Smooth
keeps each input stroke continuous; Bands cuts at physical scan-strip boundaries
without drawing across displaced jumps. Scan direction, Motion X/Y mm, Speed,
repeatable Shake, changing Zoom and animatable Phase control the shared spatial
field. Optional Motion uses the first Draw Path as a recorded gesture, normalised
to the chosen X/Y amplitudes and played forwards/backwards. All source paths use
the same motion at the same scan coordinate, independent of input sampling.
Pen, stroke-width and interpolated Z metadata survive. Output may leave the
canvas: leave margins or add Fit/Crop. Photos first need Portrait/Image Contours;
this first version distorts paths. Zero amplitudes preserve exact input geometry.
Invalid or excessive input/detail returns empty as a whole (120,000 point cap).
Three Help starters demonstrate continuous scans, broken bands and drawn motion.


Guilloché banknote correction (unreleased, 2026-12-01): Rosette and Weave use
radial plus transverse harmonics for looping engine-turned linework. Fan waves
move across their supporting chord. Smooth 24-sample waves, coherent family
phase and periodic jitter remove polygonal spikes and closed-curve seams.
Default: 24 waves, 32 copies, amplitude .22, Growth .002, Jitter 0. Shared
Guilloché geometry also improves the BG Fill plates. Extreme point-budget
settings reduce sampling; use fewer waves/copies for fine engraving.


Drawingbots additions (unreleased, 2026-12-01): Image → Centerline traces raster
stroke middles with threshold, resolution and minimum stroke length. Stipple →
Density dots uses image-weighted centroidal Voronoi relaxation for fixed-size
circles and variable density; target count can reduce at the spacing limit.
Continuous Fill → Fermat spiral follows interleaved offset arms, respecting
even-odd holes and splitting at topology changes. This is a bounded
contour-based variant, not the complete published CFS decomposition algorithm.
Guilloché and newly loaded Import SVG support adaptive curve sampling in paper
mm. Old frozen SVGs retain their stored paths until reimported. Very dense
Guilloché families retain bounded uniform fallback; SVG requests over 100k
points are refused instead of truncating the drawing.
