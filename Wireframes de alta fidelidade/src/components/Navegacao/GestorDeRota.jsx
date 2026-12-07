import { useEffect, useLayoutEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

const posicoes = new Map();

/**
 * A cada troca de tela: rola ao topo e leva o foco ao título (A17). Mudar só os
 * filtros (query string) não mexe em nada. Ao voltar para a busca, restaura a
 * rolagem. Deve ser montado DEPOIS das rotas, para o título já existir.
 */
export function GestorDeRota() {
  const location = useLocation();
  const tipo = useNavigationType();
  const chave = location.pathname + location.search;
  const chaveAtual = useRef(chave);
  const anterior = useRef(null);

  useLayoutEffect(() => {
    chaveAtual.current = chave;
  }, [chave]);

  useEffect(() => {
    window.history.scrollRestoration = "manual";
    const guardar = () => posicoes.set(chaveAtual.current, window.scrollY);
    window.addEventListener("scroll", guardar, { passive: true });
    return () => window.removeEventListener("scroll", guardar);
  }, []);

  useEffect(() => {
    const antes = anterior.current;
    anterior.current = { pathname: location.pathname, hash: location.hash };
    const primeiraCarga = !antes;
    if (antes && antes.pathname === location.pathname && antes.hash === location.hash) return;

    const ancora = location.hash && document.getElementById(location.hash.slice(1));
    if (ancora) {
      focar(ancora);
      ancora.scrollIntoView({ block: "start", behavior: "instant" });
      return;
    }
    if (primeiraCarga) return;

    const voltando = location.pathname === "/" && (tipo === "POP" || location.state?.restaurar);
    focar(document.querySelector("h1"));
    window.scrollTo({ top: voltando ? (posicoes.get(chave) ?? 0) : 0, behavior: "instant" });
  }, [location, tipo, chave]);

  return null;
}

function focar(elemento) {
  if (!elemento) return;
  if (!elemento.hasAttribute("tabindex")) elemento.setAttribute("tabindex", "-1");
  elemento.focus({ preventScroll: true });
}
