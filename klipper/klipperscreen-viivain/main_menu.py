"""Viivain home screen: use the whole width for menu actions.

The stock main_menu dedicates its left half to temperature sensors.  The
regular menu panel already provides the full-width grid and scroll handling.
"""

from panels.menu import Panel as MenuPanel


class Panel(MenuPanel):
    pass
