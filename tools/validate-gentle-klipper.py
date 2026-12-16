"""Render the Gentle safety paths offline; never connects to the machine."""

from configparser import RawConfigParser
from pathlib import Path
from types import SimpleNamespace as NS

from jinja2 import Environment, StrictUndefined


root = Path(__file__).resolve().parents[1]
cfg = RawConfigParser(strict=True)
assert cfg.read(root / "klipper" / "printer.cfg")
env = Environment(variable_start_string="{", variable_end_string="}",
                  undefined=StrictUndefined)


def error(message):
    raise ValueError(message)


def render(section, *, locked=False, saved=0, params=None):
    printer = {
        "gcode_macro GENTLE_ON": NS(velocity=50, accel=250, scv=2.0,
                                     locked=locked),
        "configfile": NS(settings=NS(printer=NS(max_velocity=150,
                                                 max_accel=500,
                                                 square_corner_velocity=5))),
        "save_variables": NS(variables={"gentle_locked": saved}),
    }
    source = cfg.get(section, "gcode")
    text = env.from_string(source).render(
        printer=printer, params=params or {}, action_raise_error=error
    )
    return [line.strip() for line in text.splitlines() if line.strip()]


assert "SET_GCODE_VARIABLE MACRO=GENTLE_ON VARIABLE=locked VALUE=True" in render(
    "gcode_macro GENTLE_ON"
)
assert "SAVE_VARIABLE VARIABLE=gentle_locked VALUE=1" in render(
    "gcode_macro GENTLE_ON"
)
assert render("gcode_macro _GENTLE_JOB_ON") == ["_GENTLE_APPLY"]
assert "SET_VELOCITY_LIMIT VELOCITY=50 ACCEL=250 SQUARE_CORNER_VELOCITY=2.0" in render(
    "gcode_macro _GENTLE_APPLY"
)

locked_off = render("gcode_macro GENTLE_OFF", locked=True)
assert "_GENTLE_APPLY" in locked_off
assert not any(line.startswith("SET_VELOCITY_LIMIT") for line in locked_off)
assert "SET_VELOCITY_LIMIT VELOCITY=150 ACCEL=500 SQUARE_CORNER_VELOCITY=5" in render(
    "gcode_macro GENTLE_OFF", locked=False
)

for params in ({}, {"CONFIRM": "NO"}):
    try:
        render("gcode_macro GENTLE_UNLOCK", params=params)
    except ValueError:
        pass
    else:
        raise AssertionError("GENTLE_UNLOCK accepted missing confirmation")
unlock = render("gcode_macro GENTLE_UNLOCK", params={"CONFIRM": "YES"})
assert "SET_GCODE_VARIABLE MACRO=GENTLE_ON VARIABLE=locked VALUE=False" in unlock
assert "SAVE_VARIABLE VARIABLE=gentle_locked VALUE=0" in unlock
assert "SET_VELOCITY_LIMIT VELOCITY=150 ACCEL=500 SQUARE_CORNER_VELOCITY=5" in unlock

assert render("delayed_gcode _GENTLE_RESTORE", saved=0) == []
assert "_GENTLE_APPLY" in render("delayed_gcode _GENTLE_RESTORE", saved=1)
assert cfg.getfloat("delayed_gcode _GENTLE_RESTORE", "initial_duration") == 1.0

machine = (root / "src" / "machine.js").read_text()
assert "_GENTLE_JOB_ON ; 50 mm/s" in machine
assert "GENTLE_OFF ; restore normal limits only when Gentle is not locked" in machine
print("Gentle lock, job-local limits, file-end protection, restart restore and explicit unlock OK.")
