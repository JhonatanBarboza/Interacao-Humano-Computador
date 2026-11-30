import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, MapPin, X } from "lucide-react";
import styles from "./MapaAbrigos.module.css";

/**
 * Mapa simulado (sem serviço de mapas real): cada abrigo vira um marcador
 * posicionado por `mapaPos`, sempre com o nome visível (H34). No mapa
 * interativo, o marcador ativo abre um balão que fecha com Esc, com o botão ou
 * com um clique fora (H13).
 */
export function MapaAbrigos({ abrigos, ativoId, onSelecionar, compacto = false }) {
  const ref = useRef(null);
  const interativo = !!onSelecionar && !compacto;

  useEffect(() => {
    if (!interativo || !ativoId) return undefined;
    const aoTeclar = (e) => {
      if (e.key !== "Escape") return;
      const marcador = ref.current?.querySelector(`[data-marcador="${ativoId}"]`);
      if (marcador?.contains(document.activeElement)) marcador.querySelector("button[aria-pressed]")?.focus();
      onSelecionar(null);
    };
    const aoClicar = (e) => {
      // a lista de abrigos escolhe o próprio marcador; não conta como "fora"
      if (!e.target.closest?.("[data-marcador], [data-abrigo-item]")) onSelecionar(null);
    };
    document.addEventListener("keydown", aoTeclar);
    document.addEventListener("pointerdown", aoClicar);
    return () => {
      document.removeEventListener("keydown", aoTeclar);
      document.removeEventListener("pointerdown", aoClicar);
    };
  }, [interativo, ativoId, onSelecionar]);

  return (
    <div ref={ref} className={[styles.mapa, compacto ? styles.compacto : ""].join(" ")} role="region" aria-label="Mapa dos abrigos">
      <span className={styles.parque} style={{ top: "12%", left: "8%" }} aria-hidden="true" />
      <span className={styles.parque} style={{ top: "60%", left: "48%", width: "22%" }} aria-hidden="true" />
      {abrigos.map((abrigo) => {
        const ativo = abrigo.id === ativoId;
        const posicao = abrigo.mapaPos ?? { top: "50%", left: "50%" };
        const x = parseFloat(posicao.left);
        const classesBalao = [
          styles.popup,
          parseFloat(posicao.top) < 50 ? styles.abaixo : styles.acima,
          x > 60 ? styles.aDireita : x < 40 ? styles.aEsquerda : "",
        ].join(" ");
        return (
          <div
            key={abrigo.id}
            data-marcador={abrigo.id}
            className={[styles.marker, ativo ? styles.ativo : ""].join(" ")}
            style={{ top: posicao.top, left: posicao.left }}
          >
            {interativo ? (
              <button
                type="button"
                className={styles.pin}
                aria-label={`${abrigo.nome}, ${abrigo.cidade}`}
                aria-pressed={ativo}
                onClick={() => onSelecionar(abrigo.id)}
              >
                <MapPin size={30} fill="currentColor" stroke="white" strokeWidth={1.5} aria-hidden="true" />
                <span className={styles.nome} aria-hidden="true">
                  {abrigo.nome}
                </span>
              </button>
            ) : (
              <span className={styles.pin}>
                <MapPin size={26} fill="currentColor" stroke="white" strokeWidth={1.5} aria-hidden="true" />
                <span className={styles.nome}>{abrigo.nome}</span>
              </span>
            )}
            {interativo && ativo && (
              <div className={classesBalao}>
                <button type="button" className={styles.fechar} aria-label="Fechar balão" onClick={() => onSelecionar(null)}>
                  <X size={16} aria-hidden="true" />
                </button>
                <strong>{abrigo.nome}</strong>
                <span>{abrigo.cidade}</span>
                <p>{abrigo.slogan}</p>
                <Link to={`/abrigo/${abrigo.id}`} className={styles.popupLink}>
                  Ver página <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
