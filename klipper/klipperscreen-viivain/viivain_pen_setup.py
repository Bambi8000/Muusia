"""Touch-friendly pen setup for Viivain's KlipperScreen.

The panel reads Klipper's reported state and calls the same non-motion
configuration macros as the Mainsail Pens page. It never assumes that the
reported dock or rack occupancy is a physical sensor reading.
"""

import math
import re

import gi

gi.require_version("Gtk", "3.0")
from gi.repository import Gtk

from ks_includes.screen_panel import ScreenPanel


class Panel(ScreenPanel):
    def __init__(self, screen, title=None, **kwargs):
        super().__init__(screen, title or "Pen Setup", **kwargs)
        self.state = {}
        self.selected_slot = 1
        self.busy = False
        self.rack_buttons = {}

        root = Gtk.Box(orientation=Gtk.Orientation.VERTICAL, spacing=8)
        root.set_vexpand(True)
        root.set_margin_start(12)
        root.set_margin_end(12)
        root.set_margin_top(8)
        root.set_margin_bottom(8)

        overview = Gtk.Box(orientation=Gtk.Orientation.VERTICAL, spacing=10)
        summary = Gtk.Box(orientation=Gtk.Orientation.HORIZONTAL, spacing=10)
        self.dock_label = Gtk.Label(xalign=0, hexpand=True)
        self.dock_label.set_line_wrap(True)
        summary.pack_start(self.dock_label, True, True, 0)
        self.refresh_button = self._button("Refresh", self.refresh)
        summary.pack_end(self.refresh_button, False, False, 0)
        overview.pack_start(summary, False, False, 0)

        mode = Gtk.Box(orientation=Gtk.Orientation.HORIZONTAL, spacing=8)
        mode.pack_start(Gtk.Label(label="Pen change", xalign=0), False, False, 0)
        self.manual_button = self._button("Manual", lambda _: self._command("PEN_MODE MODE=MANUAL"))
        mode.pack_start(self.manual_button, True, True, 0)
        overview.pack_start(mode, False, False, 0)

        rack_scroll = self._gtk.ScrolledWindow()
        rack_scroll.set_policy(Gtk.PolicyType.NEVER, Gtk.PolicyType.AUTOMATIC)
        rack_grid = Gtk.Grid(column_spacing=8, row_spacing=8,
                             column_homogeneous=True, hexpand=True)
        rack_grid.set_margin_end(4)
        rack_grid.set_margin_bottom(8)
        for slot in range(1, 11):
            button = self._button("", lambda _, n=slot: self._select_slot(n))
            button.get_child().set_line_wrap(True)
            button.get_child().set_justify(Gtk.Justification.LEFT)
            button.get_child().set_xalign(0)
            button.get_style_context().add_class("viivain-pen-rack")
            self.rack_buttons[slot] = button
            rack_grid.attach(button, (slot - 1) % 2, (slot - 1) // 2, 1, 1)
        rack_scroll.add(rack_grid)
        overview.pack_start(rack_scroll, True, True, 0)

        edit_page = Gtk.Box(orientation=Gtk.Orientation.VERTICAL, spacing=8)
        back_button = self._button("← All racks", self._show_racks)
        back_button.set_halign(Gtk.Align.START)
        edit_page.pack_start(back_button, False, False, 0)
        edit_scroll = self._gtk.ScrolledWindow()
        edit_scroll.set_policy(Gtk.PolicyType.NEVER, Gtk.PolicyType.AUTOMATIC)
        editor = Gtk.Box(orientation=Gtk.Orientation.VERTICAL, spacing=8)
        editor.set_margin_end(4)
        editor.set_margin_bottom(12)
        self.slot_title = self._heading("Rack 1")
        editor.pack_start(self.slot_title, False, False, 0)
        self.geometry_label = self._label("")
        editor.pack_start(self.geometry_label, False, False, 0)
        self.enable_button = self._button("", self._toggle_rack)
        editor.pack_start(self.enable_button, False, False, 0)

        assignment = Gtk.Grid(column_spacing=8, row_spacing=5,
                              column_homogeneous=True)
        assignment.attach(self._label("Pen"), 0, 0, 1, 1)
        assignment.attach(self._label("Holder"), 1, 0, 1, 1)
        self.pen_combo = Gtk.ComboBoxText()
        self.pen_changed_id = self.pen_combo.connect("changed", self._render_pen_details)
        self.holder_combo = Gtk.ComboBoxText()
        self.holder_combo.append("NORMAL", "Normal")
        self.holder_combo.append("LARGE", "Large")
        assignment.attach(self.pen_combo, 0, 1, 1, 1)
        assignment.attach(self.holder_combo, 1, 1, 1, 1)
        editor.pack_start(assignment, False, False, 0)

        assignment_actions = Gtk.Box(spacing=8)
        self.save_rack_button = self._button("Save rack", self._save_rack, primary=True)
        self.clear_rack_button = self._button("Clear rack", self._clear_rack)
        assignment_actions.pack_start(self.save_rack_button, True, True, 0)
        assignment_actions.pack_start(self.clear_rack_button, True, True, 0)
        editor.pack_start(assignment_actions, False, False, 0)

        editor.pack_start(self._heading("Pen details"), False, False, 4)
        editor.pack_start(self._label("Pen name"), False, False, 0)
        self.name_entry = self._entry()
        editor.pack_start(self.name_entry, False, False, 0)
        self.save_name_button = self._button("Save name", self._save_name)
        editor.pack_start(self.save_name_button, False, False, 0)

        editor.pack_start(self._heading("XY offset"), False, False, 4)
        holder_row = Gtk.Box(spacing=8)
        holder_row.pack_start(self._label("Holder size"), True, True, 0)
        self.offset_holder = Gtk.ComboBoxText()
        self.offset_holder.append("normal", "Normal")
        self.offset_holder.append("large", "Large")
        self.offset_holder.connect("changed", self._render_offset)
        holder_row.pack_start(self.offset_holder, True, True, 0)
        editor.pack_start(holder_row, False, False, 0)
        offset_row = Gtk.Grid(column_spacing=8, column_homogeneous=True)
        offset_row.attach(self._label("X (mm)"), 0, 0, 1, 1)
        offset_row.attach(self._label("Y (mm)"), 1, 0, 1, 1)
        self.offset_x = self._entry(number=True)
        self.offset_y = self._entry(number=True)
        offset_row.attach(self.offset_x, 0, 1, 1, 1)
        offset_row.attach(self.offset_y, 1, 1, 1, 1)
        editor.pack_start(offset_row, False, False, 0)
        self.offset_status = self._label("")
        editor.pack_start(self.offset_status, False, False, 0)
        self.save_offset_button = self._button("Save XY offset", self._save_offset)
        editor.pack_start(self.save_offset_button, False, False, 0)
        edit_scroll.add(editor)
        edit_page.pack_start(edit_scroll, True, True, 0)

        self.message = self._label("Rack assignments report configuration, not physical occupancy.")
        self.message.get_style_context().add_class("viivain-pen-note")
        self.stack = Gtk.Stack()
        self.stack.set_hhomogeneous(False)
        self.stack.set_vhomogeneous(False)
        self.stack.add_named(overview, "racks")
        self.stack.add_named(edit_page, "edit")
        self.stack.set_visible_child_name("racks")
        root.pack_start(self.stack, True, True, 0)
        root.pack_end(self.message, False, False, 0)
        self.content.pack_start(root, True, True, 0)
        self._render()

    @staticmethod
    def _label(text):
        label = Gtk.Label(label=text, xalign=0)
        label.set_line_wrap(True)
        return label

    def _heading(self, text):
        label = self._label(text)
        label.get_style_context().add_class("viivain-pen-heading")
        return label

    @staticmethod
    def _button(text, handler, primary=False):
        button = Gtk.Button(label=text)
        button.connect("clicked", handler)
        if primary:
            button.get_style_context().add_class("viivain-pen-primary")
        return button

    def _entry(self, number=False):
        entry = Gtk.Entry()
        if number:
            entry.set_input_purpose(Gtk.InputPurpose.NUMBER)
        entry.connect("button-press-event", self._screen.show_keyboard)
        entry.connect("touch-event", self._screen.show_keyboard)
        entry.connect("focus-out-event", self._screen.remove_keyboard)
        return entry

    def activate(self):
        self._show_racks()
        self.refresh()

    def back(self):
        if self.stack.get_visible_child_name() == "edit":
            self._show_racks()
            return True
        return False

    def process_update(self, action, data):
        if action == "notify_status_update" and isinstance(data, dict):
            if any(key in data for key in (
                "save_variables", "gcode_macro _PEN_MANAGER", "gcode_macro _PEN1_STATE"
            )):
                # Object notifications may contain only changed fields.
                self.refresh()
            elif "print_stats" in data:
                self.state.setdefault("print_stats", {}).update(data["print_stats"])
                self._render_summary()
                self._set_editor_sensitivity()

    def refresh(self, _widget=None):
        objects = {
            "save_variables": None,
            "gcode_macro _PEN_MANAGER": None,
            "gcode_macro _PEN1_STATE": None,
            "print_stats": None,
            "webhooks": None,
        }
        if not self._screen._ws.api.query_objects(objects, self._on_status):
            self._notice("Klipper is disconnected.", error=True)

    def _on_status(self, data, _method, _params):
        if "error" in data:
            self._notice(data["error"].get("message", "Cannot read pen status."), error=True)
            return
        self.state = data.get("result", {}).get("status", {})
        self._render()

    def _variables(self):
        return self.state.get("save_variables", {}).get("variables", {})

    def _value(self, key, default=0):
        return self._variables().get(key, default)

    def _pen_name(self, pen):
        if not pen:
            return "Unassigned"
        return str(self._value(
            f"pen_{pen}_name",
            "Rotring Isograph" if pen == 1 else f"Pen {pen}"
        )).replace("_", " ")

    def _rack(self, slot):
        pen = int(self._value(f"rack_{slot}_pen"))
        holder = int(self._value(f"rack_{slot}_holder"))
        active = bool(int(self._value(f"rack_{slot}_active", 1 if slot == 1 else 0)))
        measured = slot == 1 or bool(int(self._value(f"rack_{slot}_enabled")))
        size = "normal" if holder == 1 else "large" if holder == 2 else ""
        offset_ready = bool(int(self._value(
            f"pen_{pen}_{size}_ready", 1 if pen == 1 and holder == 1 else 0
        ))) if pen and size else False
        return pen, holder, active, measured, offset_ready

    def _editable(self):
        return (not self.busy and self.state.get("webhooks", {}).get("state") == "ready"
                and self.state.get("print_stats", {}).get("state") not in ("printing", "paused"))

    def _render(self):
        self._render_summary()
        self._render_racks()
        self._render_editor()

    def _render_summary(self):
        manager = self.state.get("gcode_macro _PEN_MANAGER", {})
        loaded = bool(self.state.get("gcode_macro _PEN1_STATE", {}).get("loaded"))
        slot = int(manager.get("current_slot", 0))
        dock = f"Rack {slot} holder attached (reported)" if loaded and slot else (
            "Holder attached, rack unknown (reported)" if loaded else "Dock empty (reported)"
        )
        self.dock_label.set_text(dock)
        mode = int(manager.get("mode", 0))
        for button, selected in ((self.manual_button, mode == 0),):
            style = button.get_style_context()
            (style.add_class if selected else style.remove_class)("viivain-pen-selected")
            button.set_sensitive(self._editable())

    def _render_racks(self):
        for slot, button in self.rack_buttons.items():
            pen, holder, active, measured, offset_ready = self._rack(slot)
            holder_text = "Normal" if holder == 1 else "Large" if holder == 2 else "Holder unset"
            ready = pen > 0 and holder in (1, 2) and measured and offset_ready
            status = "Ready" if ready else "Needs setup"
            button.set_label(
                f"{slot:02d}  {self._pen_name(pen)}\n"
                f"{holder_text} · {'Enabled' if active else 'Off'} · {status}"
            )
            style = button.get_style_context()
            (style.add_class if slot == self.selected_slot else style.remove_class)(
                "viivain-pen-selected"
            )
            (style.remove_class if active else style.add_class)("viivain-pen-disabled")

    def _render_editor(self):
        slot = self.selected_slot
        pen, holder, active, measured, _ = self._rack(slot)
        self.slot_title.set_text(f"Rack {slot}")
        if slot == 1:
            geometry = "Position measured and tested."
        elif measured:
            geometry = f"Position X{self._value(f'rack_{slot}_x')} marked as measured."
        else:
            geometry = "Position unmeasured; automatic change stops before motion."
        self.geometry_label.set_text(geometry)
        self.enable_button.set_label("Enabled for this job" if active else "Disabled for this job")
        self._set_editor_sensitivity()

        self.pen_combo.handler_block(self.pen_changed_id)
        self.pen_combo.remove_all()
        self.pen_combo.append("0", "Unassigned")
        for n in range(1, 11):
            self.pen_combo.append(str(n), f"{n} · {self._pen_name(n)}")
        self.pen_combo.set_active_id(str(pen))
        self.pen_combo.handler_unblock(self.pen_changed_id)
        self.holder_combo.set_active_id("LARGE" if holder == 2 else "NORMAL")
        self.offset_holder.set_active_id("normal")
        self._render_pen_details()

    def _set_editor_sensitivity(self):
        editable = self._editable()
        for widget in (self.enable_button, self.pen_combo, self.holder_combo,
                       self.save_rack_button, self.clear_rack_button):
            widget.set_sensitive(editable)
        self._set_pen_sensitivity()

    def _set_pen_sensitivity(self):
        editable = self._editable() and self._selected_pen() > 0
        for widget in (self.name_entry, self.save_name_button, self.offset_holder,
                       self.offset_x, self.offset_y):
            widget.set_sensitive(editable)
        self.save_offset_button.set_sensitive(
            editable and not (self._selected_pen() == 1
                              and self.offset_holder.get_active_id() == "normal")
        )

    def _selected_pen(self):
        return int(self.pen_combo.get_active_id() or 0)

    def _render_pen_details(self, _widget=None):
        pen = self._selected_pen()
        self.name_entry.set_text(
            str(self._value(f"pen_{pen}_name", "Rotring_Isograph" if pen == 1 else f"Pen_{pen}"))
            if pen else ""
        )
        self._render_offset()

    def _render_offset(self, _widget=None):
        pen = self._selected_pen()
        holder = self.offset_holder.get_active_id() or "normal"
        self.offset_x.set_text(str(self._value(f"pen_{pen}_{holder}_x", 0)) if pen else "")
        self.offset_y.set_text(str(self._value(f"pen_{pen}_{holder}_y", 0)) if pen else "")
        ready = bool(int(self._value(
            f"pen_{pen}_{holder}_ready", 1 if pen == 1 and holder == "normal" else 0
        ))) if pen else False
        self.offset_status.set_text(
            "Reference: X0 Y0" if pen == 1 and holder == "normal"
            else "Offset calibrated" if ready else "Offset not calibrated"
        )
        self._set_pen_sensitivity()

    def _select_slot(self, slot):
        self.selected_slot = slot
        self._render_racks()
        self._render_editor()
        self.stack.set_visible_child_name("edit")

    def _show_racks(self, _widget=None):
        self.stack.set_visible_child_name("racks")

    def _toggle_rack(self, _widget):
        _, _, active, _, _ = self._rack(self.selected_slot)
        self._command(f"PEN_RACK_ENABLE SLOT={self.selected_slot} ENABLE={0 if active else 1}")

    def _save_rack(self, _widget):
        pen = self._selected_pen()
        holder = self.holder_combo.get_active_id() or "NORMAL"
        self._command(
            f"PEN_SLOT SLOT={self.selected_slot} PEN={pen}"
            + (f" HOLDER={holder}" if pen else "")
        )

    def _clear_rack(self, _widget):
        self._command(f"PEN_SLOT SLOT={self.selected_slot} PEN=0")

    def _save_name(self, _widget):
        pen = self._selected_pen()
        name = self.name_entry.get_text().strip()
        if not pen or not re.fullmatch(r"[A-Za-z0-9_]{1,32}", name):
            self._notice("Use 1–32 letters, numbers or underscores.", error=True)
            return
        self._command(f"PEN_NAME PEN={pen} NAME={name}")

    def _save_offset(self, _widget):
        pen = self._selected_pen()
        holder = self.offset_holder.get_active_id() or "normal"
        if not pen or (pen == 1 and holder == "normal"):
            self._notice("The normal Rotring is the X0 Y0 reference.", error=True)
            return
        try:
            x = float(self.offset_x.get_text())
            y = float(self.offset_y.get_text())
        except ValueError:
            self._notice("Enter valid X and Y millimetres.", error=True)
            return
        if not math.isfinite(x) or not math.isfinite(y):
            self._notice("Enter finite X and Y values.", error=True)
            return
        self._command(f"PEN_OFFSET PEN={pen} HOLDER={holder.upper()} X={x:.3f} Y={y:.3f}")

    def _command(self, script):
        if not self._editable():
            self._notice("Setup is available when Klipper is ready and idle.", error=True)
            return
        self.busy = True
        self._set_editor_sensitivity()
        self.manual_button.set_sensitive(False)
        self.auto_button.set_sensitive(False)
        self._notice("Saving…")
        if not self._screen._ws.api.gcode_script(script, self._on_command):
            self.busy = False
            self._notice("Klipper is disconnected.", error=True)
            self._set_editor_sensitivity()

    def _on_command(self, data, _method, _params):
        self.busy = False
        if "error" in data:
            self._notice(data["error"].get("message", "Could not save settings."), error=True)
            self._render()
            return
        self._notice("Saved in Klipper.")
        self.refresh()

    def _notice(self, message, error=False):
        self.message.set_text(message)
        style = self.message.get_style_context()
        (style.add_class if error else style.remove_class)("viivain-pen-error")
