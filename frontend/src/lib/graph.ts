import type { AreaStat, Course, TermStat } from "./types";

const AREA_BY_PREFIX: Record<string, string> = {
  ISO: "Software", INF: "Software", ISC: "Software",
  MAT: "Matemática",
  ENG: "Inglés", IDI: "Inglés",
  ESP: "Lengua",
  SOC: "Social / Hum.", DER: "Social / Hum.",
  ING: "Física",
  CON: "Gestión", ADM: "Gestión",
  ELEC: "Electiva",
  TFG: "Grado", ODEP: "Grado",
};

export function areaOf(code: string): string {
  const prefix = code.replace(/[0-9]/g, "");
  return AREA_BY_PREFIX[prefix] ?? "Otras";
}

/** Código a mostrar: las electivas comparten el grupo "ISO-11". */
export function displayCode(code: string): string {
  return code.startsWith("ELEC") ? "ISO-11" : code;
}

export function withAreas(courses: Course[]): Course[] {
  return courses.map((c) => ({ ...c, area: c.area ?? areaOf(c.code) }));
}

export interface Maps {
  byCode: Map<string, Course>;
  prereqs: Map<string, string[]>;
  unlocks: Map<string, string[]>;
}

export function buildMaps(courses: Course[]): Maps {
  const byCode = new Map(courses.map((c) => [c.code, c]));
  const prereqs = new Map(courses.map((c) => [c.code, c.prereqs]));
  const unlocks = new Map<string, string[]>(courses.map((c) => [c.code, []]));
  for (const c of courses) {
    for (const p of c.prereqs) {
      if (unlocks.has(p)) unlocks.get(p)!.push(c.code);
    }
  }
  return { byCode, prereqs, unlocks };
}

function walk(start: string, edges: Map<string, string[]>): Set<string> {
  const seen = new Set<string>();
  const stack = [...(edges.get(start) ?? [])];
  while (stack.length) {
    const node = stack.pop()!;
    if (!seen.has(node)) {
      seen.add(node);
      stack.push(...(edges.get(node) ?? []));
    }
  }
  return seen;
}

export interface Chain {
  ancestors: Set<string>;
  descendants: Set<string>;
  all: Set<string>;
}

export function chainOf(code: string, maps: Maps): Chain {
  const ancestors = walk(code, maps.prereqs);
  const descendants = walk(code, maps.unlocks);
  const all = new Set<string>([code, ...ancestors, ...descendants]);
  return { ancestors, descendants, all };
}

export function termStats(courses: Course[]): TermStat[] {
  const terms = [...new Set(courses.map((c) => c.term))].sort((a, b) => a - b);
  return terms.map((term) => {
    const list = courses.filter((c) => c.term === term);
    return {
      term,
      courses: list.length,
      credits: list.reduce((s, c) => s + (c.credits ?? 0), 0),
    };
  });
}

export function areaStats(courses: Course[]): AreaStat[] {
  const areas = [...new Set(courses.map((c) => c.area ?? areaOf(c.code)))].sort();
  return areas.map((area) => {
    const list = courses.filter((c) => (c.area ?? areaOf(c.code)) === area);
    return {
      area,
      courses: list.length,
      credits: list.reduce((s, c) => s + (c.credits ?? 0), 0),
    };
  });
}

export function totalCredits(courses: Course[]): number {
  return courses.reduce((s, c) => s + (c.credits ?? 0), 0);
}
