import { useState } from "react";
import { ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";
import { estiloDaGaleria } from "../../data/fotos";
import { Dialogo } from "../Dialogo/Dialogo";
import styles from "./Galeria.module.css";

/**
 * Galeria em quadro de proporção fixa (H8, A24). Clicar amplia a foto; as setas
 * do teclado trocam e Esc fecha (H9). `children` é desenhado sobre o quadro.
 */
export function Galeria({ fotos, nome, semFoto, children }) {
  const [atual, setAtual] = useState(0);
  const [ampliada, setAmpliada] = useState(false);
  const total = fotos.length;
  const indice = Math.min(atual, Math.max(total - 1, 0));
  const varias = total > 1;
  const mudar = (passo) => setAtual((indice + passo + total) % total);
  const descricao = `Foto ${indice + 1} de ${total} de ${nome}`;

  function teclado(e) {
    if (!varias || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
    e.preventDefault();
    mudar(e.key === "ArrowLeft" ? -1 : 1);
  }

  const setas = varias && (
    <>
      <button type="button" className={`${styles.seta} ${styles.anterior}`} aria-label="Foto anterior" onClick={() => mudar(-1)}>
        <ChevronLeft size={22} aria-hidden="true" />
      </button>
      <button type="button" className={`${styles.seta} ${styles.proxima}`} aria-label="Próxima foto" onClick={() => mudar(1)}>
        <ChevronRight size={22} aria-hidden="true" />
      </button>
    </>
  );

  return (
    <div className={styles.galeria}>
      <div className={styles.quadro} onKeyDown={ampliada ? undefined : teclado}>
        {total > 0 ? (
          <button type="button" className={styles.ampliar} onClick={() => setAmpliada(true)} aria-label={`Ampliar: ${descricao}`}>
            <img src={fotos[indice]} alt={descricao} style={estiloDaGaleria(fotos[indice])} />
            <span className={styles.dicaAmpliar} aria-hidden="true">
              <Maximize2 size={16} /> Ampliar
            </span>
          </button>
        ) : (
          <div className={styles.vazia}>{semFoto}</div>
        )}
        {children}
        {setas}
      </div>

      {varias && (
        <div className={styles.pontos}>
          {fotos.map((_, i) => (
            <button
              type="button"
              key={i}
              aria-label={`Ver foto ${i + 1}`}
              aria-current={i === indice}
              className={styles.ponto}
              onClick={() => setAtual(i)}
            />
          ))}
        </div>
      )}

      {ampliada && (
        <Dialogo titulo={`Fotos de ${nome}`} largo onTecla={teclado} onFechar={() => setAmpliada(false)}>
          <div className={styles.ampliada}>
            <img src={fotos[indice]} alt={descricao} />
            {setas}
          </div>
          <p className={styles.contagem} aria-live="polite">
            Foto {indice + 1} de {total}
            {varias && " · use as setas do teclado para trocar"}
          </p>
        </Dialogo>
      )}
    </div>
  );
}
