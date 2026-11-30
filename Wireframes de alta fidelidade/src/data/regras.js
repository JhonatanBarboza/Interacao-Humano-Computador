/**
 * Regra única de "cadastro completo" (H22): o formulário, o selo da lista, o
 * aviso da edição e a página de ajuda usam estas mesmas constantes.
 */
export const MIN_FOTOS = 1;
export const MIN_DESCRICAO = 60;
export const MAX_DESCRICAO = 1000;
export const MAX_FOTOS_ANIMAL = 6;
export const MAX_FOTOS_POST = 4;
export const MAX_MB = 5;
export const FORMATOS_FOTO = { "image/jpeg": "JPG", "image/png": "PNG", "image/webp": "WebP" };

/** O que falta no cadastro; `campo` é o id do elemento no formulário. */
export function pendencias(animal) {
  const lista = [];
  if ((animal.fotos?.length ?? 0) < MIN_FOTOS) lista.push({ campo: "fotos", texto: "falta pelo menos 1 foto" });
  const tamanho = (animal.descricao ?? "").trim().length;
  if (tamanho < MIN_DESCRICAO)
    lista.push({ campo: "descricao", texto: `a descrição tem ${tamanho} de ${MIN_DESCRICAO} caracteres` });
  return lista;
}

/** Cadastro sem foto ou com descrição muito curta — sinalizado no painel. */
export const cadastroIncompleto = (animal) => pendencias(animal).length > 0;
