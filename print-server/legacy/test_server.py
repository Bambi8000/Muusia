import base64
import json
import os
import tempfile
import threading
import time
import unittest
from http.server import ThreadingHTTPServer
from urllib.error import HTTPError
from urllib.request import Request, urlopen

import server


class PrintServerTests(unittest.TestCase):
    def test_native_ascii_commands_and_limits(self):
        body = {"font": "B", "lineSpacing": 18, "left": 22, "lines": ["01':;|", "  0011"]}
        data = server.escpos_text(body)
        self.assertIn(b"\x1bM\x01", data)
        self.assertIn(b"\x1b3\x12\x1b$\x16\x0001':;|\n\x1b$\x16\x00  0011\n", data)
        self.assertTrue(data.endswith(b"\x1bJ\x70\x1dV\x00\x1b@"))
        self.assertNotIn(b"\x1dv0", data)
        self.assertTrue(server.escpos_text(body, False).endswith(b"  0011\n\x1b@"))
        for change in ({"lines": ["\x1b@"]}, {"lines": ["ä"]}, {"lines": ["0\n1"]},
                       {"lines": ["0" * 57]}, {"lines": []}, {"lines": ["0"] * 4000},
                       {"font": "C"}, {"lineSpacing": True}, {"lineSpacing": 16},
                       {"left": -1}, {"left": True}, {"font": "A", "lineSpacing": 23}):
            with self.subTest(change=change), self.assertRaises(ValueError):
                server.escpos_text({**body, **change})

    def test_long_receipt_preserves_every_row_and_cuts_only_at_end(self):
        for height in (6400, 19200, 64000, server.MAX_HEIGHT):
            pixels = bytes(range(256)) * (height * 64 // 256) + bytes(range(height * 64 % 256))
            output = server.escpos_image(512, height, pixels)
            self.assertEqual(output[:2], b"\x1b@")
            position, restored = 2, bytearray()
            while len(restored) < len(pixels):
                self.assertEqual(output[position:position + 6], b"\x1dv0\x00\x40\x00")
                rows = output[position + 6] + 256 * output[position + 7]
                self.assertTrue(1 <= rows <= 256)
                position += 8
                restored.extend(output[position:position + rows * 64])
                position += rows * 64
            self.assertEqual(restored, pixels)
            self.assertEqual(output[position:], b"\x1bJ\x70\x1dV\x00")
            self.assertEqual(server.escpos_image(512, height, pixels, False), output[:position])
        with self.assertRaises(ValueError):
            server.escpos_image(512, server.MAX_HEIGHT + 1, b"")

    def test_escpos_image_chunks_and_cuts(self):
        pixels = bytes([0x80]) + bytes(512 * 257 // 8 - 1)
        output = server.escpos_image(512, 257, pixels)
        self.assertEqual(output[:10], b"\x1b@\x1dv0\x00\x40\x00\x00\x01")
        self.assertEqual(output[10], 0x80)
        self.assertEqual(output[10 + 256 * 64:10 + 256 * 64 + 8], b"\x1dv0\x00\x40\x00\x01\x00")
        self.assertTrue(output.endswith(b"\x1bJ\x70\x1dV\x00"))

    def test_http_queue_auth_and_file_output(self):
        with tempfile.TemporaryDirectory() as tmp:
            output_path = os.path.join(tmp, "receipt.bin")
            old_token = os.environ.get("MUUSIA_PRINT_TOKEN")
            old_output = os.environ.get("MUUSIA_PRINT_OUTPUT_FILE")
            os.environ["MUUSIA_PRINT_TOKEN"] = "test-token"
            os.environ["MUUSIA_PRINT_OUTPUT_FILE"] = output_path
            httpd = ThreadingHTTPServer(("127.0.0.1", 0), server.Handler)
            threading.Thread(target=httpd.serve_forever, daemon=True).start()
            threading.Thread(target=server.print_worker, daemon=True).start()
            base = f"http://127.0.0.1:{httpd.server_port}"
            try:
                height = 7000  # exceeds both the old row and HTTP body limits
                pixels = bytes([0x80]) + bytes(height * 64 - 2) + bytes([0x01])
                payload = json.dumps({"width": 512, "height": height, "data": base64.b64encode(pixels).decode(), "cut": False}).encode()
                with self.assertRaises(HTTPError) as denied:
                    urlopen(Request(base + "/api/jobs", data=payload, headers={"Content-Type": "application/json"}), timeout=2)
                self.assertEqual(denied.exception.code, 401)
                denied.exception.close()
                headers = {"Content-Type": "application/json", "X-Muusia-Token": "test-token", "Origin": "http://localhost:5173"}
                with urlopen(Request(base + "/api/jobs", data=payload, headers=headers), timeout=2) as response:
                    self.assertEqual(response.status, 202)
                    job_id = json.load(response)["id"]
                    self.assertEqual(response.headers["Access-Control-Allow-Origin"], "http://localhost:5173")
                for _ in range(50):
                    with urlopen(Request(base + "/api/jobs/" + job_id, headers=headers), timeout=2) as response:
                        status = json.load(response)["status"]
                    if status == "done":
                        break
                    time.sleep(0.01)
                self.assertEqual(status, "done")
                with open(output_path, "rb") as result:
                    self.assertEqual(result.read(), server.escpos_image(512, height, pixels, False))
                text = {"kind": "text", "font": "B", "lineSpacing": 18, "left": 22, "lines": ["01':;|", "  0011"], "cut": False}
                with urlopen(Request(base + "/health", headers=headers), timeout=2) as response:
                    self.assertIn("text", json.load(response)["formats"])
                with urlopen(Request(base + "/api/jobs", data=json.dumps(text).encode(), headers=headers), timeout=2) as response:
                    text_id = json.load(response)["id"]
                for _ in range(50):
                    with urlopen(Request(base + "/api/jobs/" + text_id, headers=headers), timeout=2) as response:
                        status = json.load(response)["status"]
                    if status == "done":
                        break
                    time.sleep(0.01)
                self.assertEqual(status, "done")
                with open(output_path, "rb") as result:
                    self.assertEqual(result.read(), server.escpos_image(512, height, pixels, False) + server.escpos_text(text, False))
                for invalid_text in ({**text, "lines": ["\x1b@"]}, {**text, "cut": "yes"}):
                    with self.assertRaises(HTTPError) as rejected:
                        urlopen(Request(base + "/api/jobs", data=json.dumps(invalid_text).encode(), headers=headers), timeout=2)
                    self.assertEqual(rejected.exception.code, 400)
                    rejected.exception.close()
                invalid = json.dumps({"width": 512, "height": server.MAX_HEIGHT + 1, "data": ""}).encode()
                with self.assertRaises(HTTPError) as too_long:
                    urlopen(Request(base + "/api/jobs", data=invalid, headers=headers), timeout=2)
                self.assertEqual(too_long.exception.code, 400)
                too_long.exception.close()
                with self.assertRaises(HTTPError) as wrong_origin:
                    urlopen(Request(base + "/health", headers={"X-Muusia-Token": "test-token", "Origin": "https://example.com"}), timeout=2)
                self.assertEqual(wrong_origin.exception.code, 403)
                wrong_origin.exception.close()
            finally:
                httpd.shutdown()
                httpd.server_close()
                if old_token is None:
                    os.environ.pop("MUUSIA_PRINT_TOKEN", None)
                else:
                    os.environ["MUUSIA_PRINT_TOKEN"] = old_token
                if old_output is None:
                    os.environ.pop("MUUSIA_PRINT_OUTPUT_FILE", None)
                else:
                    os.environ["MUUSIA_PRINT_OUTPUT_FILE"] = old_output


if __name__ == "__main__":
    unittest.main()
