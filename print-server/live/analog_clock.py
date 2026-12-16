"""512-dot direct-thermal clock face, based on Muusia's Clock Face geometry.

The dial uses twelve radial batons and four minute ticks between each pair.
Everything is rasterized on the Pi so the browser preview and paper share bytes.
"""

import math
from datetime import datetime

from PIL import Image, ImageDraw


WIDTH = HEIGHT = 512
CENTER = WIDTH // 2
DIAL_RADIUS = 214


def _direction(degrees):
    angle = math.radians(degrees)
    return math.sin(angle), -math.cos(angle)


def _baton(draw, angle, inner, outer, width):
    dx, dy = _direction(angle)
    tx, ty = -dy, dx
    half = width / 2
    draw.polygon([
        (CENTER + dx * outer - tx * half, CENTER + dy * outer - ty * half),
        (CENTER + dx * outer + tx * half, CENTER + dy * outer + ty * half),
        (CENTER + dx * inner + tx * half, CENTER + dy * inner + ty * half),
        (CENTER + dx * inner - tx * half, CENTER + dy * inner - ty * half),
    ], fill=0)


def render(timestamp, interval="second"):
    """Return (512, 512, MSB-first black=1 bytes, local HH:MM[:SS])."""
    if interval not in ("second", "minute"):
        raise ValueError("Clock interval must be second or minute")
    now = datetime.fromtimestamp(timestamp)
    image = Image.new("1", (WIDTH, HEIGHT), 1)
    draw = ImageDraw.Draw(image)

    # Same radial-baton construction as Muusia Clock Face. Four subdivisions
    # give 60 positions; quarter-hour batons are slightly stronger.
    for index in range(60):
        angle = index * 6
        if index % 5:
            _baton(draw, angle, DIAL_RADIUS - 8, DIAL_RADIUS, 3)
        else:
            quarter = index % 15 == 0
            _baton(draw, angle, DIAL_RADIUS - (32 if quarter else 25),
                   DIAL_RADIUS, 13 if quarter else 10)

    seconds = now.second + now.microsecond / 1_000_000
    minutes = now.minute + seconds / 60
    hours = now.hour % 12 + minutes / 60
    # Flat-ended, filled hands. The minute hand is longer and slimmer; the
    # second hand has the railway-clock disc near its tip.
    _baton(draw, hours * 30, -18, 108, 24)
    _baton(draw, minutes * 6, -21, 165, 16)
    if interval == "second":
        _baton(draw, seconds * 6, -34, 184, 5)
        dx, dy = _direction(seconds * 6)
        x, y = CENTER + dx * 167, CENTER + dy * 167
        draw.ellipse((x - 12, y - 12, x + 12, y + 12), fill=0)
    draw.ellipse((CENTER - 10, CENTER - 10, CENTER + 10, CENTER + 10), fill=0)

    # Pillow mode 1 stores white as 1; ESC/POS expects black as 1.
    pixels = bytes(value ^ 0xff for value in image.tobytes())
    label = now.strftime("%H:%M:%S" if interval == "second" else "%H:%M")
    return WIDTH, HEIGHT, pixels, label
