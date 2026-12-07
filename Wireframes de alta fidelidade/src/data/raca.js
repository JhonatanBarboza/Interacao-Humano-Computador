/** Raça: um nome só para "SRD", "vira-lata" e "sem raça definida" (U2, A15). */

export const SEM_RACA = "Sem raça definida";

export function normalizar(texto) {
  return String(texto ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/-/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const SINONIMOS = /^(srd|s\.r\.d\.?|sem raca definida|vira ?latas?)(?![a-z])/;

export const semRacaDefinida = (raca) => !normalizar(raca) || SINONIMOS.test(normalizar(raca));

/** Valor usado no filtro: "SRD (rajado)" → "Sem raça definida"; "Pit Bull (mix)" → "Pit Bull". */
export function racaBase(raca) {
  if (semRacaDefinida(raca)) return SEM_RACA;
  return String(raca).replace(/\s*\(.*\)\s*$/, "").trim() || SEM_RACA;
}

/** Texto exibido: "SRD (rajado)" → "Sem raça definida (rajado)". */
export function rotuloRaca(raca) {
  if (!semRacaDefinida(raca)) return String(raca).trim();
  const detalhe = /\(([^)]*)\)/.exec(raca ?? "")?.[1];
  return detalhe ? `${SEM_RACA} (${detalhe})` : SEM_RACA;
}

/** Texto pesquisável pela barra de busca. */
export function textoBuscaRaca(raca) {
  const extras = semRacaDefinida(raca) ? "srd vira lata viralata sem raca definida" : "";
  return normalizar(`${raca ?? ""} ${extras}`);
}
