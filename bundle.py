#!/usr/bin/env python3
"""
Cipher Protocol - Standalone Distribution Bundler
Compiles index.html, all modular CSS stylesheets, and all JS files into
a single, standalone, offline, 100% self-contained HTML file in dist/index.html.
Requires zero external dependencies.
"""

import os
import re

def bundle():
    base_dir = os.path.dirname(os.path.abspath(__file__))
    dist_dir = os.path.join(base_dir, "dist")
    os.makedirs(dist_dir, exist_ok=True)

    index_path = os.path.join(base_dir, "index.html")
    with open(index_path, "r", encoding="utf-8") as f:
        html = f.read()

    # 1. Inline CSS stylesheets
    def replace_css(match):
        css_rel = match.group(1)
        css_path = os.path.join(base_dir, css_rel)
        if os.path.exists(css_path):
            with open(css_path, "r", encoding="utf-8") as f:
                css_content = f.read()
            return f"<style>\n/* Inlined: {css_rel} */\n{css_content}\n</style>"
        return match.group(0)

    html = re.sub(r'<link\s+rel="stylesheet"\s+href="([^"]+)">', replace_css, html)

    # 2. Inline JavaScript files
    def replace_js(match):
        js_rel = match.group(1)
        js_path = os.path.join(base_dir, js_rel)
        if os.path.exists(js_path):
            with open(js_path, "r", encoding="utf-8") as f:
                js_content = f.read()
            return f"<script>\n// Inlined: {js_rel}\n{js_content}\n</script>"
        return match.group(0)

    html = re.sub(r'<script\s+src="([^"]+)"></script>', replace_js, html)

    dist_index = os.path.join(dist_dir, "index.html")
    with open(dist_index, "w", encoding="utf-8") as f:
        f.write(html)

    size_kb = len(html.encode("utf-8")) / 1024
    try:
        print(f"[OK] Successfully bundled standalone game into: {dist_index}")
        print(f"[OK] Total bundle size: {size_kb:.1f} KB (Self-contained, offline-ready)")
    except Exception:
        pass

if __name__ == "__main__":
    import sys
    if hasattr(sys.stdout, 'reconfigure'):
        try:
            sys.stdout.reconfigure(encoding='utf-8', errors='replace')
        except Exception:
            pass
    bundle()
