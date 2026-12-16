; Pen module test, return. Run ONLY after pickup has finished.
; The dock must still hold the module at machine X41.5 Y27.5 Z62.5.
; Do not run if the module failed to attach or coordinates were changed.
G21
G90
; Enter the rack at the same raised height used for pickup.
G1 X41.5 Y2.5 F300
G1 Z18 F120
M400
G4 P1000
; Slide Y+15 at the seated height to separate the magnetic dock.
G1 Y17.5 F180
M400
G4 P1000
; Lift the now-empty dock clear of the rack.
G1 Z62.5 F300
M400
M117 Return done. Redefine paper XY origin and Z0 next.
