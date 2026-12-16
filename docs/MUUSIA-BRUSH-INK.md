# Brush / Ink Decay

Muusia 2.219, 2026-12-03. Software MVP and calibration/drying controls;
no physical brush, ink or dryer measurements have been taken.

## Start with a study

Open Help and load one of the seven **Brush Ink** examples. Select the
**Brush / Ink Decay** node to show its controls below the preview. The node is
in Generators → Text & Image. Keep it last in the drawing graph.

**Source** offers a repeatable Stroke study, an imported Image, or incoming
Paths. Image uses contain fitting and darkness (white 0, black 1). **Placement
density** converts tone into seeded occupancy; **Start density** uses tone to
choose real conditioning strokes before each mark. Raster and Random both make
whole fixed-length strokes. Gamma, Contrast, Invert and White cutoff adjust tone.
Paths are sampled along the existing direction and split into footprint-sized
pieces, including the final short piece. Adjust Sample mm for geometric detail.

With Source → Paths, **Path strokes** selects **Follow path** (the original
continuous contour), **Along path** (separate straight strokes tangent to the
incoming line), or **Across path** (separate strokes at 90° to it). **Stroke
spacing mm** sets the distance between stroke centres along the source. Stroke
length/footprint sets the length of each mark; paired stroke types, overlap,
pressure and ink loading apply to each mark. Closed paths wrap their tangent
across the seam. Complete marks must fit inside the canvas margin; reduce length
or move the source inward if they do not fit. Existing projects default to Follow
path. This selects XY stroke geometry, not physical brush-head rotation.


The five stroke types share one generator:

| Type | Physical sequence |
| --- | --- |
| Single | One forward stroke |
| Center Out | Left half outward, then right half outward; overlap can extend each across the centre |
| Outside In | Left edge inward, then right edge inward |
| Full | Outside In construction with 100% overlap as the starting setting |
| Offset Dual | Opposed strokes with length balance, ink balance and lateral offset |

Every physical stroke receives a fresh ink load. Full makes two opposed passes;
it does not guarantee a uniform black result. Overlap remains adjustable from
0–100%. With **Fixed stroke length**, equal-length dual strokes have footprint
`2 × stroke length − overlap × stroke length`. With **Fixed footprint**, stroke
length changes to keep that footprint. Offset Dual includes unequal lengths in
the calculation. Positive lateral offset separates the strokes to opposite
sides of the logical path.

## Pressure, ink and preview

Z envelope has Constant, Three point, Ramp, Fade, Pulse and Double presets.
Start/Middle/End pressure values are relative depth, not force measurements.
Absolute contact Z is `paper surface Z − depth × envelope`. Envelope scope can
be Per Stroke, Global Footprint or Independent A / B. Global Footprint evaluates
the envelope in logical path coordinates, including the reversed second stroke.

Ink depletion uses distance in contact with the surface since loading. Lifted
travel, waiting and drying do not consume this distance. Darkness, coverage and
width are independent LUT columns; pressure currently changes preview width
using an explicitly approximate model. A measured one-dimensional LUT does not
calibrate new speeds, depths, envelopes, inks or surfaces. The UI lists changed
recorded conditions. Simulated curves are labelled as estimates throughout.

Below the main preview, choose Appearance, Pressure, Operations or Source image.
Operations shows ink and purge positions, lifted travel, air targets and the
offset carriage trajectory. Direction/order arrows make opposed strokes visible.
The density/coverage graph is separate from the pressure preview. Appearance SVG
uses varying width and transparency; overlaps combine visually. It is an artwork
proof, not an executable loading/drying plan. DXF contains centreline geometry.

Try the [Potato brush paths project](examples/potato-brush-paths.muusia.json):
load it with Load, select Brush / Ink Decay, then switch Path strokes and Movement.

## Continuous movement or contact stops

**Movement → Continuous movement** keeps the original blended movement along
each physical stroke. **Move–stop–move** stops the brush on the existing line
without lifting it, inserting points without changing the route or Z envelope.
**Stop spacing mm** is independent of Sample mm. **Even** places regular stops;
**Random** places one seeded stop within each spacing interval. **Stop offset mm**
shifts the stop pattern from the start of each physical stroke. **Stop dwell ms**
sets the pause; zero still waits for the move to finish before continuing.
Seed controls repeatable random positions. Endpoints are not duplicated as stops.

Orange dots in the Brush preview show contact stops, which are also recorded in
the operation log and ordered G-code. Loading, lifted travel and drying retain
their existing sequence. Pauses add time without consuming contact distance or
resetting ink. Pause-related ink pooling and drying are not simulated by the
distance curve and require their own physical calibration.

## Machine setup and ordered export

Choose **Use Brush Bed Z profile**, then inspect **Station / Z setup** in the
node and the actual work area/origin/Flip Y in Machine Setup. The button prepares
a local G-code Bed Z profile; it does not install firmware or move a machine.
The ink station, purge tray, safe travel Z, surface Z, depth and speeds must match
the physical setup. Paper and ink surfaces have separate Z values. Purge contact
uses the paper surface/depth setting, so place its drawing surface at that height.

Artwork uses canvas coordinates. Ink and purge use absolute machine coordinates.
Drying targets remain artwork coordinates until export: origin and Flip Y are
applied first, then the measured machine-space brush-to-nozzle vector is
subtracted once to get carriage XY. Thus a nozzle 25 mm to the right of the brush
requires a carriage position 25 mm left of the target. Leave room at the bed edge.

**Generate ordered brush G-code** validates the complete job before producing
motion. It rejects insufficient work area, station overlap with the whole artwork,
full purge trays, out-of-range Z, invalid feeds and offset drying moves outside
the bed. Full brush width, including imported LUT width, must fit. Requested
depths are never silently clamped. A dark-start target requires real conditioning
in unique purge lanes; if the full plan cannot fit, the whole job is refused.

G-code follows explicit TOOL_UP, MOVE, LOAD_INK, WAIT, PURGE_STROKE, BRUSH_STROKE,
FAN_ON, DRYING_PASS and FAN_OFF operations. The tool lifts before XY travel and
ink moves; Z feed is limited even during combined XYZ envelope moves. Export
ends lifted, with the drying fan off. It executes no homing or profile startup/end
macros. Home and establish the machine coordinate system separately before a
physical test. Operation log downloads expose the full software plan.

Ordinary route optimisation preserves a brush plan unchanged. A geometry edit,
merge, rebuilt path set, Test crop or Mega Canvas cannot be exported as a valid
physical brush job. Move other modifiers before Brush / Ink Decay and generate
a new plan. Identity group/routing pass-throughs retain the plan. Stack transforms
and other derived outputs cannot silently become ordinary brush G-code.

## Measure a distance profile

1. Mount one brush repeatably. Record its ID/type/material/orientation, ink,
   loading method and surface. Measure safe Z travel and contact depth first.
2. Load **Brush Ink · Calibration**. Its 297 × 210 mm sheet has two repeats of
   25, 50, 75, 100, 150 and 200 mm strokes. Each starts freshly loaded at constant
   pressure. Default maximum test length/repeats may require a larger canvas;
   the app refuses a sheet that cannot hold them.
3. Set the actual ink position, immersion, dwell/repetitions, brush width,
   painting speed and depth. Inspect Operations and the complete generated file.
   Run short conservative physical tests before a whole calibration sheet.
4. Measure darkness, coverage fraction and width along repeated strokes at known
   distances. Average matching conditions; retain experimental variation in notes.
   The Measurement CSV template identifies test strokes for recording results.
5. Open **Calibration LUT & profiles**. Enter four columns per row:
   `distance_mm, density_0_1, coverage_0_1, width_mm`. Start at distance 0 and use
   strictly increasing distances. At least two rows are required. Density need
   not decrease monotonically; physical distance order is preserved. Beyond the
   last measured distance, the last measured values are held.
6. Fill profile name and metadata. **Apply measurements & conditions** stores
   the current width/speed/depth/loading conditions and selects constant pressure.
   Importing or loading a profile restores its recorded conditions. Save in the
   browser, export a `.muusia-brush.json` file, or Save the whole project. Project
   files retain the imported image and profile. Stamp-count LUTs are rejected.

For **Z calibration**, use a short fixed stroke with a list of conservative
physical depths. Each repeat reloads ink. Compare width, coverage, drag and tip
behaviour; choose a measured working depth. The UI pressure values do not measure
normal force. Synthetic software fixtures must never be treated as calibration.

## Drying

Off is the default. **Dedicated pass** dries after every physical stroke.
**Batch pass** dries every N strokes; **Dry between paired strokes** forces an
intermediate pass so the second stroke's wet/dry dependency is respected.
Drying passes can repeat in alternating directions. Drying delay is an additional
wait after the pass group. Drying never changes contact-distance depletion.

Configure the actual Klipper fan name (default `ink_dryer`), speed, drying feed,
pass count and measured XY offset. The generated `SET_FAN_SPEED` commands assume
that named fan already exists. The fan runs only on lifted drying passes and is
off during ink loading, conditioning and painting. No fan pin, printer config,
controller connection or physical installation is created by this feature.

For physical wet/dry calibration, compare the same paired pattern with Drying Off,
one dedicated pass, and progressively slower/repeated passes. Record ink, paper,
fan setting, nozzle distance, pass speed/count and wait time. Inspect whether the
air stream dries ink on the brush; the proposed fixed duct/shield needs physical
validation. No software claim is made that a chosen setting makes a stroke dry.

## Implementation boundary and checks

This covers Phase 1 software, Phase 2 calibration/profile/purge tooling and
Phase 3 fan/dedicated/batch pass planning. Brush mounting, actual ink measurements,
a fixed fan/duct and wet/dry calibration still require hardware work. Phase 4
lead screw/belt/servo/counterbalance changes and speed/repeatability measurements
are not implemented. Existing Klipper configuration is unchanged.

Flow/Contour/image matching, automatic overlap, a freeform envelope editor,
multidimensional calibration, variable reload optimisation, cleaning, multicolour
and Print–Scan–Print remain later work. The current planner deliberately reloads
for every physical stroke. It shares Stamp station/travel/loading defaults and
machine conventions while keeping distance profiles separate from stamp counts.

Run from the implementation checkout:

```sh
node tools/validate-brush-ink-core.mjs
node tools/validate-brush-ink-integration.mjs
node tools/validate-brush-ink-captures.mjs # needs actual local UI captures
npm run test:ink-decay
node tools/validate-machine.mjs
node tools/validate-catalog.mjs
npm run build
npm run check:learn
```

Evidence is in `docs/brush-ink-checks.json`; native captures and full logs are in
`output/brush-ink/` in the implementation worktree. No physical job was sent.
