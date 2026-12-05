#!/usr/bin/env python3
"""Create a clean ZIP ready for manual Chrome Web Store upload."""

from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile
import json
import struct

ROOT = Path(__file__).resolve().parent.parent
manifest = json.loads((ROOT / "manifest.json").read_text(encoding="utf-8"))
version = manifest["version"]
required_icon = ROOT / "assets/icons/icon-128.png"
if not required_icon.is_file():
    raise SystemExit("Ícone obrigatório ausente: assets/icons/icon-128.png")
with required_icon.open("rb") as icon_file:
    header = icon_file.read(24)
if len(header) < 24 or header[:8] != b"\x89PNG\r\n\x1a\n":
    raise SystemExit("O ícone da extensão precisa ser um PNG válido.")
if struct.unpack(">II", header[16:24]) != (128, 128):
    raise SystemExit("O ícone principal precisa medir 128×128 pixels.")
for size in (16, 48):
    icon = ROOT / f"assets/icons/icon-{size}.png"
    if not icon.is_file():
        raise SystemExit(f"Ícone obrigatório ausente: {icon.relative_to(ROOT)}")

output_dir = ROOT / "dist"
output_dir.mkdir(exist_ok=True)
output = output_dir / f"orbita-{version}.zip"
with ZipFile(output, "w", ZIP_DEFLATED) as archive:
    archive.write(ROOT / "manifest.json", "manifest.json")
    for folder in ("src", "assets"):
        base = ROOT / folder
        for item in sorted(base.rglob("*")):
            if item.is_file():
                archive.write(item, item.relative_to(ROOT).as_posix())

with ZipFile(output) as archive:
    names = set(archive.namelist())
    if "manifest.json" not in names or "src/newtab/newtab.html" not in names:
        raise SystemExit("O pacote não contém os arquivos essenciais da extensão.")
    for size in (16, 48, 128):
        if f"assets/icons/icon-{size}.png" not in names:
            raise SystemExit(f"O pacote não contém o ícone {size}×{size}.")

print(f"Pacote criado: {output.relative_to(ROOT)}")
