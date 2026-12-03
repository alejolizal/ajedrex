"""Empaqueta la aplicación estática en un HTML que abre desde el disco."""
import base64
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "dist"


def data_uri(content, mime):
    return f"data:{mime};base64," + base64.b64encode(content).decode("ascii")


def module_source(path):
    source = path.read_text(encoding="utf-8")

    def inline_import(match):
        dependency = (path.parent / match[1]).resolve()
        embedded = data_uri(module_source(dependency).encode(), "text/javascript")
        return f"from '{embedded}'"

    return re.sub(r"from ['\"](\./[^'\"]+\.js)['\"]", inline_import, source)


def main():
    assets = {}
    for pattern, mime in [("art/*.webp", "image/webp"), ("audio/*.wav", "audio/wav"), ("audio/*.mp3", "audio/mpeg"), ("data/*.json", "application/json"),
                          ("data/*.sqlite3", "application/vnd.sqlite3")]:
        for path in sorted(DIST.glob(pattern)):
            assets["./" + path.relative_to(DIST).as_posix()] = data_uri(path.read_bytes(), mime)

    html = (DIST / "index.html").read_text(encoding="utf-8")
    css = (DIST / "style.css").read_text(encoding="utf-8").replace("./art/hero.webp", assets["./art/hero.webp"])
    font_dir = DIST / "vendor" / "slackey"
    font = data_uri((font_dir / "slackey.woff2").read_bytes(), "font/woff2")
    css = css.replace("./vendor/slackey/slackey.woff2", font)
    license_text = (font_dir / "LICENSE").read_text(encoding="utf-8")
    css += f"\n/* Slackey — licencia de la fuente incluida\n{license_text}\n*/"
    html = html.replace('<link rel="stylesheet" href="./style.css">', f"<style>{css}</style>")
    for path in ("./art/fox.webp", "./art/lesson1.webp"):
        html = html.replace(f'src="{path}"', f'src="{assets[path]}"')
    # Hero and avatar are static; only dynamic lesson images and data need the lookup.
    dynamic = {k: v for k, v in assets.items() if k not in ("./art/hero.webp", "./art/fox.webp")}
    app = module_source(DIST / "app.js")
    html = html.replace('<script type="module" src="./app.js"></script>',
                        '<script id="embedded-assets" type="application/json">' + json.dumps(dynamic) +
                        '</script><script type="module">' + app + '</script>')
    target = ROOT / "Ajedrex.html"
    target.write_text(html, encoding="utf-8")
    print(f"{target.name}: {target.stat().st_size // 1024} KiB")


if __name__ == "__main__":
    main()
