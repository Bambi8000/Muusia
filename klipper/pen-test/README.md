# First pen module pickup and return

> **Historical measurements only.** Do not run `02-pickup.gcode` or
> `03-return.gcode` on the current rack. Both files contain absolute
> coordinates for the previous rack. See the [current dock documentation](../README.md#magnetic-pen-dock-and-pen-changes)
> and [rack configuration](../pen-change.cfg) for the updated geometry.

The first physical pickup and return succeeded on 2026-10-30 using the
Mainsail console, with the operator inspecting the module between stages.
A second run started with pen 1 attached and its rack empty: return to the
rack and pickup from the same rack both succeeded. The operator confirmed
the module stayed attached after the second pickup and the rack was empty.
The dock finished at machine X41.5 Y27.5 Z62.5 with the module attached.
The files here replay that measured route. They are separate from normal
Muusia plot exports and do not set a new paper origin or paper Z0.

The intended automatic-change starting state is different from the first
empty-machine trial: pen 1 is already attached to the dock and its rack is
empty. After drawing with pen 1, return it to that rack and slide the dock
Y+15 mm to release it. Only then move to pen 2's rack and use the side-entry
pickup route. The second rack's coordinates have not been measured yet.

1. With both machine dock and edge rack **empty**, run `PREPARE` in Mainsail.
   The macro homes Z first, then XY, clears old offsets and parks at machine
   X0 Y450 Z75. These historical test files use machine coordinates; the
   normal file-start workflow now establishes the measured paper zero.
2. Put one module in the rack by hand. Run `02-pickup.gcode` with the rack in
   the same physical position. The servo goes to `PEN_DOWN`. The dock moves
   above the side entry (machine X41.5 Y17.5), lowers to Z18, slides Y-15 mm
   into the module, lifts to Z62.5, then moves to Y27.5. Inspect that the
   module stays attached.
3. Run `03-return.gcode` without restarting, homing, jogging, or changing
   offsets. It moves to machine X41.5 Y2.5 at Z62.5, lowers to Z18, slides
   Y+15 mm to disengage the magnets, then lifts the empty dock to Z62.5.
   Confirm the module remains in the rack.

These are **machine coordinates**. The originally supplied rack point was
paper X2.5 Y-17.5 Z7.5, derived from the *old* `PLOT_START` mapping:
paper XY zero at machine X42 Y20 and paper Z0 at machine Z10.5. A live
alignment check showed the needed X correction was -3 mm, so the tested
entry is machine X41.5 Y2.5 Z18. The Y+ side entry is machine Y17.5.
Work Z52 corresponds to machine Z62.5, and work Y7.5 to machine Y27.5.
These are temporary mechanical-test values. After the tests, the operator
jogged to the new paper corner at **machine X42 Y29**. `PAPER_ZERO` was run
there; Mainsail confirmed work X0 Y0. With the pen down and touching paper,
the operator measured **machine Z8.5**. `SET_GCODE_OFFSET Z=8.5 MOVE=0`
made it work Z0. Mainsail confirmed the new offset, then the pen was lifted
to work Z52 (machine Z60.5). The runtime offsets are cleared by `PREPARE`
or restart. The updated `PLOT_START` uses the new X42 Y29 Z8.5 paper frame
when a file starts; the separate `PRINT_START` button and macro have been
removed. Do not run `PREPARE` with the module in the dock or rack; its
homing route assumes both are empty.

With the **new** paper frame (machine X42 Y29 Z8.5 as work zero), the tested
rack entry is work **X-0.5 Y-26.5 Z9.5**. The tested high position machine
Z62.5 is work **Z54**; machine Y27.5 is work **Y-1.5**. A future drawing
handoff at work Y7.5 would instead be machine Y36.5. Keep the tested machine
coordinates separate from the work coordinates used by `PICK_UP_1` and
`LEAVE_1`.

The files do not pause or resume a job. `M0` now pauses in place. Run the
historical test files one at a time, with visual inspection before return.
