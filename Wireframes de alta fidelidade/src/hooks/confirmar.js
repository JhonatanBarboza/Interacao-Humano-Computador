import { useSyncExternalStore } from "react";

let pedido = null;
const ouvintes = new Set();

function publicar(proximo) {
  pedido = proximo;
  ouvintes.forEach((o) => o());
}

/** Substitui o window.confirm (H29). Resolve true se a pessoa confirmar. */
export function confirmar({ titulo, mensagem, rotuloConfirmar, rotuloCancelar = "Cancelar" }) {
  pedido?.resolver(false);
  return new Promise((resolve) => {
    publicar({
      titulo,
      mensagem,
      rotuloConfirmar,
      rotuloCancelar,
      resolver: (resposta) => {
        publicar(null);
        resolve(resposta);
      },
    });
  });
}

function assinar(ouvinte) {
  ouvintes.add(ouvinte);
  return () => ouvintes.delete(ouvinte);
}

export const usePedidoDeConfirmacao = () => useSyncExternalStore(assinar, () => pedido);

export const PERDER_ALTERACOES = {
  titulo: "Descartar alterações?",
  mensagem: "Há alterações que ainda não foram salvas. Se continuar, elas serão perdidas.",
  rotuloConfirmar: "Descartar",
  rotuloCancelar: "Continuar editando",
};
