#!/usr/bin/env python3
"""Disable both Viivain timelapse integrations without touching bot secrets."""

from pathlib import Path
import shutil
import stat
import tempfile


def disable_section(path: Path, backup: Path) -> None:
    lines = path.read_text().splitlines(keepends=True)
    if "[timelapse]\n" not in lines:
        if any(line.startswith("#[timelapse]") for line in lines):
            print(f"Already disabled: {path}")
            return
        raise RuntimeError(f"No timelapse section in {path}")

    shutil.copy2(path, backup)
    in_section = False
    output = []
    for line in lines:
        if line.startswith("[timelapse]"):
            in_section = True
        elif line.startswith("[") and in_section:
            in_section = False
        output.append("#" + line if in_section and line.strip() and not line.startswith("#") else line)

    with tempfile.NamedTemporaryFile("w", dir=path.parent, delete=False) as temp:
        temp.write("".join(output))
        temp_path = Path(temp.name)
    temp_path.chmod(stat.S_IMODE(backup.stat().st_mode))
    temp_path.replace(path)
    print(f"Disabled: {path}; backup: {backup}")


if __name__ == "__main__":
    config = Path.home() / "printer_data/config"
    backups = Path.home() / "viivain-ui/backups"
    backups.mkdir(mode=0o700, parents=True, exist_ok=True)
    backups.chmod(0o700)
    disable_section(config / "moonraker.conf", backups / "moonraker.conf.before-disable-timelapse")
    disable_section(config / "telegram.conf", backups / "telegram.conf.before-disable-timelapse")
