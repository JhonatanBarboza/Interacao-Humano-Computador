/**
 * Distâncias fixas de demonstração (H3, H35): não há geolocalização nem
 * serviço de mapas. Sempre exibidas como "distância aproximada".
 */
export const ORIGEM_PADRAO = "São Carlos - SP";

export const ORIGENS = ["São Carlos - SP", "Ribeirão Preto - SP", "Araraquara - SP"];

const ENTRE_CIDADES = {
  "São Carlos - SP": { "Ribeirão Preto - SP": 92, "Araraquara - SP": 45 },
  "Ribeirão Preto - SP": { "São Carlos - SP": 95, "Araraquara - SP": 90 },
  "Araraquara - SP": { "São Carlos - SP": 45, "Ribeirão Preto - SP": 90 },
};

/** Distância dentro da própria cidade, para quando a origem não é a padrão. */
const DENTRO_DA_CIDADE = 4;

export const nomeCidade = (cidade) => String(cidade ?? "").replace(/ - [A-Z]{2}$/, "");

/** Quilômetros aproximados até o abrigo, ou null se não houver valor para a cidade. */
export function distanciaAte(abrigo, origem = ORIGEM_PADRAO) {
  if (!abrigo) return null;
  // no centro de São Carlos vale a distância cadastrada em cada abrigo
  if (origem === ORIGEM_PADRAO && Number.isFinite(abrigo.distanciaKm)) return abrigo.distanciaKm;
  if (abrigo.cidade === origem) return DENTRO_DA_CIDADE;
  return ENTRE_CIDADES[origem]?.[abrigo.cidade] ?? null;
}

/** Abrigo sem distância conhecida nunca é escondido pelo raio. */
export function dentroDoRaio(abrigo, origem, raio) {
  const km = distanciaAte(abrigo, origem);
  return !raio || km === null || km <= Number(raio);
}

export const textoDistancia = (km) => (km === null ? "distância não informada" : `cerca de ${km} km`);
