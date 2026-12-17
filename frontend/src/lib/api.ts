import type { Pensum } from "./types";
import localPensum from "../data/pensum.json";

const API_BASE = import.meta.env.VITE_API_BASE?.replace(/\/$/, "") ?? "";

export type PensumSource = "api" | "local";

export interface PensumResult {
  pensum: Pensum;
  source: PensumSource;
}

/**
 * Trae el pensum del backend FastAPI (VITE_API_BASE). Si no hay backend
 * configurado o no responde, cae a la copia incluida en el bundle, para que
 * la página siga funcionando aunque el API esté caído o en hosting estático.
 */
export async function fetchPensum(signal?: AbortSignal): Promise<PensumResult> {
  const fallback: PensumResult = { pensum: localPensum as Pensum, source: "local" };

  if (!API_BASE) return fallback;

  try {
    const res = await fetch(`${API_BASE}/api/pensum`, { signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const pensum = (await res.json()) as Pensum;
    return { pensum, source: "api" };
  } catch {
    return fallback;
  }
}
