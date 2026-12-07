/**
 * Roda o axe-core em todas as rotas (1280×900).
 * Uso (com `npm run dev` rodando):  node scripts/axe.mjs antes|depois
 * "violacoes" cobre WCAG 2.0–2.2 A e AA; "boasPraticas" é informativo.
 */
import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { AxeBuilder } from "@axe-core/playwright";
import { ROTAS, abrir, abrirNavegador } from "./comum.mjs";

const rodada = process.argv[2] ?? "depois";
const destino = fileURLToPath(new URL(`../../Docs/redesign/${rodada}/`, import.meta.url));
const WCAG = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

const navegador = await abrirNavegador();
const telas = {};
let versao = "";
for (const tela of ROTAS.filter((r) => rodada !== "antes" || !r.nova)) {
  const { contexto, pagina } = await abrir(navegador, tela.rota, { storage: tela.storage });
  const resultado = await new AxeBuilder({ page: pagina }).withTags([...WCAG, "best-practice"]).analyze();
  versao = resultado.testEngine.version;
  const resumir = (v) => ({ regra: v.id, impacto: v.impact, ocorrencias: v.nodes.length, alvos: v.nodes.map((n) => n.target.join(" ")) });
  const eWcag = (v) => v.tags.some((t) => WCAG.includes(t));
  telas[tela.nome] = {
    violacoes: resultado.violations.filter(eWcag).map(resumir),
    boasPraticas: resultado.violations.filter((v) => !eWcag(v)).map(resumir),
  };
  await contexto.close();
}
await navegador.close();

const totais = { violacoes: {}, boasPraticas: {} };
for (const t of Object.values(telas))
  for (const grupo of Object.keys(totais))
    for (const v of t[grupo]) totais[grupo][v.regra] = (totais[grupo][v.regra] ?? 0) + v.ocorrencias;

await mkdir(destino, { recursive: true });
await writeFile(`${destino}axe.json`, JSON.stringify({ versao, telasAvaliadas: Object.keys(telas).length, totais, telas }, null, 2));
console.log("axe-core", versao, "telas:", Object.keys(telas).length);
console.log(JSON.stringify(totais, null, 2));
for (const [nome, t] of Object.entries(telas))
  if (t.violacoes.length) console.log(nome, t.violacoes.map((v) => `${v.regra}×${v.ocorrencias}`).join(" "));
