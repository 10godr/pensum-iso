#!/usr/bin/env python3
"""Copia el pensum canónico del backend al frontend.

Fuente única de verdad: backend/app/data/pensum.json
Copia generada:        frontend/src/data/pensum.json

Ejecutar tras editar el pensum:
    python scripts/sync_data.py
"""
from pathlib import Path
import shutil

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "backend" / "app" / "data" / "pensum.json"
DST = ROOT / "frontend" / "src" / "data" / "pensum.json"

DST.parent.mkdir(parents=True, exist_ok=True)
shutil.copyfile(SRC, DST)
print(f"OK · {SRC.relative_to(ROOT)} -> {DST.relative_to(ROOT)}")
