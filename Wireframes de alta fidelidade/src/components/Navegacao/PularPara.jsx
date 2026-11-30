/** Atalho de teclado para o conteúdo (A16). Visível apenas ao receber foco. */
export function PularPara({ alvo = "conteudo", children = "Pular para o conteúdo" }) {
  return (
    <a
      href={`#${alvo}`}
      className="pular"
      onClick={(e) => {
        e.preventDefault();
        const destino = document.getElementById(alvo);
        destino?.focus({ preventScroll: true });
        destino?.scrollIntoView({ block: "start" });
      }}
    >
      {children}
    </a>
  );
}
