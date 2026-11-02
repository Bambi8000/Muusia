# klipper/ — machine-side configs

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
select a G-code file and press **Print**. The job's `PLOT_GO` uses paper zero
at machine **X7 Y100 Z8.5**. No calibration block or separate Print Start
button is used.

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
The old nested KlipperScreen setup prompts were removed after they froze the
screen; KlipperScreen keeps a read-only Pen status action.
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
temperature devices and updates their current readings. Keep both sources in
`~/viivain-ui/klipperscreen/`. Install `viivain_status.py` as a symlink in
`~/KlipperScreen/panels/` and exclude it in that checkout's `.git/info/exclude`.
Install `viivain-home.service.conf` as a KlipperScreen systemd drop-in. It
bind-mounts the custom home panel only for the running service, leaving the
upstream tracked `main_menu.py` untouched for updates. Restart KlipperScreen
after changing these files; Klipper itself need not restart.

Existing Muusia G-code emits `M0` without a rack number. This always selects
a Manual pause, regardless of the mode setting. Future Muusia exports must
emit `PEN_CHANGE SLOT=n` (or `M0 SLOT=n`) to select a numbered rack. Until
then, automatic file-driven multi-pen changes are not available. Rigid
needle mode retains its separate workflow.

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
