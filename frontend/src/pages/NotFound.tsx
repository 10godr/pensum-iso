import { Link } from "react-router-dom";

export function NotFound() {
  return (
    <div className="nf">
      <div className="nf-inner">
        <svg className="wire-break" width="132" height="40" viewBox="0 0 132 40" fill="none" aria-hidden="true">
          <path d="M2 20 C 34 20, 40 20, 58 20" stroke="var(--violet)" strokeWidth="2.4" fill="none" />
          <path d="M74 20 C 92 20, 98 20, 130 20" stroke="var(--wire)" strokeWidth="2.4" strokeDasharray="5 5" fill="none" />
          <circle cx="58" cy="20" r="3.5" fill="var(--citron)" />
          <circle cx="74" cy="20" r="3.5" fill="var(--wire)" />
          <path d="M62 12 L70 28 M70 12 L62 28" stroke="var(--citron)" strokeWidth="2" strokeLinecap="round" />
        </svg>

        <div className="glyph">PRERREQUISITO NO ENCONTRADO</div>
        <div className="big">404</div>
        <h1 className="nf-title">Esta materia no está en el pensum</h1>
        <p>
          La ruta que buscas no existe o perdió su prerrequisito. Revisa el{" "}
          <code>/</code> para volver al mapa completo.
        </p>
        <Link className="btn accent" to="/">
          Volver al pensum
        </Link>
      </div>
    </div>
  );
}
