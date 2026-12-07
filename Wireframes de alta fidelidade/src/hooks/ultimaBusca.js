/** Lembra os filtros da última busca para "Início" e "Voltar" não os apagarem (H11). */
const CHAVE = "patas-que-acolhem:ultima-busca";

export function guardarBusca(search) {
  try {
    sessionStorage.setItem(CHAVE, search);
  } catch {
    /* sem armazenamento: o link volta à busca limpa */
  }
}

export function ultimaBusca() {
  try {
    return sessionStorage.getItem(CHAVE) ?? "";
  } catch {
    return "";
  }
}
