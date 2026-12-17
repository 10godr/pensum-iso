import { HashRouter, Routes, Route } from "react-router-dom";
import { Home } from "./pages/Home";
import { NotFound } from "./pages/NotFound";

export default function App() {
  // HashRouter: funciona en cualquier hosting estático (GitHub Pages, Netlify,
  // Vercel) sin reglas de reescritura en el servidor. Las rutas desconocidas
  // (p. ej. /#/algo) muestran la 404 personalizada.
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </HashRouter>
  );
}
