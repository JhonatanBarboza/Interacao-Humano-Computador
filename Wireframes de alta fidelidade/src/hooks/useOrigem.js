import { useSyncExternalStore } from "react";
import { ORIGENS, ORIGEM_PADRAO } from "../data/distancias";

const CHAVE = "patas-que-acolhem:origem";
const ouvintes = new Set();
let emMemoria = null;

function ler() {
  let valor = emMemoria;
  try {
    valor = localStorage.getItem(CHAVE) ?? emMemoria;
  } catch {
    /* armazenamento indisponível */
  }
  return ORIGENS.includes(valor) ? valor : ORIGEM_PADRAO;
}

function assinar(ouvinte) {
  ouvintes.add(ouvinte);
  return () => ouvintes.delete(ouvinte);
}

function definir(valor) {
  emMemoria = valor;
  try {
    localStorage.setItem(CHAVE, valor);
  } catch {
    /* vale só nesta aba */
  }
  ouvintes.forEach((o) => o());
}

/** Cidade de origem escolhida pelo adotante, compartilhada entre busca e abrigos. */
export function useOrigem() {
  return [useSyncExternalStore(assinar, ler), definir];
}
