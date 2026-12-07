import { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";
import styles from "./Dialogo.module.css";

const FOCAVEIS = 'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';

/**
 * Diálogo modal acessível: fecha com Esc ou clique fora, prende o foco e o
 * devolve ao elemento que o abriu.
 */
export function Dialogo({ titulo, onFechar, onTecla, largo = false, children }) {
  const ref = useRef(null);
  const idTitulo = useId();

  useEffect(() => {
    const dialogo = ref.current;
    const origem = document.activeElement;
    if (!dialogo.open) dialogo.showModal();
    dialogo.querySelector("[data-foco-inicial]")?.focus();
    return () => {
      dialogo.close();
      if (origem?.isConnected) origem.focus();
    };
  }, []);

  function teclado(e) {
    onTecla?.(e);
    if (e.key === "Escape") {
      e.preventDefault();
      onFechar();
      return;
    }
    if (e.key !== "Tab") return;
    const itens = [...ref.current.querySelectorAll(FOCAVEIS)];
    if (!itens.length) return;
    const primeiro = itens[0];
    const ultimo = itens[itens.length - 1];
    const fora = !itens.includes(document.activeElement);
    if (e.shiftKey && (document.activeElement === primeiro || fora)) {
      e.preventDefault();
      ultimo.focus();
    } else if (!e.shiftKey && (document.activeElement === ultimo || fora)) {
      e.preventDefault();
      primeiro.focus();
    }
  }

  return (
    <dialog
      ref={ref}
      className={[styles.dialogo, largo ? styles.largo : ""].join(" ")}
      aria-labelledby={idTitulo}
      onKeyDown={teclado}
      onCancel={(e) => {
        e.preventDefault();
        onFechar();
      }}
      onClick={(e) => e.target === ref.current && onFechar()}
    >
      <div className={styles.conteudo}>
        <div className={styles.topo}>
          <h2 id={idTitulo} className={styles.titulo}>
            {titulo}
          </h2>
          <button type="button" className={styles.fechar} onClick={onFechar} aria-label="Fechar">
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
