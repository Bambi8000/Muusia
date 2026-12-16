"""Render pen-1 Klipper macros offline with Jinja2; never connects to hardware."""
from configparser import RawConfigParser
from pathlib import Path
from types import SimpleNamespace as NS
from jinja2 import Environment, StrictUndefined

root = Path(__file__).resolve().parents[1] / 'klipper'
files = [root / name for name in ('printer.cfg', 'prepare.cfg', 'pen-change.cfg')]
cfg = RawConfigParser(strict=True)
for path in files:
    assert cfg.read(path)
env = Environment(variable_start_string='{', variable_end_string='}', undefined=StrictUndefined)
for section in cfg.sections():
    if cfg.has_option(section, 'gcode'):
        env.from_string(cfg.get(section, 'gcode'))

def error(message):
    raise ValueError(message)

geometry = NS(paper_x=42., paper_y=29., paper_z=8.5, rack_x=41.5,
              rack_y=2.5, rack_z=18., entry_y=17.5, clear_z=62.5,
              exit_y=36.5, xy_f=600., slide_f=180., z_f=300., seat_f=120.)

def state(*, loaded=False, origin=(42., 29., 8.5), park=False,
          homed='xyz', needle=False):
    return {
        'gcode_macro _PEN1_GEOMETRY': geometry,
        'gcode_macro _PEN1_STATE': NS(loaded=loaded),
        'gcode_macro _NEEDLE_MODE': NS(active=needle),
        'gcode_move': NS(homing_origin=NS(x=origin[0], y=origin[1], z=origin[2])),
        'toolhead': NS(homed_axes=homed,
                       position=NS(x=0. if park else 100.,
                                   y=450. if park else 100.,
                                   z=75. if park else 62.5)),
    }

def render(name, p):
    source = cfg.get('gcode_macro ' + name, 'gcode')
    result = env.from_string(source).render(printer=p, params={}, rawparams='', action_raise_error=error)
    return [line.split(';')[0].strip() for line in result.splitlines()
            if line.strip() and not line.strip().startswith('#')]

def rejected(name, p):
    try:
        render(name, p)
    except ValueError:
        return
    raise AssertionError(name + ' should reject this state')

pick = render('PICK_UP_1', state())
assert [line for line in pick if line.startswith('G1 ')] == [
    'G1 Z54.0 F300.0', 'G1 X-0.5 Y-11.5 F600.0',
    'G1 Z9.5 F120.0', 'G1 Y-26.5 F180.0',
    'G1 Z54.0 F300.0', 'G1 Y7.5 F600.0']
assert 'PEN_DOWN' in pick and 'G28' not in pick
leave = render('LEAVE_1', state(loaded=True))
assert [line for line in leave if line.startswith('G1 ')] == [
    'G1 Z54.0 F300.0', 'G1 X-0.5 Y-26.5 F600.0',
    'G1 Z9.5 F120.0', 'G1 Y-11.5 F180.0',
    'G1 Z54.0 F300.0']
assert 'PEN_DOWN' in leave and 'G28' not in leave

start = render('PLOT_START', state(park=True, origin=(0., 0., 0.)))
assert 'SET_GCODE_OFFSET X=42.0 Y=29.0 Z=8.5 MOVE=0' in start
assert 'PEN_DOWN' in start and 'G28' not in start
assert render('PLOT_GO', state(park=True, origin=(0., 0., 0.))) == ['PLOT_START', '_PLOT_GO_FROM_READY']
ready = render('_PLOT_GO_FROM_READY', state(loaded=True))
assert [line for line in ready if line.startswith('G1 ')] == [
    'G1 Z54.0 F300.0', 'G1 X0 Y7.5 F600.0']
assert ready.index('PEN_UP') < ready.index('G1 Z54.0 F300.0') < ready.index('G1 X0 Y7.5 F600.0') < ready.index('PLOT_HEIGHT')
assert render('PLOT_GO', state(loaded=True)) == ['_PLOT_GO_FROM_READY']

for name, loaded in [('PICK_UP_1', False), ('LEAVE_1', True)]:
    rejected(name, state(loaded=loaded, homed=''))
    rejected(name, state(loaded=loaded, needle=True))
    rejected(name, state(loaded=loaded, origin=(42., 20., 8.5)))
rejected('PICK_UP_1', state(loaded=True))
rejected('LEAVE_1', state(loaded=False))
rejected('PLOT_START', state(park=False, origin=(0., 0., 0.)))
rejected('PLOT_START', state(park=True, origin=(42., 29., 8.5)))
rejected('PLOT_START', state(park=True, origin=(0., 0., 0.), needle=True))
rejected('_PLOT_GO_FROM_READY', state(loaded=False))
rejected('_PLOT_GO_FROM_READY', state(loaded=True, origin=(42., 20., 8.5)))
print('Pen 1: rendered pickup, leave, file-start and guard paths OK (offline).')
