# klipper/ — machine-side configs

The opt-in rigid-needle mode and its commissioning steps are documented in
[Needle setup](../docs/needle/README.md). Paper surface is work Z0. Older
profiles retain the 2 mm limit until explicitly updated. Check the linked
profile notes for the 3 mm limit and 5 mm lift and verify machine compatibility.
The needle configuration was installed on viivain on 2026-10-17 after a
backup and validation with its installed Jinja2/Mainsail. Klipper restarted
successfully and reports ready; needle mode remains off and uncalibrated.
No axis motion commands or physical needle tests were run; the needle holder
has not yet been built.

Klipper / Moonraker / KlipperScreen configuration for the X-Carve + BTT Kraken
plotter build. Parts written **before the Kraken is physically wired** carry
TODO markers (placeholder serial ID, unverified directions/travels). Do not
deploy blindly.

| File | What | Status |
|---|---|---|
| `printer.cfg` | Full machine config: Kraken v1.1 pin map (official BTT reference), X + dual-Y (single Y switch, motors home as a pair) + Z (no switch — virtual homing via `[homing_override]`), TMC2160-over-tmc5160 SPI sections, pen servo + `PEN_UP`/`PEN_DOWN`/`PEN_RELEASE`/`Z_ZERO_HERE` macros, S5 brush stepper stubbed out. | Draft — TODOs: MCU serial ID, directions, travels, rotation_distances |
| `moonraker-cors.snippet.conf` | Lines to merge into the existing `[authorization]` section of `moonraker.conf` on the Pi — enables the Muusia DRO websocket from local dev origins. Restart Moonraker after applying. | Applied on viivain 2026-07-31 |
| `dro/` | TM1637 DRO service: `dro_tm1637.py` (stdlib + python3-lgpio; polls Moonraker HTTP 10 Hz for `motion_report.live_position`, converted to work coordinates via the gcode_move offset, so the displays follow real motion rather than the queued target; bit-banged TM1637, `--test` mode for solder/digit-order checks) + `dro.service` systemd unit (`WorkingDirectory` required - lgpio writes its `.lgd-nfy*` files to CWD). Pin/cable plan in MECH handoff §1. Power from 3V3 only. | Verified on viivain 2026-08-24: DIGIT_MAP = [2,1,0,5,4,3] (cross-wired boards), Z display on BCM 20/21 (phys 38/40), live readout running |
| `crowsnest.conf` | Crowsnest webcam config: Logitech BRIO via by-id path, 1080p@15fps MJPG, ustreamer on port 8080 (`/webcam/?action=stream`). | Installed and streaming on viivain 2026-08-12 |
| `moonraker.conf` | Moonraker config; timelapse component disabled because its Klipper macros are not loaded. | Synced from viivain 2026-11-02 |
| `telegram.conf.example` | Sanitized template for moonraker-telegram-bot (status/photo notifications; timelapse disabled). Real `telegram.conf` with bot token + chat id lives only on the Pi and is gitignored. | Bot running on viivain 2026-11-02 |
| `canvas-check.cfg` | `CANVAS_CHECK` macro — laser-framed job-bounds check: travel guard, Continue/Abort touch prompt, laser-dark smoke mode until the laser pin exists. Called from Muusia's exported G-code (profile toggle `canvasCheckOn`, v2.53). | Draft — laser pin TODO; motion untested until the Kraken |
| `pen-cal.cfg` | Laser-guided pen offset calibration macros (`PEN_CAL_MARK` / `PEN_CAL_SAVE` / `PEN_CAL_SET` / `PEN_USE`). 12 pens, matching Muusia. | Draft — laser pin + PEN_UP/DOWN stubs are TODO |
| `KlipperScreen-pencal.conf` | Optional Pen Cal menu for KlipperScreen | Draft |

See MUUSIA-PLOTTER-MECH-HANDOFF.md §5.1 for the pen-cal workflow and offset math.

## Magnetic pen dock and pen changes

The machine dock holds one pen holder. A holder rests in a numbered rack.
`printer.cfg` includes `prepare.cfg`, `pen-change.cfg` and `pen-manager.cfg`.
Five seconds after Klipper becomes ready, `PREPARE` homes and parks at machine
**X0 Y450 Z75** with the servo at `PEN_DOWN`. Homing is now physically safe
with a holder attached. Put the first holder in the dock, leave rack 1 empty,
then either use the default paper origin at machine **X7 Y100** or jog the
lifted pen to a new paper corner and run `PAPER_ZERO`. Select a G-code file
and press **Print**. The file's `PLOT_GO` runs `PLOT_START` automatically;
there is no separate Print Start button. Manual `PAPER_ZERO` keeps the selected
XY origin and uses the attached pen without an unmeasured rack correction.
The paper Z reference remains machine **Z8.5** and comes from
`_PEN1_GEOMETRY`; no calibration block is used. Set `PAPER_ZERO` while Z is
at or above the rack clearance height **Z71**.

Drawing height is a separate persistent machine coordinate. It is currently
**machine Z7.0 mm**, saved as `draw_z_machine` in Klipper's `save_variables`.
`PLOT_HEIGHT` converts it to the active paper work coordinates, so changing
paper XY or restoring its Z offset does not change the physical drawing
height. To adjust it later, run `SET_DRAW_Z Z=...` from the macro menu; this
saves the new value without moving the machine. `DRAW_Z_STATUS` reports it.
The value applies on the next `PLOT_HEIGHT` / `PLOT_GO` and survives restarts.

Only rack 1 is measured and physically tested: machine **X124 Y54 Z18**,
entry/release **Y74**, clear height **Z71** and exit **Y100**. The standalone
`PICK_UP_1` and `LEAVE_1` macros were tested with this geometry. Rack 2–10
positions remain disabled until measured and tested. The macros track whether
the dock is loaded; they cannot sense a holder physically.

Mainsail's **Pens** sidebar link opens the English pen-management page at
`http://192.168.0.57/pen-manager.html`. It reads Klipper's saved state and
sets **Manual** or **Automatic**, rack assignments, holder sizes, pen names,
and normal/large XY offsets. Each rack has an independent **Enabled** switch.
Rack 1 starts enabled; racks 2–10 start disabled. A disabled rack cannot be
used for an automatic change, even when its pen and position are configured.
KlipperScreen's home screen has a **Pen Setup** button. Its native
`viivain_pen_setup.py` panel shows the reported dock state and all ten racks.
Selecting a rack opens its full-width, scrollable settings page. The panel
configures Manual/Automatic mode, rack enablement and assignments, pen names,
and separate normal/large XY offsets through the existing Klipper macros. It
does not move the machine. The older nested setup prompts were removed after
they froze the screen.
All racks start unassigned, including rack 1. The pen library has IDs 1–10;
pen type 1 is the Rotring Isograph reference. Its **normal** holder offset is
X0 Y0. A large holder requires its own calibration, even for the same pen.
For each pen and size, store a separate correction with
`PEN_OFFSET PEN=2 HOLDER=NORMAL X=... Y=...` or `HOLDER=LARGE`. Use
`PEN_NAME PEN=2 NAME=Micron_05` to label a pen type. Assign it to a rack with
`PEN_SLOT SLOT=1 PEN=2 HOLDER=NORMAL`, or through the menu. `PEN_INFO` reports
the mode, rack assignments and calibration status. These settings persist
across Klipper restarts.

The Telegram bot exposes `/penstatus` through the read-only `PENSTATUS`
macro. It sends one concise message with the selected mode, the dock's
reported holder state and every enabled rack's pen, holder size and readiness.
This is Klipper's logical state, not a physical sensor reading. The bot's
macro command list is refreshed when the bot service restarts.

`PEN_CHANGE SLOT=n` is the command for a job file that knows the target rack.
In Manual mode, the carriage parks at **X0 Y450 Z75**, waits for a hand swap
and the operator's **Resume**, then applies the target pen's offset and
returns to the paused paper position. In Automatic mode, the macro checks
both rack assignments, both enabled switches, the target pen/holder offset and measured rack
coordinates before moving. A missing coordinate or calibration causes an
error before motion. Configure additional X coordinates with
`PEN_RACK_X SLOT=2 X=... ENABLE=1` only after testing that rack's path.
The common Y and Z geometry remains that of rack 1.

The Pens page is `pen-manager.html`. Install it and
`mainsail-pens-bridge.js` in `~/viivain-ui/`, outside the Mainsail web
directory. Install `mainsail-pens-nginx.conf` as
`/etc/nginx/snippets/viivain-pens.conf`, then use
`tools/install-mainsail-pens-nginx.py` to add the snippet to Mainsail's
Nginx server block. Check with `sudo nginx -t` before reloading Nginx.
The snippet serves the page and bridge from `~/viivain-ui/` and inserts the
bridge into Mainsail's HTML response. The bridge opens Pens inside Mainsail's
content area, keeping its sidebar and app loaded during navigation. Opening
`/pen-manager.html` directly still works as a standalone fallback.
`mainsail-navi.json` supplies the sidebar link and belongs at
`~/printer_data/config/.theme/navi.json`; the matching theme
`mainsail-custom.css` belongs at `.theme/custom.css`. These files and the
Nginx snippet remain outside the web directory replaced by ordinary Mainsail
updates. If Nginx itself is reconfigured, check that its server block still
includes `viivain-pens.conf`.

KlipperScreen uses the matching `klipperscreen-viivain/` GTK theme on its
1024×600 touchscreen. Install `style.css` and `style.conf` in
`~/KlipperScreen/styles/viivain/`, copy the icons from the existing
`~/KlipperScreen/styles/z-bolt/images/` into its `images/` subfolder, then
install `viivain-screen.conf` with `theme: viivain` under `[main]` and restart
only the KlipperScreen service. The theme changes appearance and graph colors;
the menu commands and machine configuration are unchanged. If KlipperScreen
is updated, check that the custom theme folder is still present. Add
`/styles/viivain/` to `~/KlipperScreen/.git/info/exclude` on the Pi so the
local theme does not mark KlipperScreen's Git checkout as modified.

Timelapse is disabled in both Moonraker and the Telegram bot. Klipper already
omits `timelapse.cfg`: its frame macro can clear the paper XY offset. The
Moonraker component otherwise sends `_SET_TIMELAPSE_SETUP` and `HYPERLAPSE`
at startup, producing unknown-command errors. The Telegram bot's `[timelapse]`
section is also commented out so job-file `RESPOND PREFIX=timelapse` messages
cannot start capture. The webcam and ordinary Telegram notifications remain.

Viivain's home screen uses `klipperscreen-viivain/main_menu.py`, a full-width
menu without the stock temperature sidebar. The read-only Status page is
`klipperscreen-viivain/viivain_status.py`; it lists all configured Klipper
temperature devices and updates their current readings. Pen Setup is
`klipperscreen-viivain/viivain_pen_setup.py`. Keep these sources in
`~/viivain-ui/klipperscreen/`. Install `viivain_status.py` as a symlink in
`~/KlipperScreen/panels/`, and do the same for `viivain_pen_setup.py`;
exclude both in that checkout's `.git/info/exclude`. The Macros button opens
`klipperscreen-viivain/viivain_macros.py`, which groups every available public
macro into full-width menu-style cards and opens a separate run page with any
parameters. Install it as another symlink and exclude it in the same way.
Install `viivain-home.service.conf` as a KlipperScreen systemd drop-in. It
bind-mounts the custom home panel only for the running service, leaving the
upstream tracked `main_menu.py` untouched for updates. Restart KlipperScreen
after changing these files; Klipper itself need not restart.

Existing Muusia G-code emits `M0` without a rack number. This always selects
a Manual pause, regardless of the mode setting. Future Muusia exports must
emit `PEN_CHANGE SLOT=n` (or `M0 SLOT=n`) to select a numbered rack. Until
then, automatic file-driven multi-pen changes are not available. Rigid
needle mode retains its separate workflow.

`printer.cfg` includes the version-controlled `viivain-client.cfg` instead of
the Mainsail updater's `mainsail.cfg` symlink. The local copy preserves the
plotter's Pause, Resume and Cancel behavior but omits the unused
`SET_PAUSE_AT_LAYER`, `SET_PAUSE_NEXT_LAYER` and layer-tracking
`SET_PRINT_STATS_INFO` wrapper. Mainsail's updater-owned file is unchanged.

### Gentle protection for technical pens

`GENTLE_ON` locks the 50 mm/s velocity, 250 mm/s² acceleration and 2 mm/s
square-corner limits across jobs and Klipper restarts. A file's ordinary
`GENTLE_OFF`, including the one used when a job is cancelled, reapplies those
limits while the lock is active. `GENTLE_STATUS` reports both the lock and the
actual current limits. To restore normal `[printer]` limits, deliberately run
`GENTLE_UNLOCK CONFIRM=YES`. The KlipperScreen Macros page includes all three
operator actions; the unlock entry asks for `YES`.

New Muusia Gentle exports call `_GENTLE_JOB_ON` at the start and `GENTLE_OFF`
at the end, so a job uses gentle limits without changing the operator lock.
Older files that call `GENTLE_ON` instead turn the lock on and stay protected
until explicitly unlocked. File feedrates are capped by Klipper's active
velocity limit. An arbitrary file can still replace these limits by sending
`M204` or `SET_VELOCITY_LIMIT` later; this lock handles Muusia's current
G-code and its `GENTLE_OFF`, not those direct limit-changing commands.

## Firmware build (Kraken v1.1)

Built on the Pi (`viivain`), Klipper v0.13.0-718 at the time of writing. The
compiled binary is a generated artifact and is NOT committed — only the recipe:

```
cd ~/klipper
make menuconfig
```

menuconfig settings:

- Micro-controller Architecture: **STMicroelectronics STM32**
- Processor model: **STM32H723**
- Bootloader offset: **128KiB bootloader**
- Clock Reference: **25 MHz crystal**
- Communication interface: **USB (on PA11/PA12)**
- Everything else at defaults

```
make clean && make
```

Output: `~/klipper/out/klipper.bin`. A dated copy is kept on the Pi in
`~/firmware/`. Rebuild after any Klipper host update so host and MCU stay on
the same version (`.config` persists the settings — `make clean && make` is
enough).

Flashing (when the Kraken arrives): rename to `firmware.bin` on a microSD, or
DFU over USB — verify the current recommended route in the BTT Kraken docs
before first flash. After flashing, fill in the real serial ID in
`printer.cfg`: `ls /dev/serial/by-id/*`.

## Conventions

- This folder is the **version-controlled source of truth**; the live copies go
  to the Pi (`viivain`, 192.168.0.57) at `~/printer_data/config/` and are synced
  back here after on-machine edits (Mainsail edits count as on-machine edits).
- Sync by scp, e.g. `scp viivain:printer_data/config/printer.cfg klipper/`
  (pull) or the reverse (push), then commit with the reason for the change.
- Not part of the Vite build or the Pages deploy (outside `src/` and `public/`).
- One file per concern.
- The Muusia DRO (`src/dro.jsx`) is read-only and LAN/local only by design:
  the GitHub Pages build shows a red/failed DRO because browsers block
  insecure `ws://` from an `https://` page — correct behavior, not a bug.

### Servo pen startup — 17 December 2026

The magnetic rack profile starts with the servo pen and needle mode off.
With no job active, `prepare.cfg` runs `PREPARE` five seconds after Klipper
becomes ready, including after a restart. It homes and parks automatically.
Remove the rigid needle and clear the travel area before starting Klipper.

### Historical manual / needle baseline — 12 November 2026

The rigid needle was the tool at that time. Startup enabled needle mode with
calibration invalid. Automatic PREPARE skips movement in this mode. Home and set
paper XY and needle surface zero before a job. NEEDLE_ZERO_HERE checks 3 mm below /
5 mm above the surface; NEEDLE_LIFT uses work Z5 F300 (5 mm/s).
Pen changes use manual mode; PEN_MODE rejects AUTOMATIC, while pen selection and
pen/holder XY offset storage remain. The touchscreen keeps Pen Setup, with the
Automatic choice removed. Stored pen offsets were preserved byte-for-byte.
Macros is the third home button. The macro run button is above the parameter
scroll area with a 72 px minimum height, and macro grids align at the top.
Only the actual-machine config was narrowly patched and backed up before restart.
Klipper and KlipperScreen returned ready; no motion was issued by this update.

## Alternative block-calibrated setup

The [block-based settings](block-profile/README.md) belong to the previous fixed-block hardware. The active files in this directory use the magnetic rack. Keep the two sets separate. Do not mix their macros, coordinate references or startup sequences.
