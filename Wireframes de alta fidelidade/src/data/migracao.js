/**
 * Adapta dados salvos por versões anteriores sem apagar nada: completa campos
 * ausentes e converte a idade em texto livre para número + unidade (H23). O
 * texto original é mantido para exibição.
 */
import { separarIdade } from "./opcoes";

const objetos = (lista) => (Array.isArray(lista) ? lista.filter((x) => x && typeof x === "object" && x.id) : null);
const texto = (valor) => (typeof valor === "string" ? valor : "");

function migrarAnimal(animal) {
  const completo = {
    ...animal,
    nome: texto(animal.nome),
    idade: texto(animal.idade),
    descricao: texto(animal.descricao),
    fotos: Array.isArray(animal.fotos) ? animal.fotos.filter((f) => typeof f === "string") : [],
  };
  if (completo.idadeUnidade) return completo;
  const partes = separarIdade(completo.idade);
  return partes ? { ...completo, idadeValor: partes.valor, idadeUnidade: partes.unidade } : completo;
}

function migrarAbrigo(abrigo, iniciais) {
  const original = iniciais.find((a) => a.id === abrigo.id) ?? {};
  return { ...original, ...abrigo, impacto: { resgatados: 0, adocoes: 0, voluntarios: 0, ...original.impacto, ...abrigo.impacto } };
}

export function migrarDados(salvo, iniciais) {
  return {
    animais: (objetos(salvo?.animais) ?? iniciais.animais).map(migrarAnimal),
    abrigos: (objetos(salvo?.abrigos) ?? iniciais.abrigos).map((a) => migrarAbrigo(a, iniciais.abrigos)),
    posts: (objetos(salvo?.posts) ?? iniciais.posts).map((p) => ({
      ...p,
      titulo: texto(p.titulo),
      data: texto(p.data),
      fotos: Array.isArray(p.fotos) ? p.fotos : [],
    })),
  };
}
