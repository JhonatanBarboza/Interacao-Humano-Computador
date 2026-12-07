/** Máscaras e validações de telefone (H26) e data (H32). */

/** "16998765432" → "(16) 99876-5432"; aceita fixo com 10 dígitos. */
export function mascararTelefone(texto) {
  let d = String(texto ?? "").replace(/\D/g, "");
  if (d.length > 11 && d.startsWith("55")) d = d.slice(2);
  d = d.slice(0, 11);
  if (!d) return "";
  if (d.length <= 2) return `(${d}`;
  const corte = d.length > 10 ? 7 : 6;
  if (d.length <= corte) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, corte)}-${d.slice(corte)}`;
}

/** DDD sem zero; celular tem 11 dígitos começando em 9, fixo tem 10 (começa de 2 a 5). */
export function telefoneValido(texto) {
  const d = String(texto ?? "").replace(/\D/g, "");
  return /^[1-9][1-9](9\d{8}|[2-5]\d{7})$/.test(d);
}

export function mascararData(texto) {
  const d = String(texto ?? "").replace(/\D/g, "").slice(0, 8);
  return [d.slice(0, 2), d.slice(2, 4), d.slice(4)].filter(Boolean).join("/");
}

/** "2026-04-12" → "12/04/2026" */
export function isoParaBR(iso) {
  const [ano, mes, dia] = String(iso ?? "").split("-");
  return dia ? `${dia}/${mes}/${ano}` : "";
}

/** "12/04/2026" → "2026-04-12", ou null se a data não existir. */
export function brParaIso(texto) {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(String(texto ?? "").trim());
  if (!m) return null;
  const [, dia, mes, ano] = m.map(Number);
  const data = new Date(ano, mes - 1, dia);
  if (ano < 1900 || data.getFullYear() !== ano || data.getMonth() !== mes - 1 || data.getDate() !== dia) return null;
  return `${m[3]}-${m[2]}-${m[1]}`;
}
