# Pensum ISO · UNAPEC

Mapa interactivo del pensum de **Ingeniería de Software** de UNAPEC: todas las
materias organizadas por cuatrimestre, con sus créditos y las **cadenas de
prerrequisitos** dibujadas como un árbol. Al tocar una materia se resalta lo que
hay que aprobar antes (en citrón) y lo que esa materia habilita (en violeta).

## Stack

- **Frontend:** Vite + React + TypeScript (sin framework de UI; CSS propio con design tokens).
- **Backend:** FastAPI (Python) que sirve los datos del pensum y calcula cadenas y totales.
- **Tipografía:** Manrope + JetBrains Mono (auto-alojadas vía `@fontsource`, las mismas de Infodatech).

## Estructura

```
pensum-iso/
├─ frontend/                 # App Vite + React + TS
│  ├─ src/
│  │  ├─ components/         # Header, PensumMap, CourseNode, DetailPanel
│  │  ├─ pages/              # Home, NotFound (404 personalizada)
│  │  ├─ hooks/              # usePensum (carga + fallback)
│  │  ├─ lib/                # types, graph (cadenas/stats), api
│  │  ├─ data/pensum.json    # copia generada (no editar a mano)
│  │  └─ styles/             # tokens.css + global.css
│  └─ public/404.html        # fallback SPA para hosting estático
├─ backend/                  # API FastAPI
│  ├─ app/main.py            # endpoints
│  └─ app/data/pensum.json   # FUENTE ÚNICA de los datos del pensum
└─ scripts/sync_data.py      # copia backend/…/pensum.json -> frontend/…/pensum.json
```

### Fuente única de datos

El pensum vive en **`backend/app/data/pensum.json`**. Tras editarlo, regenera la
copia del frontend:

```bash
python scripts/sync_data.py
```

## Desarrollo

### Backend

```bash
cd backend
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload       # http://localhost:8000  (docs en /docs)
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env                # pon VITE_API_BASE=http://localhost:8000 para usar el API
npm run dev                         # http://localhost:5173
```

Si `VITE_API_BASE` queda vacío, el frontend usa la copia local del pensum, así
que **funciona sin backend** (útil para desplegarlo como sitio estático).

## Endpoints del API

| Método | Ruta                          | Qué hace                                        |
| ------ | ----------------------------- | ----------------------------------------------- |
| GET    | `/api/health`                 | Estado del servicio.                            |
| GET    | `/api/pensum`                 | Pensum completo (materias, créditos, requisitos). |
| GET    | `/api/stats`                  | Totales de créditos por cuatrimestre y por área. |
| GET    | `/api/courses/{code}/chain`   | Cadena de una materia (ancestros y dependientes). |

## Notas sobre los datos

- Modelo basado en el pensum del estudiante (plan **ISO rev-2022**).
- Las **3 electivas ISO-11** (“elige 1 de 3”) y la **Optativa de Deporte** se
  muestran como ranuras. Las opciones concretas de cada electiva las habilita
  UNAPEC por período, así que no se listan aquí.
- La **Electiva I** requiere ~80% de créditos aprobados; **Seminario de Grado**
  ≥90% y **Trabajo Final de Grado** ≥92% del pensum.

## Decisiones de diseño

El brief pedía azul/morado. Para evitar el gradiente azul→morado genérico
(el *tell* más común de UI hecha por IA), la paleta usa un **índigo nocturno**
plano como base y el **violeta** como color de marca, con un **acento citrón
(lima)** —deliberadamente ni azul ni morado— para el elemento resaltado. Un solo
acento, tipografía no genérica y conectores con significado (citrón = requisito,
violeta = lo que habilita).

## PWA e íconos

- La app es instalable (manifest + service worker con `vite-plugin-pwa`) y funciona sin internet, porque el pensum viaja dentro del bundle.
  - iPhone: Safari > Compartir > "Agregar a pantalla de inicio".
  - Android: Chrome > menú > "Instalar app".
- El ícono "ISO." (Manrope ExtraBold, punto citrón) se genera con `python scripts/make_icons.py` y sale en `frontend/public/`.
