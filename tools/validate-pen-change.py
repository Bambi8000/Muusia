"""Static safety check for rack-1 motion when Jinja2/Klipper is unavailable.

This does not run the machine. Run the Jinja2 template checks on the Pi before
installing, then inspect the first live cycle with an operator at the rack.
"""
from configparser import RawConfigParser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
cfg = RawConfigParser(strict=True)
assert cfg.read(ROOT / 'klipper/pen-change.cfg')
printer = RawConfigParser(strict=True)
assert printer.read(ROOT / 'klipper/printer.cfg')
prepare = RawConfigParser(strict=True)
assert prepare.read(ROOT / 'klipper/prepare.cfg')
screen = (ROOT / 'klipper/viivain-screen.conf').read_text()

def body(source, name):
    return [line.strip().split(';')[0].strip() for line in source.get(name, 'gcode').splitlines()
            if line.strip() and not line.strip().startswith('#')]

def ordered(lines, tokens):
    at = -1
    for token in tokens:
        at = next(i for i in range(at + 1, len(lines)) if token in lines[i])

v = {key: float(cfg.get('gcode_macro _PEN1_GEOMETRY', 'variable_' + key).split('#')[0]) for key in
     ('paper_x', 'paper_y', 'paper_z', 'rack_x', 'rack_y', 'rack_z',
      'entry_y', 'clear_z', 'exit_y')}
# Independent reference for the measured rack in klipper/README.md.
assert (v['paper_x'], v['paper_y'], v['paper_z']) == (7., 100., 8.5), v
assert (v['rack_x'], v['rack_y'], v['rack_z']) == (124., 54., 18.), v
assert (v['entry_y'], v['clear_z'], v['exit_y']) == (74., 71., 100.), v
assert v['entry_y'] - v['rack_y'] == 20.
assert v['exit_y'] == v['paper_y']
for key in ('paper_x', 'paper_y', 'exit_y'):
    assert cfg.getfloat('gcode_macro _PEN1_GEOMETRY', 'variable_default_' + key) == v[key]
for axis, values, limit in (
    ('X', (v['paper_x'], v['rack_x']), 793.),
    ('Y', (v['paper_y'], v['rack_y'], v['entry_y'], v['exit_y'], 450.), 813.),
    ('Z', (v['paper_z'], v['rack_z'], v['clear_z']), 75.),
):
    assert all(0 <= value <= limit for value in values), axis

pick = body(cfg, 'gcode_macro _PICK_ONE_READY')
leave = body(cfg, 'gcode_macro _LEAVE_ONE_READY')
ordered(pick, ('G1 Z{(v.clear_z', 'PEN_DOWN', 'G1 X{(v.rack_x',
               'G1 Z{(v.rack_z', 'G1 Y{(v.rack_y',
               'G1 Z{(v.clear_z', 'G1 Y{(v.exit_y', 'loaded VALUE=True', '_PEN_APPLY_SLOT SLOT=1'))
ordered(leave, ('G1 Z{(v.clear_z', 'PEN_DOWN', 'G1 X{(v.rack_x',
                'G1 Z{(v.rack_z', 'G1 Y{(v.entry_y',
                'G1 Z{(v.clear_z', 'SET_GCODE_OFFSET', 'loaded VALUE=False', 'current_slot VALUE=0'))
for name, helper in [('PICK_UP_1', '_PICK_ONE_READY'), ('LEAVE_1', '_LEAVE_ONE_READY')]:
    commands = body(cfg, 'gcode_macro ' + name)
    assert commands[-1] == helper and commands.count(helper) == 1
    assert not any(line.startswith('G1 ') for line in commands)
    joined = '\n'.join(commands)
    assert 'G28' not in joined and ('PLOT_START' in commands) == (name == 'LEAVE_1')
    assert 'homing_origin' in joined and '_PEN1_STATE' in joined
    assert 'NEEDLE_MODE' in joined and 'homed_axes' in joined
for commands in (pick, leave):
    assert 'G28' not in commands and 'PLOT_START' not in commands

start = body(printer, 'gcode_macro PLOT_START')
go = body(printer, 'gcode_macro PLOT_GO')
ready = body(printer, 'gcode_macro _PLOT_GO_FROM_READY')
assert 'G28' not in '\n'.join(start)
assert 'Z_PAPER_BLOCK' not in '\n'.join(start)
assert any('SET_GCODE_OFFSET X={v.paper_x} Y={v.paper_y} Z={v.paper_z}' in x for x in start)
ordered(go, ('PLOT_START', '_PLOT_GO_FROM_READY'))
ordered(ready, ('PEN_UP', 'G1 Z{(v.clear_z', 'G1 X0 Y{(v.exit_y', 'PLOT_HEIGHT'))
assert '[include pen-change.cfg]' in (ROOT / 'klipper/printer.cfg').read_text()
assert not prepare.has_section('gcode_macro PRINT_START')
assert 'Print Start' not in screen
ordered(body(prepare, 'gcode_macro PREPARE'), ('PEN_UP', 'G28', '_PREPARE_PARK'))
ordered(body(prepare, 'gcode_macro _PREPARE_PARK'), ('G92', 'G1 X{v.park_x}', 'PEN_DOWN'))

for text in ((ROOT / 'klipper/printer.cfg').read_text(),
             (ROOT / 'klipper/prepare.cfg').read_text(),
             (ROOT / 'klipper/pen-change.cfg').read_text()):
    assert text.count('{% if ') == text.count('{% endif %}')
    assert text.count('{% for ') == text.count('{% endfor %}')

print('Pen 1: geometry, motion order, startup, offsets and guards OK (static check).')
