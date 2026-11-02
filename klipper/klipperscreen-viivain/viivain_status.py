"""Read-only sensor status panel for the Viivain KlipperScreen UI."""

import gi

gi.require_version("Gtk", "3.0")
from gi.repository import Gtk

from ks_includes.screen_panel import ScreenPanel


class Panel(ScreenPanel):
    def __init__(self, screen, title=None, **kwargs):
        super().__init__(screen, title or "Status", **kwargs)
        self.values = {}

        scroll = self._gtk.ScrolledWindow()
        scroll.set_policy(Gtk.PolicyType.NEVER, Gtk.PolicyType.AUTOMATIC)
        grid = Gtk.Grid(column_spacing=14, row_spacing=14, hexpand=True)
        grid.set_margin_start(18)
        grid.set_margin_end(18)
        grid.set_margin_top(14)
        grid.set_margin_bottom(18)
        grid.set_column_homogeneous(True)

        devices = self._printer.get_temp_devices()
        if not devices:
            empty = Gtk.Label(label="No temperature sensors configured")
            empty.set_xalign(0)
            grid.attach(empty, 0, 0, 2, 1)

        for index, device in enumerate(devices):
            card = Gtk.Box(orientation=Gtk.Orientation.VERTICAL, spacing=8,
                           hexpand=True, vexpand=False)
            card.get_style_context().add_class("viivain-sensor-card")

            name = device.split(" ", 1)[-1].replace("_", " ")
            if name == "kraken mcu":
                name = "Kraken MCU"
            elif name == "raspberry pi":
                name = "Raspberry Pi"
            else:
                name = name.title()
            heading = Gtk.Label(label=name, xalign=0)
            heading.get_style_context().add_class("viivain-sensor-name")
            value = Gtk.Label(label="—", xalign=0)
            value.get_style_context().add_class("viivain-sensor-value")
            card.pack_start(heading, False, False, 0)
            card.pack_start(value, False, False, 0)
            self.values[device] = value
            grid.attach(card, index % 2, index // 2, 1, 1)

        scroll.add(grid)
        self.content.add(scroll)
        self.refresh()

    def activate(self):
        self.refresh()

    def process_update(self, action, data):
        if action == "notify_status_update":
            self.refresh()

    def refresh(self):
        for device, label in self.values.items():
            reading = self._printer.get_stat(device, "temperature")
            if isinstance(reading, (int, float)):
                label.set_text(f"{reading:.1f} °C")
            else:
                label.set_text("—")
