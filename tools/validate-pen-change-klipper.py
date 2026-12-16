"""Render pen-1 Klipper macros offline with Jinja2; never connects to hardware."""
from ast import literal_eval
from configparser import RawConfigParser
from pathlib import Path
from types import SimpleNamespace as NS
from jinja2 import Environment, StrictUndefined

root = Path(__file__).resolve().parents[1] / 'klipper'
files = [root / name for name in ('printer.cfg', 'prepare.cfg', 'pen-change.cfg', 'pen-manager.cfg')]
cfg = RawConfigParser(strict=True)
for path in files:
    assert cfg.read(path)
env = Environment(variable_start_string='{', variable_end_string='}', undefined=StrictUndefined)
for section in cfg.sections():
    if cfg.has_option(section, 'gcode'):
        env.from_string(cfg.get(section, 'gcode'))

def error(message):
    raise ValueError(message)

def geometry():
    return NS(**{key.removeprefix('variable_'): literal_eval(value.split('#')[0].strip())
                 for key, value in cfg.items('gcode_macro _PEN1_GEOMETRY')
                 if key.startswith('variable_')})

def state(*, loaded=False, origin=(7., 100., 8.5), park=False,
          homed='xyz', needle=False, slot=0, saved=None):
    return {
        'gcode_macro _PEN1_GEOMETRY': geometry(),
        'gcode_macro _PEN1_STATE': NS(loaded=loaded),
        'gcode_macro _PEN_MANAGER': NS(current_slot=slot),
        'save_variables': NS(variables=saved or {}),
        'gcode_macro _NEEDLE_MODE': NS(active=needle),
        'gcode_move': NS(homing_origin=NS(x=origin[0], y=origin[1], z=origin[2])),
        'toolhead': NS(homed_axes=homed,
                       position=NS(x=0. if park else 100.,
                                   y=450. if park else 100.,
                                   z=75. if park else 71.)),
    }

def render(name, p, **params):
    source = cfg.get('gcode_macro ' + name, 'gcode')
    result = env.from_string(source).render(printer=p, params=params, rawparams='', action_raise_error=error)
    return [line.split(';')[0].strip() for line in result.splitlines()
            if line.strip() and not line.strip().startswith('#')]

def rejected(name, p):
    try:
        render(name, p)
    except ValueError:
        return
    raise AssertionError(name + ' should reject this state')

# Klipper evaluates each helper after the caller has set up the work origin.
assert render('PICK_UP_1', state()) == ['_PICK_ONE_READY']
assert render('PICK_UP_1', state(origin=(0., 0., 0.))) == [
    'SET_GCODE_OFFSET X=7.0 Y=100.0 Z=8.5 MOVE=0', '_PICK_ONE_READY']
pick = render('_PICK_ONE_READY', state())
assert [line for line in pick if line.startswith('G1 ')] == [
    'G1 Z62.5 F300.0', 'G1 X117.0 Y-26.0 F600.0',
    'G1 Z9.5 F120.0', 'G1 Y-46.0 F180.0',
    'G1 Z62.5 F300.0', 'G1 Y0.0 F600.0'], pick
assert 'PEN_DOWN' in pick and 'G28' not in pick
assert pick.index('G1 Y0.0 F600.0') < pick.index('SET_GCODE_VARIABLE MACRO=_PEN1_STATE VARIABLE=loaded VALUE=True') < pick.index('_PEN_APPLY_SLOT SLOT=1')

assert render('LEAVE_1', state(loaded=True)) == ['_LEAVE_ONE_READY']
assert render('LEAVE_1', state(park=True, origin=(0., 0., 0.))) == ['PLOT_START', '_LEAVE_ONE_READY']
leave = render('_LEAVE_ONE_READY', state(loaded=True))
assert [line for line in leave if line.startswith('G1 ')] == [
    'G1 Z62.5 F300.0', 'G1 X117.0 Y-46.0 F600.0',
    'G1 Z9.5 F120.0', 'G1 Y-26.0 F180.0',
    'G1 Z62.5 F300.0'], leave
assert 'PEN_DOWN' in leave and 'G28' not in leave
assert leave.index('SET_GCODE_OFFSET X=7.0 Y=100.0 MOVE=0') < leave.index('SET_GCODE_VARIABLE MACRO=_PEN1_STATE VARIABLE=loaded VALUE=False')
assert 'SET_GCODE_VARIABLE MACRO=_PEN_MANAGER VARIABLE=current_slot VALUE=0' in leave

start = render('PLOT_START', state(park=True, origin=(0., 0., 0.)))
assert 'SET_GCODE_OFFSET X=7.0 Y=100.0 Z=8.5 MOVE=0' in start
assert 'PEN_DOWN' in start and 'G28' not in start
assert render('PLOT_GO', state(park=True, origin=(0., 0., 0.))) == ['PLOT_START', '_PLOT_GO_FROM_READY']
ready = render('_PLOT_GO_FROM_READY', state(loaded=True))
assert [line for line in ready if line.startswith('G1 ')] == [
    'G1 Z62.5 F300.0', 'G1 X0 Y0.0 F600.0']
assert ready.index('PEN_UP') < ready.index('G1 Z62.5 F300.0') < ready.index('G1 X0 Y0.0 F600.0') < ready.index('PLOT_HEIGHT')
assert render('PLOT_GO', state(loaded=True)) == ['_PLOT_GO_FROM_READY']

# A holder correction moves the work origin, but the return must still hit
# the same machine coordinates. A changed Z origin must always be rejected.
saved = {'rack_1_pen': 1, 'rack_1_holder': 1, 'pen_1_normal_x': 2., 'pen_1_normal_y': -3.}
corrected = state(loaded=True, origin=(9., 97., 8.5), slot=1, saved=saved)
assert 'SET_GCODE_OFFSET X=9.0 Y=97.0 Z=8.5 MOVE=0' in render('_PEN_APPLY_SLOT', corrected, SLOT='1')
assert render('_PLOT_GO_FROM_READY', corrected) == ready
assert render('LEAVE_1', corrected) == ['_LEAVE_ONE_READY']
corrected_leave = render('_LEAVE_ONE_READY', corrected)
assert 'G1 X115.0 Y-43.0 F600.0' in corrected_leave
assert 'G1 Y-23.0 F180.0' in corrected_leave
rejected('_PLOT_GO_FROM_READY', state(loaded=True, slot=1, saved=saved))

for name, loaded in [('PICK_UP_1', False), ('LEAVE_1', True)]:
    rejected(name, state(loaded=loaded, homed=''))
    rejected(name, state(loaded=loaded, needle=True))
    rejected(name, state(loaded=loaded, origin=(7., 100., 9.5)))
rejected('PICK_UP_1', state(origin=(7., 90., 8.5)))
rejected('PICK_UP_1', state(loaded=True))
rejected('LEAVE_1', state(loaded=False))
rejected('PLOT_START', state(park=False, origin=(0., 0., 0.)))
rejected('PLOT_START', state(park=True))
rejected('PLOT_START', state(park=True, origin=(0., 0., 0.), needle=True))
rejected('_PLOT_GO_FROM_READY', state(loaded=False))
rejected('_PLOT_GO_FROM_READY', state(loaded=True, origin=(7., 90., 8.5)))
print('Pen 1: rendered pickup, leave, holder offsets, file-start and guard paths OK (offline).')
