/**
 * Regras da busca. Os filtros vivem na URL; grupos de seleção múltipla repetem
 * o parâmetro (?porte=Pequeno&porte=Médio), e os links antigos continuam valendo.
 */
import { FAIXAS_ETARIAS, faixaEtaria, idadeEmMeses } from "./opcoes";
import { normalizar, racaBase, textoBuscaRaca } from "./raca";
import { dentroDoRaio, distanciaAte, nomeCidade } from "./distancias";

export const GRUPOS_MULTIPLOS = ["especie", "porte", "raca", "idade", "temperamento"];
const SIMPLES = ["sexo", "criancas", "pets", "especiais", "cidade", "raio", "abrigo", "q"];

export const ORDENS = [
  { valor: "", label: "Ordem padrão" },
  { valor: "proximos", label: "Mais próximos" },
  { valor: "novos", label: "Mais novos primeiro" },
  { valor: "velhos", label: "Mais velhos primeiro" },
  { valor: "nome", label: "Nome (A a Z)" },
];

export function lerFiltros(params) {
  const f = {};
  for (const chave of GRUPOS_MULTIPLOS) f[chave] = params.getAll(chave).filter(Boolean);
  for (const chave of SIMPLES) f[chave] = params.get(chave) ?? "";
  return f;
}

const aceita = (selecionados, valor) => !selecionados.length || selecionados.includes(valor);

export function passaFiltros(animal, abrigo, f, origem) {
  if (animal.status === "adotado") return false;
  if (!aceita(f.especie, animal.especie)) return false;
  if (!aceita(f.porte, animal.porte)) return false;
  if (!aceita(f.raca, racaBase(animal.raca))) return false;
  if (!aceita(f.idade, faixaEtaria(animal.idade))) return false;
  if (!aceita(f.temperamento, animal.temperamento)) return false;
  if (f.sexo && animal.sexo !== f.sexo) return false;
  if (f.criancas && !animal.compativelCriancas) return false;
  if (f.pets && !animal.compativelPets) return false;
  if (f.especiais && Boolean(animal.necessidadesEspeciais) !== (f.especiais === "sim")) return false;
  if (f.abrigo && animal.abrigoId !== f.abrigo) return false;
  if (f.cidade && abrigo?.cidade !== f.cidade) return false;
  if (f.raio && abrigo && !dentroDoRaio(abrigo, origem, f.raio)) return false;
  if (f.q) {
    const alvo = `${normalizar(animal.nome)} ${textoBuscaRaca(animal.raca)}`;
    if (!alvo.includes(normalizar(f.q))) return false;
  }
  return true;
}

export function ordenar(animais, ordem, abrigoDe, origem) {
  const idade = (a, semValor) => idadeEmMeses(a.idade) ?? semValor;
  const km = (a) => distanciaAte(abrigoDe(a), origem) ?? Infinity;
  const comparar = {
    proximos: (a, b) => km(a) - km(b),
    novos: (a, b) => idade(a, Infinity) - idade(b, Infinity),
    velhos: (a, b) => idade(b, -1) - idade(a, -1),
    nome: (a, b) => a.nome.localeCompare(b.nome, "pt-BR"),
  }[ordem];
  return comparar ? [...animais].sort(comparar) : animais;
}

const ESPECIE_PLURAL = { Cachorro: "Cães", Gato: "Gatos" };

function textoDaEtiqueta(chave, valor, dados) {
  switch (chave) {
    case "especie":
      return ESPECIE_PLURAL[valor] ?? valor;
    case "porte":
      return `Porte ${valor.toLowerCase()}`;
    case "idade": {
      const faixa = FAIXAS_ETARIAS.find((x) => x.valor === valor);
      return faixa ? `${faixa.label} (${faixa.detalhe})` : valor;
    }
    case "criancas":
      return "Convive com crianças";
    case "pets":
      return "Convive com outros animais";
    case "especiais":
      return valor === "sim" ? "Com necessidades especiais" : "Sem necessidades especiais";
    case "cidade":
      return nomeCidade(valor);
    case "raio":
      return `Até ${valor} km (aproximado)`;
    case "abrigo":
      return dados.abrigos.find((a) => a.id === valor)?.nome ?? valor;
    case "q":
      return `Busca: “${valor}”`;
    default:
      return valor;
  }
}

/** Uma etiqueta removível por valor ativo (H4). */
export function etiquetasAtivas(f, dados) {
  const lista = [];
  for (const chave of [...GRUPOS_MULTIPLOS, ...SIMPLES]) {
    const valores = Array.isArray(f[chave]) ? f[chave] : f[chave] ? [f[chave]] : [];
    for (const valor of valores) lista.push({ chave, valor, texto: textoDaEtiqueta(chave, valor, dados) });
  }
  return lista;
}

const NOME_DO_CRITERIO = {
  especie: "espécie",
  porte: "porte",
  raca: "raça",
  idade: "idade",
  temperamento: "temperamento",
  sexo: "sexo",
  criancas: "convivência com crianças",
  pets: "convivência com outros animais",
  especiais: "necessidades especiais",
  cidade: "cidade",
  raio: "distância máxima",
  abrigo: "abrigo",
  q: "texto da busca",
};

/** Sem resultados: quais critérios, retirados um de cada vez, trariam animais (H38). */
export function sugestoesDeAjuste(f, contar) {
  return Object.keys(NOME_DO_CRITERIO)
    .filter((chave) => (Array.isArray(f[chave]) ? f[chave].length : f[chave]))
    .map((chave) => ({
      chave,
      nome: NOME_DO_CRITERIO[chave],
      total: contar({ ...f, [chave]: Array.isArray(f[chave]) ? [] : "" }),
    }))
    .filter((s) => s.total > 0)
    .sort((a, b) => b.total - a.total)
    .slice(0, 3);
}
