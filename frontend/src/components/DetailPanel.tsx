import type { Course } from "../lib/types";
import { areaOf, chainOf, displayCode, type Maps } from "../lib/graph";

interface Props {
  course: Course | null;
  maps: Maps;
  onClose: () => void;
}

export function DetailPanel({ course, maps, onClose }: Props) {
  const chain = course ? chainOf(course.code, maps) : null;
  const nUnlock = chain?.descendants.size ?? 0;

  return (
    <div className={`detail${course ? " show" : ""}`} role="dialog" aria-label="Detalle de materia">
      {course && (
        <div className="dtop">
          <div>
            <div className="dcode">
              {displayCode(course.code)} · {course.area ?? areaOf(course.code)}
            </div>
            <p className="dname">{course.name}</p>
            <div className="dmeta">
              <span className="pill">
                {course.credits != null ? `${course.credits} créditos` : "sin crédito"}
              </span>
              <span className="pill">Cuatri. {course.term}</span>
              <span className="pill req">
                Requisito: <b>{course.prereqs.length ? course.prereqs.join(", ") : "ninguno"}</b>
              </span>
              {nUnlock > 0 && (
                <span className="pill unlock">
                  Habilita {nUnlock} materia{nUnlock > 1 ? "s" : ""}
                </span>
              )}
              {course.flag && <span className="pill req">{course.flag}</span>}
            </div>
          </div>
          <button className="dclose" aria-label="Cerrar detalle" onClick={onClose}>
            ×
          </button>
        </div>
      )}
    </div>
  );
}
