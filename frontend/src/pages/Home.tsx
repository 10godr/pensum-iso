import { useCallback, useEffect, useState } from "react";
import { Header } from "../components/Header";
import { PensumMap } from "../components/PensumMap";
import { DetailPanel } from "../components/DetailPanel";
import { usePensum } from "../hooks/usePensum";

export function Home() {
  const { courses, maps, source, loading } = usePensum();
  const [selected, setSelected] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  const onSelect = useCallback((code: string) => {
    setQuery("");
    setSelected((cur) => (cur === code ? null : code));
  }, []);

  const onQuery = useCallback((q: string) => {
    setSelected(null);
    setQuery(q);
  }, []);

  const onReset = useCallback(() => {
    setSelected(null);
    setQuery("");
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onReset();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onReset]);

  if (loading || !courses || !maps) {
    return (
      <div className="app">
        <div className="status">
          <div>
            <span className="ring" />
            Cargando pensum…
          </div>
        </div>
      </div>
    );
  }

  const selectedCourse = selected ? maps.byCode.get(selected) ?? null : null;
  const showOffline = source === "local" && Boolean(import.meta.env.VITE_API_BASE);

  return (
    <div className="app">
      <Header
        courses={courses}
        query={query}
        onQuery={onQuery}
        onReset={onReset}
        resetEnabled={Boolean(selected || query)}
      />
      <PensumMap
        courses={courses}
        maps={maps}
        selected={selected}
        query={query}
        onSelect={onSelect}
      />
      <DetailPanel course={selectedCourse} maps={maps} onClose={onReset} />
      {showOffline && (
        <div className="offline-note">Sin conexión al API · usando datos locales</div>
      )}
    </div>
  );
}
