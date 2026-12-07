/**
 * Lighthouse (categoria Acessibilidade) nas telas públicas.
 * Uso (com `npm run dev` rodando):  node scripts/lighthouse.mjs antes|depois
 * Baixa o Lighthouse via npx na primeira execução; não é dependência do projeto.
 */
import { execSync } from "node:child_process";
import { mkdtempSync, readFileSync, existsSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { BASE, ROTAS } from "./comum.mjs";

const rodada = process.argv[2] ?? "depois";
const destino = fileURLToPath(new URL(`../../Docs/redesign/${rodada}/`, import.meta.url));
const PUBLICAS = ["inicio", "animal", "abrigos", "abrigo", "favoritos-vazio", "login", "como-ajudar", "ajuda"];
const EDGE = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const env = { ...process.env };
if (!env.CHROME_PATH && existsSync(EDGE)) env.CHROME_PATH = EDGE;

const pasta = mkdtempSync(path.join(tmpdir(), "lh-"));
const resultados = {};
let versao = "";
for (const tela of ROTAS.filter((r) => PUBLICAS.includes(r.nome) && (rodada !== "antes" || !r.nova))) {
  const saida = path.join(pasta, `${tela.nome}.json`);
  try {
    execSync(
      `npx --yes lighthouse@13.6.0 "${BASE}${tela.rota}" --only-categories=accessibility --output=json --output-path="${saida}" --chrome-flags="--headless=new" --quiet`,
      { env, stdio: "pipe" },
    );
  } catch (e) {
    // no Windows o Lighthouse pode falhar só ao apagar o perfil temporário, depois de gravar o relatório
    if (!existsSync(saida)) throw e;
  }
  const json = JSON.parse(readFileSync(saida, "utf8"));
  versao = json.lighthouseVersion;
  resultados[tela.nome] = {
    nota: Math.round(json.categories.accessibility.score * 100),
    reprovadas: json.categories.accessibility.auditRefs
      .map((ref) => json.audits[ref.id])
      .filter((a) => a.score !== null && a.score < 1)
      .map((a) => a.id),
  };
  console.log(tela.nome, JSON.stringify(resultados[tela.nome]));
}

await mkdir(destino, { recursive: true });
await writeFile(`${destino}lighthouse.json`, JSON.stringify({ versao, resultados }, null, 2));
