#!/usr/bin/env python3
"""Assembles modular src/ files into a single self-contained index.html."""
import pathlib
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent
SRC = ROOT / "src"
OUT = ROOT / "index.html"

JS_ORDER = [
    "00-config.js",
    "01-textures-geo.js",
    "02-shaders-post.js",
    "03-world-central.js",
    "04-world-islands.js",
    "05-characters.js",
    "06-audio.js",
    "07-story-minigames.js",
    "08-finale-freemode.js",
    "09-ui-camera-main.js",
]

def build():
    head = (SRC / "head.html").read_text(encoding="utf-8")
    css = (SRC / "styles.css").read_text(encoding="utf-8")
    body = (SRC / "body.html").read_text(encoding="utf-8")

    js_parts = []
    for name in JS_ORDER:
        p = SRC / name
        if p.exists():
            js_parts.append(f"// ============================================================================\n// MODULE: {name}\n// ============================================================================\n" + p.read_text(encoding="utf-8"))

    combined_js = "\n\n".join(js_parts)

    # Syntax-check assembled JS as ESM using node --input-type=module --check
    proc = subprocess.run(
        ["node", "--input-type=module", "--check"],
        input=combined_js,
        text=True,
        capture_output=True,
    )
    if proc.returncode != 0:
        print("JS SYNTAX CHECK FAILED:", file=sys.stderr)
        print(proc.stderr, file=sys.stderr)
        sys.exit(1)

    html = f"""<!DOCTYPE html>
<html lang="id">
<head>
{head}
<style>
{css}
</style>
</head>
<body>
{body}
<script type="module">
{combined_js}
</script>
</body>
</html>
"""
    OUT.write_text(html, encoding="utf-8")
    lines = html.count("\n") + 1
    kb = len(html.encode("utf-8")) / 1024.0
    print(f"Built {OUT} ({lines} lines, {kb:.1f} KB) — JS syntax OK.")

if __name__ == "__main__":
    build()
