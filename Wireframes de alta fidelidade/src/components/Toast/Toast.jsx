import { useEffect, useRef } from "react";
import { CircleAlert, CircleCheck, X } from "lucide-react";
import { fecharAviso, useAviso } from "../../hooks/avisos";
import styles from "./Toast.module.css";

/**
 * Região única de avisos. Ela existe no DOM o tempo todo, para o leitor de tela
 * anunciar o conteúdo que entra nela.
 */
export function Avisos() {
  const aviso = useAviso();
  const botaoAcao = useRef(null);
  const veioDe = useRef(null);

  useEffect(() => {
    document.body.classList.toggle("com-aviso", !!aviso);
    // se o item que tinha o foco sumiu (ex.: card removido dos favoritos), o foco vai para "Desfazer"
    if (aviso?.acao && document.activeElement === document.body) botaoAcao.current?.focus({ preventScroll: true });
  }, [aviso]);

  function encerrar() {
    fecharAviso();
    const destino = veioDe.current?.isConnected ? veioDe.current : document.querySelector("h1");
    if (destino && !destino.hasAttribute("tabindex") && destino.tagName === "H1") destino.setAttribute("tabindex", "-1");
    destino?.focus({ preventScroll: true });
  }

  const Icone = aviso?.erro ? CircleAlert : CircleCheck;

  return (
    <div
      className={styles.regiao}
      onFocus={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) veioDe.current = e.relatedTarget;
      }}
      onKeyDown={(e) => e.key === "Escape" && encerrar()}
    >
      <div role="status" aria-live="polite" aria-atomic="true" className={styles.anuncio}>
        {aviso && (
          <p key={aviso.id}>
            <Icone size={20} aria-hidden="true" />
            <span>{aviso.mensagem}</span>
          </p>
        )}
      </div>
      {aviso && (
        <>
          {aviso.acao && (
            <button
              ref={botaoAcao}
              type="button"
              className={styles.acao}
              onClick={() => {
                aviso.acao.onClick();
                encerrar();
              }}
            >
              {aviso.acao.label}
            </button>
          )}
          <button type="button" className={styles.fechar} onClick={encerrar} aria-label="Fechar aviso">
            <X size={18} aria-hidden="true" />
          </button>
        </>
      )}
    </div>
  );
}
