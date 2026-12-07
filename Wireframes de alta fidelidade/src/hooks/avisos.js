import { useSyncExternalStore } from "react";

let atual = null;
let serie = 0;
const ouvintes = new Set();

function publicar(proximo) {
  atual = proximo;
  ouvintes.forEach((o) => o());
}

/**
 * Mostra um aviso, que fica na tela até ser fechado ou substituído (A22, H29).
 * `acao` opcional: { label, onClick } — usado para "Desfazer".
 */
export function avisar({ mensagem, acao, erro = false }) {
  // quem disparou o aviso recebe o foco de volta quando ele é fechado
  const ativo = document.activeElement;
  const origem = ativo && ativo !== document.body ? ativo : (atual?.origem ?? null);
  publicar({ id: ++serie, mensagem, acao, erro, origem });
}

export const fecharAviso = () => publicar(null);

function assinar(ouvinte) {
  ouvintes.add(ouvinte);
  return () => ouvintes.delete(ouvinte);
}

export const useAviso = () => useSyncExternalStore(assinar, () => atual);
