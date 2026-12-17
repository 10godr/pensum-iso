import { forwardRef } from "react";
import type { Course } from "../lib/types";
import { displayCode } from "../lib/graph";

interface Props {
  course: Course;
  className: string;
  onSelect: (code: string) => void;
}

export const CourseNode = forwardRef<HTMLButtonElement, Props>(
  ({ course, className, onSelect }, ref) => {
    const credits = course.credits != null ? `${course.credits} cr` : "—";
    const ariaCredits = course.credits != null ? `${course.credits} créditos` : "sin crédito";
    const isElective = course.code.startsWith("ELEC");

    return (
      <button
        ref={ref}
        type="button"
        className={`node${isElective ? " elective" : ""}${className ? " " + className : ""}`}
        aria-label={`${course.name}, ${ariaCredits}`}
        onClick={() => onSelect(course.code)}
      >
        <div className="top">
          <span className="code">{displayCode(course.code)}</span>
          <span className="crbadge">{credits}</span>
        </div>
        <div className="nm">{course.name}</div>
        {course.prereqs.length > 0 && (
          <div className="req">
            <span className="lbl">req</span>
            {course.prereqs.map((p) => (
              <span key={p}>{p}</span>
            ))}
          </div>
        )}
        {course.flag && <div className="flag">{course.flag}</div>}
      </button>
    );
  }
);
CourseNode.displayName = "CourseNode";
