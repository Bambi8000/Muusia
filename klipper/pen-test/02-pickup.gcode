; Pen module test, pickup. Run ONLY after PREPARE with empty dock/rack.
; Put one module in the edge rack by hand before starting this file.
; Coordinates are MACHINE mm, derived from old PLOT_START:
; paper XY origin = machine X42 Y20; paper Z0 = machine Z10.5.
; Tested rack entry X41.5 Y2.5 Z18; enter from Y17.5 at Z18.
; Work Z52 = machine Z62.5; work Y7.5 = machine Y27.5.
G21
G90
PEN_DOWN
; Start at the homed high Z. Approach the rack from Y+, never from above.
G1 X41.5 Y17.5 F600
G1 Z62.5 F300
G1 Z18 F120
M400
; Slide Y-15 at the seated height so the central cross engages.
G1 Y2.5 F180
M400
G4 P1000
; Pull the attached module straight up, then leave the rack.
G1 Z62.5 F300
M400
G1 Y27.5 F600
M400
M117 Pickup done. Inspect, then run 03 to return.
