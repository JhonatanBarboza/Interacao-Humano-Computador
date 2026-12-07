import { useEffect } from "react";

const SITE = "Patas que Acolhem";

/** Título da aba por tela (A18), como "Thor · Patas que Acolhem". */
export function useTitulo(titulo) {
  useEffect(() => {
    document.title = titulo ? `${titulo} · ${SITE}` : SITE;
  }, [titulo]);
}
