import base64
import json
import threading
import unittest
from datetime import datetime
from http.server import ThreadingHTTPServer
from urllib.request import urlopen

import analog_clock
import server


def black(pixels, x, y):
    return bool(pixels[y * (analog_clock.WIDTH // 8) + x // 8] & (0x80 >> (x % 8)))


class AnalogClockTests(unittest.TestCase):
    def test_face_has_clockface_batons_and_block_hands(self):
        timestamp = datetime(2026, 11, 16, 3, 15, 30).timestamp()
        width, height, pixels, label = analog_clock.render(timestamp, "second")
        self.assertEqual((width, height, len(pixels)), (512, 512, 512 * 512 // 8))
        self.assertEqual(label, "03:15:30")
        self.assertTrue(black(pixels, 256, 42))  # 12-hour baton
        self.assertTrue(black(pixels, 470, 256))  # 3-hour baton
        self.assertTrue(black(pixels, 278, 47))  # adjacent minute mark
        self.assertTrue(black(pixels, 360, 256))  # long, square-ended minute hand
        self.assertTrue(black(pixels, 256, 418))  # second-hand disc
        self.assertFalse(black(pixels, 38, 38))

        _, _, minute_pixels, minute_label = analog_clock.render(timestamp, "minute")
        self.assertEqual(minute_label, "03:15")
        self.assertFalse(black(minute_pixels, 256, 418))

    def test_analog_print_is_one_uncut_image_and_preview_does_not_queue(self):
        timestamp = datetime(2026, 11, 16, 3, 15, 30).timestamp()
        label, packet, height = server.clock_frame(timestamp, "second", "analog")
        self.assertEqual((label, height), ("03:15:30", 512))
        self.assertEqual(packet[:10], b"\x1b@\x1dv0\x00\x40\x00\x00\x01")
        self.assertNotIn(b"\x1dV", packet)
        self.assertEqual(server.clock_frame(timestamp, "minute", "digital")[2], 0)
        with self.assertRaises(ValueError):
            server.start_clock("second", "unknown")

        before = len(server.jobs)
        httpd = ThreadingHTTPServer(("127.0.0.1", 0), server.Handler)
        thread = threading.Thread(target=httpd.serve_forever, daemon=True)
        thread.start()
        try:
            with urlopen(f"http://127.0.0.1:{httpd.server_port}/api/clock/preview/second", timeout=3) as response:
                preview = json.load(response)
            self.assertEqual((preview["width"], preview["height"], preview["cut"]), (512, 512, False))
            self.assertEqual(len(base64.b64decode(preview["data"])), 512 * 512 // 8)
            self.assertEqual(len(server.jobs), before)
        finally:
            httpd.shutdown()
            httpd.server_close()


if __name__ == "__main__":
    unittest.main()
