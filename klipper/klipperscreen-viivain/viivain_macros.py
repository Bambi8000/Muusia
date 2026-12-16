"""Grouped, touch-friendly macro browser for Viivain's KlipperScreen."""

import re

import gi

gi.require_version("Gtk", "3.0")
from gi.repository import GLib, Gtk

from ks_includes.screen_panel import ScreenPanel


GROUPS = (
    ("Plotting", "files", (
        "PLOT_START", "PLOT_HEIGHT", "PLOT_GO", "SET_DRAW_Z", "DRAW_Z_STATUS", "CANVAS_CHECK",
        "GENTLE_ON", "GENTLE_OFF", "GENTLE_UNLOCK", "GENTLE_STATUS",
    )),
    ("Paper & origin", "move", (
        "PAPER_ZERO", "PAPER_ZERO_CLEAR", "Z_ZERO_HERE",
    )),
    ("Pen handling", "custom-script", (
        "PEN_UP", "PEN_DOWN", "PEN_RELEASE", "PREPARE", "PICK_UP_1",
        "LEAVE_1", "PEN_CHANGE", "PEN_CHANGE_RESUME", "PEN_INFO", "PENSTATUS",
    )),
    ("Pen configuration", "settings", (
        "PEN_MODE", "PEN_NAME", "PEN_OFFSET", "PEN_SLOT", "PEN_RACK_X",
        "PEN_RACK_ENABLE",
    )),
    ("Needle", "move", (
        "NEEDLE_MODE_ON", "NEEDLE_MODE_OFF", "NEEDLE_ZERO_HERE",
        "NEEDLE_BEGIN", "NEEDLE_LIFT",
    )),
    ("Job control", "resume", ("M0", "M1")),
)
PARAM_PATTERN = re.compile(r"params\.([A-Za-z0-9_]+)")


class Panel(ScreenPanel):
    def __init__(self, screen, title=None, **kwargs):
        super().__init__(screen, title or "Macros", **kwargs)
        self.available = {}
        self.groups = []
        self.current_group = None
        self.current_macro = None
        self.param_entries = {}

        root = Gtk.Box(orientation=Gtk.Orientation.VERTICAL, spacing=8, vexpand=True)
        root.set_margin_start(12)
        root.set_margin_end(12)
        root.set_margin_top(8)
        root.set_margin_bottom(8)

        self.stack = Gtk.Stack()
        self.stack.set_hhomogeneous(False)
        self.stack.set_vhomogeneous(False)
        self.stack.add_named(self._make_overview(), "overview")
        self.stack.add_named(self._make_group_page(), "group")
        self.stack.add_named(self._make_detail_page(), "detail")
        self.stack.set_visible_child_name("overview")
        root.pack_start(self.stack, True, True, 0)
        self.content.pack_start(root, True, True, 0)

    def _make_overview(self):
        page = Gtk.Box(orientation=Gtk.Orientation.VERTICAL, spacing=8)
        page.pack_start(self._heading("Macro groups"), False, False, 0)
        scroll = self._gtk.ScrolledWindow()
        scroll.set_policy(Gtk.PolicyType.NEVER, Gtk.PolicyType.AUTOMATIC)
        self.group_grid = self._grid()
        scroll.add(self.group_grid)
        page.pack_start(scroll, True, True, 0)
        return page

    def _make_group_page(self):
        page = Gtk.Box(orientation=Gtk.Orientation.VERTICAL, spacing=8)
        page.pack_start(self._back_button(self._show_overview, "All groups"), False, False, 0)
        self.group_title = self._heading("")
        page.pack_start(self.group_title, False, False, 0)
        scroll = self._gtk.ScrolledWindow()
        scroll.set_policy(Gtk.PolicyType.NEVER, Gtk.PolicyType.AUTOMATIC)
        self.macro_grid = self._grid()
        scroll.add(self.macro_grid)
        page.pack_start(scroll, True, True, 0)
        return page

    def _make_detail_page(self):
        page = Gtk.Box(orientation=Gtk.Orientation.VERTICAL, spacing=8)
        page.pack_start(self._back_button(self._show_group, "Back to macros"), False, False, 0)
        self.macro_title = self._heading("")
        page.pack_start(self.macro_title, False, False, 0)
        self.macro_description = Gtk.Label(xalign=0)
        self.macro_description.set_line_wrap(True)
        page.pack_start(self.macro_description, False, False, 0)
        self.run_button = Gtk.Button(label="Run macro")
        self.run_button.get_style_context().add_class("viivain-pen-primary")
        self.run_button.set_size_request(-1, 72)
        self.run_button.connect("clicked", self._run_macro)
        page.pack_start(self.run_button, False, False, 4)
        scroll = self._gtk.ScrolledWindow()
        scroll.set_policy(Gtk.PolicyType.NEVER, Gtk.PolicyType.AUTOMATIC)
        self.param_scroll = scroll
        self.params_box = Gtk.Box(orientation=Gtk.Orientation.VERTICAL, spacing=8)
        self.params_box.set_margin_end(4)
        scroll.add(self.params_box)
        page.pack_start(scroll, True, True, 0)
        return page

    @staticmethod
    def _grid():
        grid = Gtk.Grid(column_spacing=10, row_spacing=10, column_homogeneous=True)
        grid.set_valign(Gtk.Align.START)
        grid.set_vexpand(False)
        grid.set_margin_end(4)
        grid.set_margin_bottom(10)
        return grid

    @staticmethod
    def _heading(text):
        label = Gtk.Label(label=text, xalign=0)
        label.get_style_context().add_class("viivain-macro-heading")
        return label

    @staticmethod
    def _back_button(handler, label):
        button = Gtk.Button(label=f"← {label}")
        button.set_halign(Gtk.Align.START)
        button.connect("clicked", handler)
        return button

    def _card(self, name, icon, handler):
        button = self._gtk.Button(icon, name, "color1")
        button.set_size_request(-1, 108)
        button.connect("clicked", handler)
        return button

    @staticmethod
    def _clear(container):
        for child in container.get_children():
            container.remove(child)

    def activate(self):
        self._load_macros()
        self._show_overview()

    def back(self):
        page = self.stack.get_visible_child_name()
        if page == "detail":
            self._show_group()
            return True
        if page == "group":
            self._show_overview()
            return True
        return False

    def _load_macros(self):
        self.available = {}
        for macro in self._printer.get_gcode_macros():
            config = self._printer.get_macro(macro)
            if config and "rename_existing" not in config and macro.upper() not in {"PICK_UP_1", "LEAVE_1", "PEN_RACK_X", "PEN_RACK_ENABLE"}:
                self.available[macro.upper()] = config

        assigned = set()
        self.groups = []
        for title, icon, names in GROUPS:
            present = [name for name in names if name in self.available]
            if present:
                self.groups.append((title, icon, present))
                assigned.update(present)
        other = sorted(set(self.available) - assigned)
        if other:
            self.groups.append(("Other", "custom-script", other))

        self._clear(self.group_grid)
        for index, (title, icon, names) in enumerate(self.groups):
            button = self._card(f"{title}  ·  {len(names)}", icon,
                                lambda _, i=index: self._open_group(i))
            self.group_grid.attach(button, index % 2, index // 2, 1, 1)
        if not self.groups:
            self.group_grid.attach(Gtk.Label(label="No macros available"), 0, 0, 2, 1)
        self.group_grid.show_all()

    def _open_group(self, index):
        self.current_group = index
        title, icon, names = self.groups[index]
        self.group_title.set_text(title)
        self._clear(self.macro_grid)
        for position, macro in enumerate(names):
            button = self._card(macro.replace("_", " ").title(), icon,
                                lambda _, name=macro: self._open_macro(name))
            button.set_tooltip_text(macro)
            self.macro_grid.attach(button, position % 2, position // 2, 1, 1)
        self.macro_grid.show_all()
        self.stack.set_visible_child_name("group")

    def _open_macro(self, macro):
        self.current_macro = macro
        self.macro_title.set_text(macro)
        self._clear(self.params_box)
        self.param_entries = {}
        config = self.available[macro]
        self.macro_description.set_text(config.get("description", ""))
        params = list(dict.fromkeys(PARAM_PATTERN.findall(config.get("gcode", ""))))
        if not params:
            self.params_box.pack_start(
                Gtk.Label(label="No parameters required.", xalign=0), False, False, 0
            )
        for param in params:
            self.params_box.pack_start(Gtk.Label(label=param, xalign=0), False, False, 0)
            entry = Gtk.Entry()
            entry.set_placeholder_text(
                "Type YES to allow normal speed" if macro == "GENTLE_UNLOCK" and param == "CONFIRM"
                else "Leave blank for the macro default"
            )
            entry.connect("button-press-event", self._show_keyboard)
            entry.connect("touch-event", self._show_keyboard)
            entry.connect("focus-out-event", self._screen.remove_keyboard)
            self.param_entries[param] = entry
            self.params_box.pack_start(entry, False, False, 0)
        self.params_box.show_all()
        self.run_button.set_label(f"Run {macro}")
        self.stack.set_visible_child_name("detail")

    def _show_keyboard(self, entry, event):
        self._screen.show_keyboard(entry, event)
        GLib.timeout_add(100, self._scroll_to_entry, entry)

    def _scroll_to_entry(self, entry):
        adjustment = self.param_scroll.get_vadjustment()
        adjustment.set_value(max(0, entry.get_allocation().y - 40))
        return False

    def _run_macro(self, widget):
        params = []
        for name, entry in self.param_entries.items():
            value = entry.get_text().strip()
            if value:
                if not re.fullmatch(r"[A-Za-z0-9_+.\-]+", value):
                    self._screen.show_popup_message(f"Invalid value for {name}", 2)
                    return
                params.append(f"{name}={value}")
        script = " ".join((self.current_macro, *params))
        self._screen.remove_keyboard()
        self._screen._send_action(widget, "printer.gcode.script", {"script": script})

    def _show_group(self, _widget=None):
        self.stack.set_visible_child_name("group")

    def _show_overview(self, _widget=None):
        self.stack.set_visible_child_name("overview")
