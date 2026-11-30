import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { useBlocker } from "react-router-dom";
import { PERDER_ALTERACOES, confirmar } from "./confirmar";

/**
 * Pede confirmação antes de sair de um formulário alterado — pelo menu, por
 * "Sair", pelo botão voltar ou fechando a aba (H27). Chame `liberar()` logo
 * antes de navegar depois de salvar.
 */
export function useAlteracoesNaoSalvas(alterado) {
  const estado = useRef({ alterado, liberado: false });

  useLayoutEffect(() => {
    estado.current.alterado = alterado;
  }, [alterado]);

  const bloqueio = useBlocker(
    useCallback(
      ({ currentLocation, nextLocation }) =>
        estado.current.alterado && !estado.current.liberado && currentLocation.pathname !== nextLocation.pathname,
      [],
    ),
  );

  useEffect(() => {
    if (bloqueio.state !== "blocked") return;
    confirmar(PERDER_ALTERACOES).then((sair) => (sair ? bloqueio.proceed() : bloqueio.reset()));
  }, [bloqueio]);

  useEffect(() => {
    if (!alterado) return undefined;
    const aoFechar = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", aoFechar);
    return () => window.removeEventListener("beforeunload", aoFechar);
  }, [alterado]);

  return {
    liberar: useCallback(() => {
      estado.current.liberado = true;
    }, []),
  };
}
