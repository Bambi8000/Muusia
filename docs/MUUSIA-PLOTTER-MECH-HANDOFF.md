# Muusia Plotter — Mechanical Handoff

Self-contained context for continuing the build in a new chat. Axis commissioning DONE (2026-08-11): Kraken
flashed and connected, X/Y endstops wired (NC), all four steppers wired and
verified (directions, rotation_distance, travel X=793 Y=813, first homing OK).
Workflow commissioning DONE (2026-08-12): the full Muusia → Mainsail → plot
chain is proven in an air run (canvas check frames the job, pauses with a
Continue/Abort prompt, then plots). The current paper setup uses measured
machine coordinates. Z endstop + servo DONE (2026-08-24): a real NC switch
sits on MIN3 (`^PF1`) at the top of Z travel (machine Z 0..75; homing order is
Z first, then X, then Y; the current magnetic module requires an empty dock
and empty rack before homing),
and the S0017M is mounted on the finished pen holder with tuned angles — down
80, up 135, `initial_angle: 135` so the pen is up after every restart.
PEN_UP / PEN_DOWN are `SET_SERVO` again with a `G4 P250` dwell so the servo
arrives before the stroke starts; the makeshift Z-move versions are gone.
Division of labour from here: **Z sets the coarse paper contact height**
(jog + `Z_ZERO_HERE`), **the servo does the per-stroke lift**. Details +
hard-won pitfalls in section 8 (session log). Next task: **first plot with the
real pen — the calibration figure** (100 mm square + diagonals + circle +
registration marks), which checks dimensional accuracy, corner registration,
servo timing and pen pressure on one sheet.

**Current pen-module milestone (2026-10-30):** the magnetic side-entry pickup
and return succeeded manually with one rack. The current startup now homes
with both the carriage dock and rack empty, parks at machine X0 Y450 Z75,
then waits for manual attachment of pen 1 and a normal file **Print**. The
earlier fixed-block and Plot Start instructions below are retained as history;
the current workflow and the ten-rack plan are in section 7.2. Do not home
with a pen module attached to the dock or sitting in a rack.

Working language: Finnish in chat, English in all code/GUI/docs.

---

## 1. The machine (mechanical overview)

- **Frame:** salvaged C-Carve / X-Carve (Inventables, 2015–2021 era), CNC-milled
  aluminium gantry. ~1 m × 1 m footprint (work area to be confirmed on assembly).
- **Kinematics:** 3-axis gantry. X (gantry cross-travel), Y1+Y2 (two motors, one
  per side of the gantry — dual-Y, to be driven separately for auto-square), Z.
- **Steppers:** NEMA 23, model **SM57HT51-2804AF** (Smart Automation) — 57 mm
  frame, 51 mm length, 1.8°, **2.8 A/phase**, 4-wire bipolar, 1/4" shaft, ~0.99 Nm.
  4 on the frame (X, Y1, Y2, Z) + 1 planned for brush rotation.
- **Control board:** BTT Kraken v1.1 (8× onboard TMC2160, SPI, up to 60 V) — in service since 2026-08-11.
  Port budget: X, Y1, Y2, Z, brush rotation, ink pump, nozzle sweep = 7 of 8.
- **Host:** Raspberry Pi 4.
- **PSU:** Mean Well UHP-500-24 (24 V, 20.9 A, 500 W, fanless) since 2026-09-24 —
  replaced the Meishile S-500-24 whose fan was loud. Fanless means every
  other noise is now audible; see §9.2. **Current: X/Y/Y1 run at 2.0 A RMS** (measured working value,
  2026-09-04). The earlier "moderate 1.3–1.8 A" guidance was wrong for this
  frame: at 1.4 A — half the motor's 2.8 A rating — the gantry lost steps on
  every long travel move. At 2.0 A a 23 m plot ran clean with no `ot`/`otpw`
  in `DRV_STATUS`, so there is thermal headroom. Z stays at 1.4 A; it is
  slow, lightly loaded and has never missed.
- **Software:** Klipper + Moonraker + Mainsail + KlipperScreen + Crowsnest (BRIO webcam, 1080p15) + moonraker-timelapse + Telegram bot **installed
  and running** on the Pi (hostname `viivain`, 192.168.0.57; via KIAUH,
  Jul 2026). Kraken firmware v0.13.0 flashed (STM32H723, 128KiB bootloader,
  25 MHz crystal, USB PA11/PA12 — recipe in `klipper/README.md`); real serial
  ID is in printer.cfg, Klipper reports ready. `klipper/printer.cfg` draft exists:
  official BTT pin map, slots S1=X, S2=Y-left, S3=Y-right, S4=Z, S5=brush
  (stubbed). Dual-Y homes as a pair against the single Y switch (a second
  switch on STOP2 or sensorless DIAG = future auto-square). Z has a real NC
  switch on MIN3 (`^PF1`) at the TOP of travel, added 2026-08-24: machine Z
  runs 0 (bottom of travel) .. 75 (switch). `[homing_override]` homes Z first
  — upward — then X, then Y. With the current magnetic-module workflow, both
  the carriage dock and rack must be empty before homing (§7.2). Work zero (pen contact
  height) is still a gcode offset from `Z_ZERO_HERE`, re-declared after
  pen/paper changes. The homing parameters are tight for measured reasons:
  only 2 mm from the trigger point to the mechanical end (hence
  `homing_speed: 5`, `second_homing_speed: 2`) and the lever stays depressed
  for 3–6 mm of downward travel (hence `homing_retract_dist: 10` — a shorter
  retract would start the second approach with the endstop still triggered).
  A jammed Z carriage will mimic a dead motor: it buzzes, Klipper still logs
  the steps, and the DRO advances while nothing moves — check that the screw
  turns by hand before suspecting the driver. Pen servo macros
  PEN_UP / PEN_DOWN / PEN_RELEASE live only in printer.cfg so exported G-code
  stays hardware-agnostic. Muusia side: read-only **Moonraker DRO**
  (`src/dro.jsx`) shows live position over the websocket — LAN/local only;
  Moonraker cors_domains carries the local dev origins
  (`klipper/moonraker-cors.snippet.conf`, applied on viivain). Never
  port-forward Moonraker (7125) or Mainsail (80) to the internet.
- **DRO displays:** 3× TM1637 6-digit 7-seg (X/Y/Z work coordinates), driven
  by `klipper/dro/dro_tm1637.py` — a stdlib-only Python service (systemd unit
  `dro.service`, installed and running on viivain) polling Moonraker over HTTP
  at 10 Hz (`gcode_move.gcode_position`); GPIO via python3-lgpio, TM1637
  bit-banged (2-wire, NOT I2C). **Power from 3V3 (phys 17), never 5 V** —
  the modules pull CLK/DIO up to VCC and Pi GPIO is not 5 V tolerant.
  GND = phys 39. Pin + cable-color plan (soldering in progress):

  | Display | CLK (BCM / phys / color) | DIO (BCM / phys / color) |
  |---|---|---|
  | X | GPIO5 / 29 / orange | GPIO6 / 31 / black |
  | Y | GPIO13 / 33 / white | GPIO19 / 35 / orange |
  | Z | GPIO20 / 38 / white | GPIO21 / 40 / brown |

  Power pair: red + white (red = 3V3, white = GND — confirm at hookup).
  Resolved at hookup (2026-08-24): the boards are cross-wired, so
  `DIGIT_MAP = [2, 1, 0, 5, 4, 3]`. The Z display stayed dark on the original
  GPIO26/16 pair even after swapping CLK/DIO (module and wiring were fine —
  it worked on X's pins), so Z moved to GPIO20/21. `dro.service` also needs
  `WorkingDirectory` set: lgpio writes its `.lgd-nfy*` files to CWD, which is
  `/` for a systemd unit, and the service crash-loops without it.

  The displays read `motion_report.live_position` converted to work
  coordinates (the gcode_move offset is subtracted), so they follow the
  toolhead as it actually moves rather than jumping to the queued target.
  Re-verify any wiring change with
  `python3 ~/dro-service/dro_tm1637.py --test` (stop `dro.service` first,
  both claim the same GPIO lines) and fix values in BOTH the Pi copy and
  `klipper/dro/`. The service shows `------` while Moonraker is unreachable
  or the machine is unhomed.

The pen tool is **not a router** — this is a pen/brush plotter. Loads are light;
the design concern is precision and repeatability, not cutting force.

---

## 2. Pen lift — decided components (the parts we're designing around)

The pen holder must integrate these already-chosen parts:

### Lift actuator
- **Primary servo:** SURPASS Hobby **S0017M** — 17 g, metal gear, **digital**,
  **1.8 kg·cm**, ~25T spline (comes with a metal horn). Chosen for tight hold,
  low jitter, durability over many lift cycles. PWM-controlled (Klipper `[servo]`,
  Z-profile "A" = servo lift). Powered from 5–6 V (regulator/BEC or Kraken servo
  rail) — NOT 24 V. **Bench-tested OK (2026-08-12)** on the Kraken SERVO
  header: signal = PE7 (matches the official BTT reference cfg), white =
  signal / red = 5 V / black = GND. Full 10–170° sweep clean, no buzz.
  **Pitfall:** consecutive `SET_SERVO` lines in one paste execute in
  milliseconds — the servo never moves before the next command (or a
  `PEN_RELEASE` WIDTH=0 kills the pulse). Always put `G4 P800`-class dwells
  between test moves; in production the exporter's settle delays
  (`penDelayDown`/`penDelayUp`) are mandatory in servo Z-mode, not optional.
- **Spares / prototyping:** MG90S ×5 (metal gear, 9 g).

### Servo horn
- **25T 7075-aluminium arm, 30 mm** (a 20 mm may also be on hand to try). Multiple
  holes → pick hole radius to trade lift travel vs force. Inner holes = shorter
  travel, more force, finer control.

### Carriage guidance
- **MGN9 linear rail, 100 mm** + **2× MGN9C blocks**.
- Two blocks chosen deliberately, spaced **as far apart as the carriage allows**,
  for anti-tilt rigidity — important because a brush exerts side load and the pen
  tip sits far from the rail (any block tilt is amplified at the tip).

### Linkage & return
- **Pushrod / ball-link** from the servo horn to the carriage.
- **Return spring (or gravity)** provides constant pen-down contact pressure; the
  servo lifts *against* it. (Balancing carriage weight with the spring/counterweight
  keeps the servo load low — lets the small servo handle a heavier carriage.)

### Motion geometry rule of thumb
Lift travel ≈ (horn hole radius) × (servo swing in radians).
E.g. 20 mm radius × 40° (0.70 rad) ≈ 14 mm. Typical pen lift needs only ~3–8 mm,
so short horn radius + small swing is plenty and maximizes force/precision.

---

## 3. Also mounted on the carriage (affects pen-holder design)

- **Brush rotation:** a 5th NEMA stepper will rotate a brush (for painting).
  Design the holder so a rotating-brush tool can share or swap with the pen mount.
  (Wet painting is a real use case → side stability matters, hence 2 rail blocks.)
- **Carriage camera (planned):** a small **macro / narrow-FOV USB camera** riding
  on the carriage, aimed at the **pen tip** (not for lift — just filming the tip).
  Preference is a USB endoscope/microscope-type (UVC, close focus, light, long
  flexible USB cable) over a wide-angle webcam. Leave room + a mount point and a
  cable path for it. Optional small LED for tip lighting.
- **Laser pointer (planned):** a small laser on the pen holder, now serving **two
  workflows**: (a) the magnet-jig workflow (marks magnet positions with pen up,
  see MUUSIA-MAGNET-JIG-SPEC.md) and (b) **pen offset calibration** (section 5.1).
  It sits at a fixed **offset** from the pen tip; that offset (`laserOffX/Y`)
  lives in the Muusia machine profile, not the mechanics — but the holder must
  rigidly mount the laser so the offset stays constant. The rigidity requirement
  is now hard: both workflows assume the laser never moves relative to the
  carriage between sessions.
- **Ink nozzle on sweep stepper (planned):** the tube end / dispensing needle of
  the ink blot tool (section 4) rides near the carriage on a small rotating
  stepper. Heavy parts (pump, valve, reservoir) stay on the gantry frame; only
  the light nozzle + a small stepper come near the carriage. Mount TBD in the
  carriage design.

---

## 4. Ink Blot / Air Blow tool — decided components (ordering phase)

Drops a metered ink dose on the sheet, then blows it into dendrites with a
timed compressed-air pulse from a rotatable nozzle. All parameters
deterministic and G-code-drivable: dose (µl), blow direction (°), sweep (°),
pulse duration (s). Air pressure is a **per-session constant** set on the
regulator, not a per-blot parameter.

Design tool: `public/sim/ink-blow-sim.html` (served at /Muusia/sim/ on
Pages) — interactive drop + blow simulator; parameters map 1:1 to this
hardware. Physics coefficients are uncalibrated first guesses until the
first real blot tests (50 µl per ink per paper, measure Ø + branch lengths).

### Ink dosing

| Item | Spec | Notes |
|---|---|---|
| Peristaltic pump | PENGPU **P40SMDBPT1** (NEMA17, 24 V, 1.7 A/phase, 1.8°) | Drives directly from a spare Kraken TMC2160 port. `run_current: 1.2`. Configure as Klipper extruder; calibrate `rotation_distance` so 1 E-unit = 1 µl (weigh a 10-rev water dose). Retract a few E-units after each dose to pull the meniscus back — no after-drip. |
| Pump tube | PharMed BPT 3.2×1 mm (BPT1) | Chosen over BPT2/3: ~0.19 µl/full-step resolution, smallest dead volume (~0.24 ml per 30 cm), 1000 h tube life vs. 200 h silicone, better ink solvent resistance. Tube is the only wear part — order spares. |
| Ink reservoir | 5–10 ml bottle, **vented cap** | Mounts near the pump. Vent hole is mandatory: a sealed bottle builds vacuum and doses shrink over a session. Self-priming pump → reservoir height irrelevant. |
| Mounting | Gantry frame (Z-axis backbone), **not** the pen carriage | ~310 g + reservoir is nothing to the X-Carve gantry but too much for the light pen carriage (S0017M rule). Tube run to nozzle stays ~15–30 cm. |

### Air pulse

| Item | Spec | Notes |
|---|---|---|
| Compressor | Airbrush compressor with **3–3.5 l tank**, regulator + gauge, **water trap** (AS-186/196 class) | Tank guarantees every pulse starts from identical pressure → hardware-side determinism. Water trap mandatory (condensation drop on wet media = ruined sheet). Working range est. 0.2–1.5 bar. |
| Solenoid valve | 1/8" **NPT**, 2/2-way, **NC**, direct-acting, DC 24 V 4.8 W, IP65, 100 % ED | 200 mA — any Kraken fan/heater output, Klipper `[output_pin air_valve]`. NC = fails closed. Direct-acting = works at low pressure (pilot valves need ~0.5 bar minimum). Add **1N4007 flyback diode** across the coil (bare leads, no internal diode). Buy 2 (spare / future second nozzle). |
| Fittings | 1/8" **NPT** → 6 mm push-in, ×2 + PTFE tape | NPT, not G/BSP — mixing threads leaks. Order with the valve. |
| Nozzle | Blunt dispensing needles, Luer hub, 0.5–1.5 mm ID assortment | Needle ID is a swappable physical parameter: smaller bore = harder, narrower jet at same pressure. Luer hub adapts to tube on the sweep stepper shaft. |
| Placement | Valve on gantry next to pump; valve→nozzle tube **< 30 cm** | Unpressurized volume after the valve softens pulse edges and adds tail-hiss. Compressor→valve line can be long (3 m fine), compressor sits on the floor. |

### Nozzle rotation (sweep)

A small dedicated stepper (Kraken port 7) carries the tube end / needle;
azimuth = blow direction, and rotating **during** the pulse = sweep — a
fan-spread parameter a human mouth-blower cannot reproduce repeatably.
Keep it light (small-frame stepper); mount placement is an open question in
the carriage design (section 6).

### Rejected alternatives (keep for the record)

- **8 mm micro peristaltic (€5)**: dosing resolution fine, but needs a separate
  low-current driver (TMC2160 min current too high), and ~0.5 ml/min flow means
  ~10 s per 50 µl blot. Viable as lightweight per-color satellite pumps later.
- **Fans / blowers as air source**: axial fans reach ~0.1–0.3 kPa static, ~100×
  short of the ~5–15+ kPa needed for viscous fingering; throttling a fan into a
  nozzle collapses flow instead of building pressure.
- **Electric air dusters / 100k-rpm mini turbines (~3–6 kPa)**: would produce
  soft dendrites on thin inks only; 100–300 ms spin-up/down ramps kill pulse
  repeatability, 75–85 dB, vibration. Not a valve replacement.

### Idea parked: drying fan

A separate wide, low-pressure fan (or the turbine above) as a **drying tool**,
not a blowing tool: cure fresh blots/washes between passes so the pen or the
next color doesn't smear through wet ink, and possibly soft "wind wash" moves
on watercolor. Would be a plain Klipper PWM fan output + a `DRY_WAIT`-style
macro (fan on, dwell, fan off) between plot phases. Mount so it can't blast a
still-liquid blot hard enough to move it — distance/diffuser, aim shallow.
Not ordered yet; revisit after the first wet-media sessions show real drying
times.

---

## 5. Work surface (context)

- **Phase 1 (now):** steel bed + magnets. Magnet positions are computed by a
  Muusia "Safe Areas / Magnet Jig" tool and marked physically by driving the
  carriage (pen up, laser on) to each point. → the laser above is part of this.
- **Phase 2 (later):** CNC-milled zoned vacuum table.

### 5.1 Pen offset calibration (laser, KlipperScreen)

Historical August 2026 laser-based proposal; its draft `pen-cal.cfg` is not
included in the live printer configuration. The current magnetic-module plan
uses Rotring Isograph in a normal holder as the absolute XY reference and
stores separate XY offsets for each pen and compatible holder size (§7.2).
Different pens (diameters, holders) put the tip at
slightly different XY positions — this workflow measures that per pen so all pens
follow the same line, entirely on the RPi touchscreen:

1. `PEN_CAL_MARK` — the pen draws a small **cross** at a fixed calibration point
   (cross center is easier to aim at than a dot), the carriage parks aside, laser ON.
2. Jog with the KlipperScreen Move panel until the laser dot sits on the cross center.
3. `PEN_CAL_SAVE` — an `action:prompt` touch dialog with buttons **Pen 1–12**
   (matches Muusia's pen count); the offset persists in `variables.cfg`
   via `[save_variables]`.
4. `PEN_USE PEN=n [REF=m]` before plotting — applies `SET_GCODE_OFFSET` so pen n
   follows reference pen m (default 1). Muusia's exported G-code stays offset-free;
   the correction lives entirely in Klipper at pen-change time.

**Geometry:** the measured delta per pen is `D = p − L` (pen-tip offset minus laser
offset, both relative to the carriage). `PEN_USE` applies `D_ref − D_n = p_ref − p_n`,
so the laser offset cancels and the reference pen keeps zero offset (old plots stay
in register). **Bonus:** saving the *reference* pen directly yields the Muusia
machine-profile laser offset: `laserOffX = −dx`, `laserOffY = −dy` — one calibration
feeds both this workflow and the magnet jig.

Prerequisites: paper must not move between steps 1 and 3 (magnets/tape); laser
rigidly mounted (section 3); `[output_pin laser]` pin is a TODO until the Kraken
is wired (same output the magnet jig's `laserOnCmd` uses).

**Draft configs live in `klipper/` at the repo root** (`printer.cfg`,
`pen-cal.cfg`, `KlipperScreen-pencal.conf`, `moonraker-cors.snippet.conf`,
plus a README with the firmware build recipe and the Pi↔repo sync
convention). The folder is
outside `src/` and `public/`, so it never touches the Vite build or Pages deploy;
final versions move to the Pi's `~/printer_data/config/` once the Kraken arrives,
with `klipper/` remaining the version-controlled source of truth.

### 5.2 Canvas check (laser framing)

Exported G-code can open with `CANVAS_CHECK` (macro in
`klipper/canvas-check.cfg`, included from printer.cfg): pen up, the laser
traces the job's bounding box, then the job pauses with a Continue/Abort
prompt on the touchscreen — paper size and placement get verified before a
single line is drawn. Bounds and the laser offset arrive baked into the call
by Muusia's exporter (machine-profile toggle `canvasCheckOn`, off by
default). The macro also refuses frames beyond machine travel, which doubles
as an oversized-job guard, and runs laser-dark with a console note until
`[output_pin laser]` is wired — same laser and same pin TODO as the
magnet-jig and pen-cal workflows above.

---

### 5.3 Bed alignment marks

**New drawing, plotted 2026-11-16.** Measured machine
maxima are now **X783 Y813**, with a fixed paper origin at **machine X20
Y20**. Reachable positive paper coordinates are therefore **763 × 793 mm**.
`tools/bed-marks.mjs` defaults to these measurements. A4–A2 fit in both
orientations; the A1 overhang is 48 mm in portrait and 78 mm in landscape.
The 15 mm outside corner brackets fit on both origin sides, leaving 5 mm
between their endpoints and machine zero.
Each ruler number has an inward L-shaped leader from its exact scale tick,
ending 3 mm before the numeral so the strokes remain distinct.
A 45-degree leader runs from paper (0,0) to (70,70), with `X20Y20` at its
end identifying the fixed machine coordinates of the paper origin.

Review the drawing at `output/bed-marks-2026-11-16/viivain-bed-marks.svg`.
Regenerate a true-size SVG without producing a machine program:

```sh
node tools/bed-marks.mjs --svg output/bed-marks-2026-11-16/viivain-bed-marks.svg
```

The approved drawing was uploaded as `viivain-bed-marks.gcode` and completed
without a reported Klipper error (file duration 17 min 11 s). XYZ homing was
performed first, needle mode was disabled for the refitted marker, and
`PAPER_ZERO` was set at machine X20 Y20. The user confirmed using the usual
drawing height, saved machine Z7. After the final return, the marker was
raised to machine Z75; the verified stationary end position is X20 Y20 Z75.
The run log and final machine state are in the drawing's output directory.

The fixed origin is active for the current session. Persistent Klipper
configuration still has X travel 793 and default paper origin X7 Y100, so a
restart/default reset does not preserve the new XY origin. Before rerunning,
establish X20 Y20 with `PAPER_ZERO` and verify the saved drawing height for
the fitted marker. G-code generation uses `PLOT_GO` and does not home again.

#### Previous marks (drawn 2026-09-22)

The steel bed carries permanent paper-alignment marks, drawn by the machine
itself with a Texmark 500 marker from `tools/bed-marks.mjs` (living tool,
deterministic; regenerate with `node tools/bed-marks.mjs --out
~/Desktop/bed-marks.gcode` and run it after PLOT_START with no paper on the
bed — work Z0 is the steel because the fixed block stands on it). All
coordinates are in the paper frame PLOT_START sets up (machine 42,20), so the
marks and every Muusia export share one origin corner.

What is on the bed:

- Baselines x=0 and y=0 over the reachable area, 10 mm outward ticks every
  50 mm, 12 mm numbers every 100 mm just inside the lines. Numbers that would
  touch a format edge are deliberately absent (300 and 600 on X, 600 on Y).
- A4, A3, A2 in portrait (P) and landscape (L): the two far edges as 15/15 mm
  dashed lines (overlapping spans inked once), L-brackets at the three
  non-origin corners with legs continuing the edges 15 mm outside the sheet
  so the corners stay visible under paper, 18 mm label at the far corner.
- A1 partial: A1 P (594×841) right-edge guide + `TOP +48`; A1 L (841×594)
  top-edge guide + `RIGHT +90`. A1 lies on the bed but overhangs the
  reachable area by that much in either orientation.
- `MAX 751X793` at the reachable-area corner.

Reachable area from the paper origin is **751 × 793 mm** (position_max
793 × 813 minus the 42/20 origin). A4–A2 fit in both orientations; A1 never
fits fully (841 > 813 in any orientation); A0 is out. Largest full-reach
sheet: a cut 751 × 793 or a 610 mm roll × 793.

Tool options worth knowing: `--passes 2` (double-ink for a weak marker),
`--text` (label height, numbers 2/3 of it), `--a1 0`, `--origin`/`--travel`
if PLOT_START or position_max change, `--clear N` re-enables an exclusion of
outward marks near the origin corner (default off — the Z block does not reach
them).

## 6. What to design next

Design the **pen holder / carriage assembly** that ties the above together:

Open design questions to work through:
1. **Carriage plate:** geometry mounting the 2× MGN9C blocks + pen holder + (later)
   brush tool + camera mount + laser mount. Material (3D-printed vs milled ally).
2. **Lift kinematics:** horn hole radius + servo swing → desired lift height; where
   the pushrod attaches to the carriage; up/down angle limits for the servo.
3. **Pen retention:** how the pen/marker is clamped (spring-loaded plunge? fixed?
   quick-swap?). Constant contact pressure via spring — spring rate vs desired pen
   force on paper.
4. **Return mechanism:** spring vs gravity; where the spring anchors; how to balance
   carriage weight so the S0017M isn't overworked.
5. **Rail mounting:** how the MGN9 rail fixes to the Z/gantry; orientation (vertical
   travel); block spacing.
6. **Tool sharing/swap:** pen vs rotating brush — one carriage that swaps, or
   parallel mounts.
7. **Camera + laser mounts:** rigid, offset-stable positions; cable routing into a
   drag chain.
8. **Ink nozzle sweep mount:** where the small nozzle-rotation stepper lives
   (carriage vs Z backbone with the nozzle reaching down), keeping the carriage
   light and the nozzle→blot geometry repeatable.

Constraints to respect:
- Keep carriage **light** (small servo, less inertia on the moving gantry).
- Keep pen tip, laser, and camera in **rigid, repeatable** relative positions.
- Lift only needs a few mm of vertical travel; favor force/precision over range.
- Everything Daniel builds is confirmed visually/iteratively before committing;
  he has a 3D printer and a CNC mill available for fabrication.

---

## 7. Job workflow (proven 2026-08-12, air run end to end)

This section records the older workflow. For the current magnetic
pen-module startup, use section 7.2. Muusia's machine profile keeps **Origin X/Y at 0** —
paper placement is entirely a machine-side operation now.

1. Boot → `G28` once (homes XY, gives Z a starting zero).
2. Paper on the bed → jog the tool (later: laser dot) to the paper corner
   that is the job's (0,0) → **PAPER_ZERO** (KlipperScreen/Mainsail macro
   button; `SET_GCODE_OFFSET` from the jogged position — survives `G28 X Y`,
   cleared by **PAPER_ZERO_CLEAR** or FIRMWARE_RESTART).
3. Pen in → establish paper Z0 from the measured machine height. The current
   machine uses the `paper_z` value in `_PEN1_GEOMETRY`; `PLOT_GO` applies the
   paper frame before lowering to plotting height. `PAPER_ZERO_CLEAR` clears
   XY and Z offsets.
4. Upload the exported file to Mainsail → print. The file's `G28 X Y` re-homes
   XY only, which remains the exporter default. Since the real Z switch was
   added a bare `G28` is no longer destructive — it homes Z upward against the
   switch and the `Z_ZERO_HERE` gcode offset persists — but the exporter has
   not been changed and this has not been verified on a live job, so treat
   `G28 X Y` as the contract for now. CLEAR_PAUSE resets stale
   pause state, CANVAS_CHECK traces the job bounds (pen up), the job pauses
   with the Continue/Abort prompt, Continue plots, and the Telegram bot
   delivers a timelapse video at the end.

Recommended Muusia profile fields (both zMode profiles):

```
START G-CODE                     END G-CODE
G21 ; mm                         RESPOND PREFIX=timelapse MSG=stop
G90 ; absolute                   RESPOND PREFIX=timelapse MSG=create
G28 X Y                          G0 X0 Y0
CLEAR_PAUSE
RESPOND PREFIX=timelapse MSG=start
```

Muusia profile gotchas (until profiles auto-persist — roadmap item in
MUUSIA-HANDOFF): profiles live in per-origin browser localStorage. Editing on
localhost:5173 does not touch a file:// dist or Pages. **Set default** after
every profile edit, verify with a browser refresh, and keep a calibrated
profile exported (`.muusia-machine.json`, Machine setup export button) in the
repo. Two test runs were lost to a reverted profile before this was pinned
down.

---

### 7.1 KlipperScreen — plotter menus (2026-09-22)

The touchscreen no longer shows the 3D-printer defaults. `klipper/viivain-screen.conf`
(repo, live copy in `~/printer_data/config/`) is pulled in by a single
`[include viivain-screen.conf]` line at the top of `KlipperScreen.conf`, so
KlipperScreen's own auto-generated section in that file survives edits.
`[main] use_default_menu: False` replaces the default menu; `auto_open_extrude:
False` stops the Extrude panel popping up when a job pauses for a pen change.

- **Current idle menu**: Pen Up, Pen Down, Prepare, Pen Setup, Print (file browser), Move (jog + homing),
  Macros (every macro without a leading underscore), Console, More (Motors Off,
  Pen Release, Restart Klipper, Settings, Network, Update).
- **Pen Setup** on the idle home screen opens a native two-column panel with
  reported dock/rack status, Manual/Automatic mode, rack assignment and enable
  controls, pen names, and normal/large XY offsets. It calls the existing
  non-motion Klipper setup macros and is disabled for edits during a job.
- There is no separate Print Start button or `PRINT_START` macro. The selected
  file's `PLOT_GO` start command initializes the measured paper frame after
  manual pen attachment. `PLOT_START` remains an internal job-setup macro and
  does not home the loaded dock.
- **Job menu** (5 buttons, the menu button on the job status page — also
  while paused at an M0 pen change): Pen Up, Pen Down, Move, Macros, Console.
  Resume/Cancel stay on the job status page itself.
- Macro buttons carry `enable: {{ 'NAME' in printer.gcode_macros.list }}` so a
  renamed macro hides its button instead of breaking the menu.
- Icons are file names in `~/KlipperScreen/styles/z-bolt/images/`; a missing
  icon renders a blank button.
- Deploy: `scp klipper/viivain-screen.conf viivain:~/printer_data/config/` then
  `curl -X POST "http://viivain:7125/machine/services/restart?service=KlipperScreen"`
  (Moonraker manages the service — no sudo). Check
  `grep -a 'Config path\|Traceback' ~/printer_data/logs/KlipperScreen.log | tail`.
- **Trap:** `PEN_UP`/`PEN_DOWN` are defined in both `printer.cfg` and the
  not-yet-included `pen-cal.cfg`. Klipper refuses duplicate sections — remove
  them from pen-cal.cfg before ever including it (§5.1).

### 7.2 Magnetic pen modules: one-rack proof and ten-rack plan (2026-10-30)

**Live drawing-height update (2026-11-03):** the persistent global drawing
height is machine **Z7.0 mm**, stored as `draw_z_machine` in Klipper's saved
variables. `PLOT_HEIGHT` converts that machine height through the active
paper-Z offset. With the current paper reference at machine Z8.5, the command
is work Z−1.5. `SET_DRAW_Z Z=...` changes the saved height without moving the
machine; `DRAW_Z_STATUS` reports it. The new value applies on the next
`PLOT_HEIGHT` and remains in effect across restarts until changed again.
The same day's start-flow fix makes `PAPER_ZERO` a supported step between
`PREPARE` and selecting a file. Move the lifted, attached pen to the chosen
paper XY corner at machine Z71 or higher, run `PAPER_ZERO`, then select the
file and press Print. Its `PLOT_GO` calls `PLOT_START` automatically and keeps
that XY zero; no separate Plot Start button is needed. A Klipper restart clears
the chosen paper XY zero, so repeat `PAPER_ZERO` afterward. Gentle protection
does not block a job; its ignored `GENTLE_OFF` message means the operator speed
lock remains active.

**Proven mechanically:** the carriage dock engages a pen module by entering
from the Y direction into its cross and magnets. The first module was picked
up, left in rack 1, and picked up again while the operator inspected each
stage. The first approach from above was rejected: the central cross requires
side entry. The tested rack-1 center in **machine coordinates** is X41.5,
Y2.5, Z18.0; the entry point is X41.5, Y17.5, Z18.0. Pickup slides Y−15 mm,
lifts to machine Z62.5, then exits toward the paper. Return lowers at the
rack center, slides Y+15 mm to release the magnets, then lifts the empty dock.
The initial user-supplied paper-relative rack X was corrected by −3 mm during
physical alignment. These are measured values for rack 1 only.

**Current installed startup:** both the carriage dock and rack 1 must be
physically empty before power-up, Klipper restart, or `PREPARE`. The startup
hook runs `PREPARE`: PEN_UP, Z-first homing, clear prior offsets, park at
machine X0 Y450 Z75, then PEN_DOWN for manual attachment of pen 1. The
operator attaches the module to the dock, leaves rack 1 empty, selects a
G-code file, and presses **Print**. The Gentle profile begins with `PLOT_GO`;
on the first job it sets paper work zero to measured machine X42 Y29 Z8.5,
raises to machine Z62.5, enters the paper at work X0 Y7.5, and lowers to
work Z0 with the servo lifted. There is no separate Print Start step.
`PICK_UP_1` and `LEAVE_1` are installed in `klipper/pen-change.cfg` and were
checked offline for command order and guards; the physical trial above used
Mainsail console moves, so the new macros still need a supervised live test.
Only rack 1 is installed. `M0` still pauses for a manual change; automatic
selection of a second pen has not been built.

**Ten-rack layout:** the front edge has room for ten racks. Rack numbers must
match Muusia pen numbers: rack 1 ↔ pen 1 through rack 10 ↔ pen 10. Racks
**1–6 take normal holders** and racks **7–10 take large holders**. Normal and
large racks are physically different. Rack 1 is the only mounted and
measured one; the other nine await 3D printing and individual X-position
measurement. The intended family shares the same Y, Z, side-entry distance,
and clearance height, with X varying by rack. Verify every rack before
enabling it; do not extrapolate its X from the first rack alone.

**Pen identity and alignment:** a rack has fixed machine geometry and an
occupancy state. A pen record has a stable name/ID, color, type/tip, and the
holder sizes it fits. A pen may fit a normal holder, a large holder, or both.
The XY correction belongs to the **pen + holder-size combination**, not to
the rack number. Rotring Isograph in a **normal holder** is the absolute
reference at X0/Y0. Rotring in a large holder needs its own measured XY
correction, as does every other compatible pen/holder combination. The Z jig
sets every pen against a known block when it is installed in a holder; paper
Z0 is shared, so no per-pen Z offset is planned. Keep paper-origin offsets,
pen-tip XY offsets, and rack machine positions separate so drawing alignment
cannot alter pickup or return geometry.

**Planned operator setup:** KlipperScreen should show the dock and ten
numbered racks, the pen assigned to each occupied rack, and each holder's
size. Everyday use should be a quick assignment from a small saved pen
library; XY calibration is a separate, infrequent operation. The dock starts
with pen 1 attached and rack 1 empty after the empty-machine homing. For now,
the [browser mockup](../mockups/pen-rack/index.html) demonstrates the setup:
rack 1 is active, racks 2–10 are future placeholders, and each pen may hold
different normal/large XY corrections. Its state is browser-local only and it
sends no commands to Klipper. Before future automatic changes, Muusia's
exported file must identify the next pen with an executable command; the
current `M0 ; CHANGE PEN -> n` comment only pauses and cannot select a rack.
Because there is no physical module-identity sensor, the operator must keep
the displayed dock/rack assignments consistent with the actual modules.

## 8. Session log 2026-08-12 — workflow commissioning (keep the pitfalls)

- **CANVAS_CHECK pause blew through silently at first.** Root cause chain:
  (a) Klipper's pause state can be stale, making `PAUSE` a silent no-op
  ("Print already paused") — `CLEAR_PAUSE` in start G-code is the standard
  insurance and is now in the profile startG; (b) two runs were red herrings
  caused by the profile reverting (see localStorage gotcha above), exporting
  without the canvas-check toggle at all. An isolated pause-test.gcode
  (G28 / CLEAR_PAUSE / PAUSE / moves) proved the Klipper side worked and
  bisected the problem to the exported file. The prompt needs `[respond]` —
  mainsail.cfg already provides it (`grep -n '^\[respond\]'`, not
  `grep -l respond`, which matches comments).
- **Telegram-bot timelapse never took a single frame — structural, not a
  glitch.** Klipper's `print_stats.print_duration` is tied to primary-extruder
  filament tracking and stays 0 forever on an extruderless plotter; the bot's
  auto mode guards every frame with `printing_duration > 0`, so auto/time/
  height lapsing can never fire on this machine. Fix (no code): telegram.conf
  `[timelapse] manual_mode: true`, then `RESPOND PREFIX=timelapse MSG=start`
  in startG raises the lapse `_running` flag — after which the configured
  `time: 2` interval timer runs normally — and `MSG=stop` + `MSG=create` in
  endG build and send the video. Manual mode also means nothing renders
  without the explicit `create`. Rendering ~200 frames takes minutes on the
  Pi 4 ("Images recoded n/m" progress in chat is normal). Debugging:
  `[bot] debug: true` + `~/printer_data/logs/telegram.log`; the five guard
  messages in `timelapse.py take_lapse_photo` name the exact blocker
  ("lapse is not running" = start handshake missing; "zero print duration" =
  auto mode on a plotter). Frames land in
  `~/moonraker-telegram-bot-timelapse/<file>_<date>/`.
- The bot is **not under KIAUH** — update via `cd ~/moonraker-telegram-bot &&
  git pull && ./scripts/install.sh`. Upstream has been idle since 2025-01;
  treat the bot as frozen. **Mainsail's Timelapse tab belongs to
  moonraker-timelapse** — a completely separate, maintained system, currently
  unused (its Hyperlapse mode is the plan-B video path; it clocks off
  Moonraker job state, not print_duration).
- Roadmap idea recorded in the app HANDOFF: exporter emits `MSG=photo` per
  pen lift (`time: 0` in the bot) so the video grows one path at a time —
  aesthetic upgrade, not a fix.
- Klipper 0.13.0-718 was left un-updated on purpose mid-commissioning (host
  update can demand an MCU reflash; the Kraken flashes via SD card).

---

- **A temporary macro that moves Z + an automatic timeout = a 70 mm plunge.**
  While there was no Z switch, PEN_UP was a stand-in `G1 Z5` (absolute), which
  was correct when Z=0 meant paper contact. Adding the real endstop changed
  the meaning of Z=5 to "5 mm off the bottom of travel", and
  `[idle_timeout] gcode: PEN_UP / M84` then drove Z from the homed 75 down to
  5 by itself after 30 min of idling — pen straight into the sheet, then M84
  dropped the homing so the evidence was gone. Lesson: when a macro is a
  stand-in for missing hardware, audit **every** automatic caller of it
  (idle_timeout, start/end G-code, homing_override) before changing the
  coordinate system underneath it.
- **A jammed Z carriage is indistinguishable from a dead driver over the
  wire.** A tight carriage buzzed, refused to move, and Klipper cheerfully
  logged the steps — `DUMP_TMC` was clean (`GSTAT: 00000000`, no open-load,
  `LOST_STEPS: 0`, MSCNT advancing) and the DRO counted up to a position the
  machine never reached. Always check the screw turns by hand (`M84` first)
  before suspecting electronics.
- **Servos are open loop — there is no way to read the current angle.** With
  the servo already bolted to the holder and its position unknown, the safe
  order is: `PEN_RELEASE` (kill the pulse so it stops fighting whatever it is
  jammed against), `G28 Z` to park the pen 75 mm up where it cannot reach
  anything, remove the pen from the holder, then step 5° at a time with
  `G4 P800` dwells to find which way the angle grows. Consecutive `SET_SERVO`
  lines pasted as a block execute in milliseconds and look like nothing
  happened — the dwells are what make the test observable. Avoid 0° / 180°:
  the configured pulse range is wider than most servos' real travel, so the
  ends can stall the gears. If the working range lands near an end, move the
  horn a tooth on the spline instead of stretching the config.

## 9. Session log 2026-09-04 — the lost-steps hunt (read this before tuning motion)

The first long plots (23 m, 60 paths, 16 min) failed the same way every run:
somewhere mid-job the machine chattered, then everything after that point was
drawn shifted, and the pen ended up dragging across the Z reference block.
The cause was **motor current too low**, but it took a long detour to get
there — so the elimination order matters more than the answer.

**The one measurement that splits the problem in two.** Run `GET_POSITION`
while the fault is live (pause the job, don't home — homing destroys the
evidence) and compare three things: the `stepper` line (Klipper's machine
position), `gcode base` (the active offsets), and where the carriage
physically is.

- `gcode base` changed from what PLOT_START set → **software**: something
  wiped or stacked an offset mid-job.
- `gcode base` unchanged but `stepper` disagrees with the physical carriage →
  **mechanical/dynamic**: steps were lost. Klipper has no idea and the logs
  stay clean, because sending pulses that the motor fails to follow is not an
  error condition.

In the failing run `gcode base` read X42 Y20 Z11 — exactly what PLOT_START
set — while the carriage sat ~25 mm further out in X than Klipper believed.
That settled it: lost steps, and the shortfall pointed along the direction of
travel, i.e. the carriage never completed the big moves toward low
coordinates.

**Do not trust `LOST_STEPS` in `DUMP_TMC`.** It read `00000000` through every
failed plot. It reflects stallGuard bookkeeping, not "the motor failed to keep
up", and it is meaningless without the stallGuard/coolStep registers
configured. `GSTAT` was clean too.

**False leads, and why each was wrong** (all cost real time):

- *Timelapse park moving the head.* `timelapse.cfg` really does contain
  `SET_GCODE_OFFSET X=0 Y=0`, which would wipe PAPER_ZERO — but it sits
  inside the park branch, `variable_park: {'enable': False}`, and Mainsail's
  Timelapse was `Enabled: off` anyway. A `grep -c TIMELAPSE_TAKE_FRAME` on
  klippy.log returned 210 and looked damning; those were config-dump lines,
  not executed commands. **klippy.log does not log executed G-code**, so
  grepping it cannot prove a command did or did not run.
- *Collision with the Z block.* Plausible on paper (the block is 100×100 mm at
  the machine origin, the paper origin was X42 Y20 inside its footprint), and
  there were pen marks on the block — but those were a *consequence*: once the
  coordinate frame had shifted, the pen was driven over the block. The
  carriage never actually struck it.
- *The G-code file.* Analysed in full: longest pen-down segment 7.94 mm, no
  jumps, no `G92`/`SET_KINEMATIC_POSITION`/`SET_GCODE_OFFSET`, all coordinates
  in range. The unwanted straight lines on paper were not in the file.
- *Paper movement.* The sheet was held by magnets and did not move.
- *`max_accel` too high.* 1500 was genuinely wrong for this gantry and was
  lowered to 500, but the fault survived the change — which was the clue that
  it was a torque limit, not an acceleration limit.

**The tell that identifies it as current, not speed.** The failure landed on
the same paths every run: the ones entered by a ~286 mm travel hop from the
far right of the canvas to the bottom-left corner. Long moves are the ones
that reach full velocity and therefore demand the most from the motors when
decelerating; short moves never get there. When the fault persisted at 50 mm/s
travel and 500 mm/s² accel, speed was no longer a credible explanation.

**Motion settings that produce clean plots** (2026-09-04; motion limits raised 2026-09-22, see §9.1):

| Setting | Value | Where |
|---|---|---|
| `run_current` X/Y/Y1 | **2.0 A** | printer.cfg `[tmc5160 stepper_*]` |
| `run_current` Z | 1.4 A | printer.cfg |
| `hold_current` X/Y/Y1 | **0.7 A** | printer.cfg — spreadCycle standstill hiss at 2.0 A hold; 0.7 tested silent (§9.2) |
| `stealthchop_threshold` X/Y/Y1 | **0** (spreadCycle) | printer.cfg — stealthChop dropped steps on short fast pen-lift moves. NOTE: this row was recorded on 2026-09-04 but the live cfg still read 999999 until 2026-09-22 (§9.1) — verify with grep, not with this table |
| `stealthchop_threshold` Z | 999999 (stealth) | printer.cfg — quiet, and Z is slow |
| `max_accel` | **500** | printer.cfg `[printer]` — speed ladder 2026-09-22: 800 faint ringing, 1200 visible ringing, 1800+ lost steps |
| `max_velocity` | **150** | printer.cfg `[printer]` — speed ladder 2026-09-22: clean to 150 mm/s at 500 mm/s², three sheets |
| `max_z_velocity` | 5 | printer.cfg — ACME screw resonates audibly above ~5 mm/s |
| `max_z_accel` | 60 | printer.cfg |
| Draw F | 3600 | Muusia profile (60 mm/s; text and lines were clean at 150 mm/s, raise per pen) |
| Travel F | 9000 | Muusia profile (150 mm/s) |

Room to move: current has thermal headroom to ~2.2 A if a heavier tool needs
it. Velocity and accel were measured on 2026-09-22 (§9.1): velocity is not the
limit up to 150 mm/s, accel is — 500 is the ceiling for a clean line on this
gantry until the ringing is addressed (input shaper or stiffening).

### 9.1 Speed ladder 2026-09-22 — motion limits measured

Belts tightened, calibration sheet clean, so the limits from §9 were raised
with a purpose-built test instead of guessing. `tools/speed-ladder.mjs`
(living tool) writes a G-code file in the Viivain dialect that steps
`SET_VELOCITY_LIMIT` through a ladder of velocity/accel pairs, one A4 row per
stage, row 0 = current cfg as the control. Nothing touches printer.cfg during
the test; the file restores base limits at the end.

```
node tools/speed-ladder.mjs --v 60,80,100,120,150 --a 500 --out ~/Desktop/ladder-v.gcode
node tools/speed-ladder.mjs --v 150 --a 500,800,1200,1800,2500 --out ~/Desktop/ladder-a.gcode
```

Header: `G28 X Y`, `CLEAR_PAUSE`, `PEN_UP`, `PLOT_HEIGHT`, optional `--z`
for felt-tip preload. Each row: a `+` anchor at base limits → stage limits →
hop comb (6 pen-up hops to far sheet corners/edges, a tick after each; uneven
pitch = lost steps on long travels) → nested squares (corner ringing, closure
gap) → zigzag (reversals) → circle (belt slack) → long shallow diagonal at
speed (wobble, ink) → base limits → `×` over the `+`. **A clean 8-point star
means the stage lost nothing; the offset of × from + is that stage's error in
mm with its direction.** A + at the sheet origin before stage 0 and a × after
the last stage give the whole-run error.

**Findings (three sheets):**

- **Live cfg had X/Y/Y1 in stealthChop** (`stealthchop_threshold: 999999`)
  although the §9 table recorded 0 — the table is not the cfg, grep the live
  file. On the first velocity ladder the control row 60/500 lost ~4 mm in Y
  on its first long hop while every faster row was clean. stealthChop's
  autotune on the first moves after power-on was a plausible story, but it is
  **not established**: the attempted switch to spreadCycle never reached the
  Pi (the awk edit was never applied — klippy.log's per-start config dumps
  show 999999 at every start until 12:10), so all three measurement sheets
  ran in stealthChop, and the "confirming" re-run changed nothing. The 4 mm
  loss did not recur on the next three sheets: recorded as a one-off, cause
  unknown. X/Y/Y1 were switched to spreadCycle at 12:10 after the
  measurements, on §9's standing recommendation and because stealthChop is
  the wrong mode for fast travel; a fourth velocity ladder in spreadCycle was
  clean on every row. **Lesson: before crediting a re-run to a cfg change,
  check klippy.log — `grep -a -n -E '^Start printer at|^<setting>'` shows what
  each start actually loaded.**
- **Velocity is not the limit.** 60→150 mm/s at 500 mm/s²: every cross a
  clean star, squares/zigzags/text clean, ink kept up at 150 mm/s draw.
  Repeated on a third sheet (stealthChop) and a fourth (spreadCycle).
  `max_velocity: 150`.
- **Accel is the limit, and line quality fails before steps do.** At 150 mm/s:
  A500 clean; A800 crosses clean, faint wave in square sides; A1200 visible
  ringing in squares and zigzag, cross a hair off; A1800 and A2500 crosses
  off by mm, the long diagonal wavy along its whole length (the 4.5 mm sprint
  to 150 excites the gantry and it does not damp out). `max_accel: 500` —
  800 is usable if time matters, at a small cost in line smoothness.
- **Residual ringing after long X travels.** The tick drawn after the pure-X
  hop was faintly wavy on every row regardless of speed on the three
  stealthChop sheets (X-direction, ~0.1–0.3 mm, varying sheet to sheet with
  no cfg change) and absent on the one spreadCycle sheet — one observation,
  not yet a conclusion: the carriage may still ring
  when the servo drops the pen 250 ms after arrival. Not a limit — a settle
  issue. Knobs: Muusia profile *settle before draw* (`penDelayDown`), or
  Klipper `[input_shaper]` (ring frequency estimated 30–50 Hz from the tick
  waves; measure properly before configuring). Input shaper is also the
  prerequisite for ever raising accel past 500.
- Watch item: the V60 diagonal showed a small kink near X≈245 mm on two
  sheets and none on the third or fourth — not deterministic, not acted on.

**Applied 2026-09-22:** `max_velocity: 150`, `max_accel: 500` (12:09) and
`stealthchop_threshold: 0` on X/Y/Y1 (12:10, after all ladder measurements;
klipper/printer.cfg synced to the Pi, RESTART, verified in klippy.log).
Muusia profile: Draw F 3600, Travel F 9000.

### 9.2 Standstill hiss — hold_current (2026-09-24)

After the fanless PSU went in, the XY motors hissed whenever they were
enabled and standing still; `M84` silenced it. Two things had changed in the
same week (spreadCycle on 09-22, PSU on 09-24), so it was tested at runtime
before touching cfg: `SET_TMC_CURRENT STEPPER=stepper_x CURRENT=2.0
HOLDCURRENT=0.7` (and y, y1) silenced it — the source is the spreadCycle
chopper at full 2.0 A hold current, not the PSU. stealthChop is silent at
standstill but is the wrong mode for moving (§9.1), so the fix is
`hold_current: 0.7` on X/Y/Y1: silent, less idle heat. Holding torque at 0.7 A
is lower — if a plot ever resumes misaligned after an M0 pen change, suspect
the carriage having been pushed during the change and raise hold_current to
1.0 before anything else. Not applied: `stealthchop_threshold: 10` (stealth below
10 mm/s) would be fully silent but switches chopper mode at the start of
every move under load, which Klipper's TMC docs warn about.

Second-guess tool for any noise question: `SET_TMC_CURRENT … HOLDCURRENT=`
and `SET_TMC_FIELD STEPPER=… FIELD=en_pwm_mode VALUE=1` are runtime and
reversible with `FIRMWARE_RESTART`; if neither changes the sound but `M84`
does, listen to the PSU (coil whine under load).

### 9.3 Broken technical pen - leaving the fixed Z block (2026-10-04)

A 0.35 mm technical-pen tip snapped at job start. The block top carried many
colours of streaks from one point (the home position) running ~50 mm to the
block's corner, where a doubled, over-the-edge tape made a small step: every
job start had dragged its pen across the block, and the needle was the first
tip that could not take it. Speed was the trigger, not the cause.

Numbers: servo lift (pen-down to pen-up tip) is **~10 mm**; the block is
8.0 mm plus 0.5 mm of double-sided tape = **8.5 mm** (`block_h` corrected from
8.0, which had put work Z0 half a millimetre above the steel). A lifted pen at
plot height clears the block top by **~1.5 mm** - no margin for pen seating,
felt-tip preload or tape. The profile startG was `G21 / G90 / CLEAR_PAUSE /
PLOT_HEIGHT / RESPOND timelapse`, so Z dropped 8 mm with the pen still on the
block; then the exporter emitted `SET_SERVO ... ANGLE=135` with no dwell and
`G0 ... F9000` on the next line, so the gantry accelerated while the servo
was still swinging the spring-loaded pen. At 500 mm/s2 a 300-400 ms swing is
25-40 mm of dragging - the length of the streaks.

Fix, all four parts shipped together:
- **`PLOT_GO`** (printer.cfg): PEN_UP with dwell, Z to block top + 6 mm, XY at
  10 mm/s to an apron at work (10, 0), then PLOT_HEIGHT. Called from every
  profile's startG **instead of PLOT_HEIGHT**, and by RESUME
  (`user_resume_macro`) so a pen change restores with a flat move at plot
  height rather than a diagonal from the block top. Idempotent when already
  off the block.
- **Gentle speed limits** (printer.cfg): SET_VELOCITY_LIMIT 50 mm/s,
  250 mm/s2, SCV 2. As of 2026-11-02, `GENTLE_ON` locks these limits across
  jobs and Klipper restarts. A file's `GENTLE_OFF`, including cancellation,
  cannot remove the lock; `GENTLE_UNLOCK CONFIRM=YES` explicitly restores
  normal limits. New Muusia exports use `_GENTLE_JOB_ON` for job-only limits.
- **Muusia** exporter: a settle dwell (`penDelayUp`) after the very first
  pen-up, before the first travel; new preset **C - Gentle (technical pen)**
  (F1200 / F3000, settle 300 / 350, `_GENTLE_JOB_ON` + PLOT_GO in current
  startG, GENTLE_OFF in endG). Existing saved profiles with `GENTLE_ON`
  activate the persistent lock, which is safe but requires an explicit unlock
  for later normal-speed work. Existing saved profiles must swap PLOT_HEIGHT
  -> PLOT_GO by hand (profiles live in the patch file, not in the app).
- Block edges stripped of over-the-edge tape: a smooth surface costs a dragged
  tip its coating, a step costs the needle.

Rule from this: **nothing lowers Z and nothing travels fast while over the
block.** The block does not reach the paper area (it ends ~20 mm before work
X0), so the only exposure is the departure - and that is PLOT_GO's job.

## 10. Related project docs (software side — not needed for mechanics)
- MUUSIA-MAGNET-JIG-SPEC.md — the Safe Areas / laser magnet-jig software feature.
- MUUSIA-HANDOFF.md — the Muusia app (node-graph editor) architecture.
