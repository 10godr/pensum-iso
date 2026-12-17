"""API del pensum de Ingeniería de Software (UNAPEC).

Sirve los datos del pensum y calcula, del lado del servidor, las cadenas de
prerrequisitos (materias que habilitan a otra y materias de las que depende) y
los totales de créditos por cuatrimestre y por área.

Ejecutar en desarrollo:
    uvicorn app.main:app --reload
"""
from __future__ import annotations

import json
import re
from functools import lru_cache
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

DATA_PATH = Path(__file__).parent / "data" / "pensum.json"

AREA_BY_PREFIX = {
    "ISO": "Software", "INF": "Software", "ISC": "Software",
    "MAT": "Matemática",
    "ENG": "Inglés", "IDI": "Inglés",
    "ESP": "Lengua",
    "SOC": "Social / Hum.", "DER": "Social / Hum.",
    "ING": "Física",
    "CON": "Gestión", "ADM": "Gestión",
    "ELEC": "Electiva",
    "TFG": "Grado", "ODEP": "Grado",
}


def area_of(code: str) -> str:
    prefix = re.sub(r"[0-9]", "", code)
    return AREA_BY_PREFIX.get(prefix, "Otras")


@lru_cache(maxsize=1)
def load_pensum() -> dict:
    with DATA_PATH.open(encoding="utf-8") as fh:
        raw = json.load(fh)
    courses = raw["courses"]
    for c in courses:
        c["area"] = area_of(c["code"])
    # dependientes: inverso de prereqs
    deps: dict[str, list[str]] = {c["code"]: [] for c in courses}
    for c in courses:
        for p in c["prereqs"]:
            if p in deps:
                deps[p].append(c["code"])
    for c in courses:
        c["unlocks"] = deps[c["code"]]
    raw["by_code"] = {c["code"]: c for c in courses}
    return raw


def _walk(start: str, edges: dict[str, list[str]]) -> list[str]:
    seen: list[str] = []
    stack = list(edges.get(start, []))
    while stack:
        node = stack.pop()
        if node not in seen:
            seen.append(node)
            stack.extend(edges.get(node, []))
    return seen


app = FastAPI(
    title="Pensum ISO · UNAPEC",
    description="API del pensum de Ingeniería de Software: materias, créditos y cadenas de prerrequisitos.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["GET"],
    allow_headers=["*"],
)


@app.get("/")
def root() -> dict:
    data = load_pensum()
    return {
        "name": "Pensum ISO · UNAPEC",
        "career": data["career"],
        "endpoints": ["/api/health", "/api/pensum", "/api/stats", "/api/courses/{code}/chain"],
    }


@app.get("/api/health")
def health() -> dict:
    return {"status": "ok"}


@app.get("/api/pensum")
def pensum() -> dict:
    data = load_pensum()
    return {
        "career": data["career"],
        "university": data["university"],
        "plan": data["plan"],
        "note": data["note"],
        "courses": data["courses"],
    }


@app.get("/api/stats")
def stats() -> dict:
    data = load_pensum()
    courses = data["courses"]
    terms = sorted({c["term"] for c in courses})
    per_term = {
        t: {
            "courses": sum(1 for c in courses if c["term"] == t),
            "credits": sum(c["credits"] or 0 for c in courses if c["term"] == t),
        }
        for t in terms
    }
    areas = sorted({c["area"] for c in courses})
    per_area = {
        a: {
            "courses": sum(1 for c in courses if c["area"] == a),
            "credits": sum(c["credits"] or 0 for c in courses if c["area"] == a),
        }
        for a in areas
    }
    return {
        "total_courses": len(courses),
        "total_credits": sum(c["credits"] or 0 for c in courses),
        "terms": len(terms),
        "per_term": per_term,
        "per_area": per_area,
    }


@app.get("/api/courses/{code}/chain")
def chain(code: str) -> dict:
    data = load_pensum()
    code = code.upper()
    by_code = data["by_code"]
    if code not in by_code:
        raise HTTPException(status_code=404, detail=f"Materia '{code}' no encontrada")
    prereq_edges = {c["code"]: c["prereqs"] for c in data["courses"]}
    dep_edges = {c["code"]: c["unlocks"] for c in data["courses"]}
    ancestors = _walk(code, prereq_edges)
    descendants = _walk(code, dep_edges)
    return {
        "code": code,
        "name": by_code[code]["name"],
        "ancestors": ancestors,
        "descendants": descendants,
        "chain": [code, *ancestors, *descendants],
    }
