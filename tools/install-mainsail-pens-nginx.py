#!/usr/bin/env python3
"""Replace Mainsail's index location with the persistent Viivain include."""

from pathlib import Path

site = Path('/etc/nginx/sites-available/mainsail')
old = '''    location = /index.html {
        add_header Cache-Control "no-store, no-cache, must-revalidate";
    }
'''
new = '    include /etc/nginx/snippets/viivain-pens.conf;\n'
content = site.read_text()
if new in content:
    print('Viivain Pens include already installed')
elif content.count(old) == 1:
    site.write_text(content.replace(old, new))
    print('Viivain Pens include installed')
else:
    raise SystemExit('Mainsail Nginx configuration differs; no changes made')
