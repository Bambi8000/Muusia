# Print server (running Raspberry Pi version)

This directory mirrors the Python service and dashboard installed at
`/home/print/muusia-print/` on `print.local` on 16 November 2026. It is the
active server source; the older files in `print-server/legacy/` are the initial minimal
prototype and must not overwrite the Pi service.

The **Clock** page offers digital Epson font output and an analog 512-dot face.
The analog face follows Muusia Clock Face's 12 radial batons and four minute
marks per hour gap, with filled block hour and minute hands and a disc-ended
second hand. Both modes use the existing per-second/per-minute Pi scheduler,
skip busy ticks, and never cut the paper. The analog preview is generated from
the same bitmap as the print packet. Printing starts only after **Start clock**.

Requirements: Python 3 and Pillow. The Pi already has Pillow 11.1.0. Run the
focused tests with `python3 -m unittest -v test_analog_clock` in this directory.
The service listens on Pi loopback only; the Mac reaches it through its existing
SSH tunnel. Do not put credentials or job history in this source directory.
