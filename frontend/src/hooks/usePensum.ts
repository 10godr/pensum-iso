import { useEffect, useMemo, useState } from "react";
import { fetchPensum, type PensumSource } from "../lib/api";
import { buildMaps, withAreas } from "../lib/graph";
import type { Course } from "../lib/types";

export function usePensum() {
  const [courses, setCourses] = useState<Course[] | null>(null);
  const [source, setSource] = useState<PensumSource>("local");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const ctrl = new AbortController();
    fetchPensum(ctrl.signal).then(({ pensum, source }) => {
      setCourses(withAreas(pensum.courses));
      setSource(source);
      setLoading(false);
    });
    return () => ctrl.abort();
  }, []);

  const maps = useMemo(() => (courses ? buildMaps(courses) : null), [courses]);

  return { courses, maps, source, loading };
}
