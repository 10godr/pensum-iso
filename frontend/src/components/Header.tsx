import { useMemo } from "react";
import type { Course } from "../lib/types";
import { termStats, totalCredits } from "../lib/graph";

interface Props {
  courses: Course[];
  query: string;
  onQuery: (q: string) => void;
  onReset: () => void;
  resetEnabled: boolean;
}

export function Header({ courses, query, onQuery, onReset, resetEnabled }: Props) {
  const stats = useMemo(() => {
    const terms = termStats(courses);
    return {
      courses: courses.length,
      credits: totalCredits(courses),
      terms: terms.length,
    };
  }, [courses]);

  return (
    <header className="hdr">
      <div className="brandrow">
        <h1 className="h1">
          Pensum · <span className="accent">Ingeniería de Software</span>
        </h1>
        <span className="sub">UNAPEC</span>
      </div>

      <div className="stats">
        <span className="stat">
          <b>{stats.terms}</b> cuatrimestres
        </span>
        <span className="stat">
          <b>{stats.courses}</b> materias
        </span>
        <span className="stat hero">
          <b>{stats.credits}</b> créditos <span style={{ opacity: 0.7 }}>(+ optativa)</span>
        </span>
      </div>

      <div className="tools">
        <div className={`search${query ? " has" : ""}`}>
          <input
            type="search"
            inputMode="search"
            autoComplete="off"
            placeholder="Buscar materia o código…"
            aria-label="Buscar materia o código"
            value={query}
            onChange={(e) => onQuery(e.target.value)}
          />
          <button className="clr" aria-label="Limpiar búsqueda" onClick={() => onQuery("")}>
            ×
          </button>
        </div>
        <button className="btn" onClick={onReset} disabled={!resetEnabled}>
          Reiniciar
        </button>
      </div>

      <div className="legend">
        <span>
          <i className="lg" /> requisito
        </span>
        <span>
          <i className="lg req" /> debes aprobar antes
        </span>
        <span>
          <i className="lg unlock" /> lo que habilita
        </span>
        <span className="tip">Toca una materia para ver su cadena</span>
      </div>
    </header>
  );
}
