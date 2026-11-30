/** Opções compartilhadas entre filtros da busca e formulário de cadastro. */

export const ESPECIES = ["Cachorro", "Gato"];
export const PORTES = ["Pequeno", "Médio", "Grande"];
export const SEXOS = ["Macho", "Fêmea"];
export const TEMPERAMENTOS = ["Calmo", "Brincalhão", "Dócil", "Independente"];

/** Os limites de `detalhe` são os mesmos aplicados por `faixaEtaria` (H6, A15). */
export const FAIXAS_ETARIAS = [
  { valor: "filhote", label: "Filhote", detalhe: "até 6 meses" },
  { valor: "jovem", label: "Jovem", detalhe: "6 meses a 2 anos" },
  { valor: "adulto", label: "Adulto", detalhe: "2 a 8 anos" },
  { valor: "idoso", label: "Idoso", detalhe: "8 anos ou mais" },
];

export const RAIOS_KM = [5, 20, 100];

export const UNIDADES_IDADE = [
  { valor: "dias", singular: "dia", meses: 1 / 30.44 },
  { valor: "semanas", singular: "semana", meses: 7 / 30.44 },
  { valor: "meses", singular: "mês", meses: 1 },
  { valor: "anos", singular: "ano", meses: 12 },
];

function unidadeDe(palavra) {
  if (/^d(ia|ias)?$/.test(palavra)) return "dias";
  if (/^(s|sem|semana|semanas)$/.test(palavra)) return "semanas";
  if (/^(m|mes|meses)$/.test(palavra)) return "meses";
  if (/^(a|ano|anos)$/.test(palavra)) return "anos";
  return null;
}

/**
 * Quebra um texto como "8 semanas" ou "1 ano e 6 meses" em partes.
 * Número sem unidade conta como anos (comportamento dos cadastros antigos).
 * Unidade desconhecida invalida o texto, em vez de virar "anos" em silêncio.
 */
function partesDaIdade(texto) {
  const limpo = String(texto ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
  const partes = [];
  for (const [, numero, palavra] of limpo.matchAll(/(\d+(?:[.,]\d+)?)\s*([a-z]*)/g)) {
    const unidade = palavra ? unidadeDe(palavra) : "anos";
    if (!unidade) return [];
    partes.push({ valor: Number(numero.replace(",", ".")), unidade });
  }
  if (partes.length && /\be mei[oa]\b/.test(limpo)) partes.push({ valor: 0.5, unidade: partes[0].unidade });
  return partes;
}

const mesesDe = ({ valor, unidade }) => valor * UNIDADES_IDADE.find((u) => u.valor === unidade).meses;

/** Idade em meses, ou null se o texto não puder ser interpretado. */
export function idadeEmMeses(texto) {
  const partes = partesDaIdade(texto);
  return partes.length ? partes.reduce((total, p) => total + mesesDe(p), 0) : null;
}

/** Converte o texto em número + unidade (migração de cadastros antigos, H23). */
export function separarIdade(texto) {
  const partes = partesDaIdade(texto);
  if (!partes.length) return null;
  if (partes.length === 1 && Number.isInteger(partes[0].valor)) return partes[0];
  return { valor: Math.round(partes.reduce((total, p) => total + mesesDe(p), 0)), unidade: "meses" };
}

/** { valor: 8, unidade: "semanas" } → "8 semanas" */
export function textoDaIdade(valor, unidade) {
  const u = UNIDADES_IDADE.find((x) => x.valor === unidade);
  if (!u || String(valor).trim() === "") return "";
  return `${valor} ${Number(valor) === 1 ? u.singular : u.valor}`;
}

/** Faixa usada no filtro da busca; null se a idade não puder ser interpretada. */
export function faixaEtaria(idade) {
  const meses = idadeEmMeses(idade);
  if (meses === null) return null;
  if (meses < 6) return "filhote";
  if (meses < 24) return "jovem";
  if (meses < 96) return "adulto";
  return "idoso";
}
