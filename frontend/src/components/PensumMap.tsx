import { useLayoutEffect, useMemo, useRef } from "react";
import type { Course } from "../lib/types";
import { chainOf, termStats, type Maps } from "../lib/graph";
import { CourseNode } from "./CourseNode";

interface Props {
  courses: Course[];
  maps: Maps;
  selected: string | null;
  query: string;
  onSelect: (code: string) => void;
}

interface Edge {
  from: string;
  to: string;
}

export function PensumMap({ courses, maps, selected, query, onSelect }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const nodeRefs = useRef(new Map<string, HTMLButtonElement>());
  const pathRefs = useRef(new Map<string, SVGPathElement>());

  const columns = useMemo(() => {
    const stats = termStats(courses);
    return stats.map((s) => ({
      ...s,
      list: courses.filter((c) => c.term === s.term),
    }));
  }, [courses]);

  const edges = useMemo<Edge[]>(
    () =>
      courses.flatMap((c) =>
        c.prereqs
          .filter((p) => maps.byCode.has(p))
          .map((p) => ({ from: p, to: c.code }))
      ),
    [courses, maps]
  );

  const chain = useMemo(
    () => (selected ? chainOf(selected, maps) : null),
    [selected, maps]
  );

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return null;
    return new Set(
      courses
        .filter(
          (c) => c.code.toLowerCase().includes(q) || c.name.toLowerCase().includes(q)
        )
        .map((c) => c.code)
    );
  }, [query, courses]);

  function nodeClass(code: string): string {
    if (chain) {
      if (!chain.all.has(code)) return "";
      if (code === selected) return "on sel";
      if (chain.ancestors.has(code)) return "on req-on";
      return "on unlock-on";
    }
    if (matches) return matches.has(code) ? "on match" : "";
    return "";
  }

  // Dibuja los conectores y aplica el resaltado de cadena sobre el SVG.
  useLayoutEffect(() => {
    const content = contentRef.current;
    const svg = svgRef.current;
    if (!content || !svg) return;

    function draw() {
      const box = content!.getBoundingClientRect();
      const w = content!.scrollWidth;
      const h = content!.scrollHeight;
      svg!.setAttribute("viewBox", `0 0 ${w} ${h}`);
      svg!.setAttribute("width", String(w));
      svg!.setAttribute("height", String(h));

      for (const e of edges) {
        const path = pathRefs.current.get(`${e.from}>${e.to}`);
        const f = nodeRefs.current.get(e.from);
        const t = nodeRefs.current.get(e.to);
        if (!path || !f || !t) continue;
        const a = f.getBoundingClientRect();
        const b = t.getBoundingClientRect();
        const sx = a.right - box.left;
        const sy = a.top + a.height / 2 - box.top;
        const tx = b.left - box.left;
        const ty = b.top + b.height / 2 - box.top;
        const dx = Math.max(32, (tx - sx) * 0.45);
        path.setAttribute("d", `M ${sx} ${sy} C ${sx + dx} ${sy}, ${tx - dx} ${ty}, ${tx - 7} ${ty}`);

        // estilo según cadena seleccionada
        let stroke = "var(--wire)";
        let width = "1.6";
        let opacity = "1";
        if (chain) {
          const inChain = chain.all.has(e.from) && chain.all.has(e.to);
          if (inChain) {
            const isReq = e.to === selected || chain.ancestors.has(e.to);
            stroke = isReq ? "var(--req)" : "var(--unlock)";
            width = "2.4";
            if (path.parentNode) path.parentNode.appendChild(path); // al frente
          } else {
            opacity = "0.07";
          }
        } else if (matches) {
          opacity = "0.07";
        }
        path.style.stroke = stroke;
        path.style.strokeWidth = width;
        path.style.opacity = opacity;
      }
    }

    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(content);
    window.addEventListener("resize", draw);
    if (document.fonts?.ready) document.fonts.ready.then(draw);
    const t = setTimeout(draw, 300);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", draw);
      clearTimeout(t);
    };
  }, [edges, chain, matches, selected]);

  return (
    <div className="scroll" ref={scrollRef}>
      <div className={`content${selected || matches ? " lit" : ""}`} ref={contentRef}>
        <svg className="wires" ref={svgRef} aria-hidden="true">
          <defs>
            <marker
              id="arrow"
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto-start-reverse"
            >
              <path d="M0,0 L10,5 L0,10 z" fill="context-stroke" />
            </marker>
          </defs>
          {edges.map((e) => (
            <path
              key={`${e.from}>${e.to}`}
              ref={(el) => {
                if (el) pathRefs.current.set(`${e.from}>${e.to}`, el);
              }}
              fill="none"
              stroke="var(--wire)"
              strokeWidth={1.6}
              markerEnd="url(#arrow)"
            />
          ))}
        </svg>

        {columns.map((col) => (
          <div className="col" key={col.term}>
            <div className="col-head">
              <span className="num">
                {col.term}
                <sup>º</sup>
              </span>
              <span className="cr">
                <b>{col.credits} cr</b>
                {col.courses} mat.
              </span>
            </div>
            <div className="col-body">
              {col.list.map((c) => (
                <CourseNode
                  key={c.code}
                  course={c}
                  className={nodeClass(c.code)}
                  onSelect={onSelect}
                  ref={(el) => {
                    if (el) nodeRefs.current.set(c.code, el);
                    else nodeRefs.current.delete(c.code);
                  }}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
