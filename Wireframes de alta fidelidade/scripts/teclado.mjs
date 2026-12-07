/**
 * Percorre quatro fluxos usando SÓ o teclado (sem cliques):
 * buscar e abrir um animal, favoritar e desfazer, ampliar foto, cadastrar animal.
 * Uso (com `npm run dev` rodando):  node scripts/teclado.mjs
 */
import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import { SESSAO, abrir, abrirNavegador } from "./comum.mjs";

const destino = fileURLToPath(new URL("../../Docs/redesign/depois/", import.meta.url));
const FOTO = fileURLToPath(new URL("../public/animais/mel/foto1.png", import.meta.url));

/** Descrição do elemento focado (nome acessível aproximado). */
const focado = (p) =>
  p.evaluate(() => {
    const e = document.activeElement;
    const rotulo = e.labels?.[0]?.textContent ?? "";
    return {
      tag: e.tagName,
      id: e.id,
      nome: (e.getAttribute("aria-label") || rotulo || e.textContent || "").trim().replace(/\s+/g, " "),
    };
  });

/** Aperta Tab até o foco chegar no elemento desejado; devolve quantos Tabs foram. */
async function tabAte(p, condicao, limite = 120) {
  for (let i = 1; i <= limite; i++) {
    await p.keyboard.press("Tab");
    if (condicao(await focado(p))) return i;
  }
  throw new Error("elemento não alcançado com Tab");
}

const FLUXOS = {
  async "buscar e abrir um animal"(p, passos) {
    await p.keyboard.press("Tab");
    assert.equal((await focado(p)).nome, "Pular para os resultados");
    await p.keyboard.press("Enter");
    assert.equal((await focado(p)).id, "resultados");
    passos.push(`busca alcançada em ${await tabAte(p, (f) => f.nome === "Buscar por nome ou raça")} Tab após o atalho`);
    await p.keyboard.type("thor");
    await p.waitForTimeout(200);
    await tabAte(p, (f) => f.nome === "Ver mais sobre Thor");
    await p.keyboard.press("Enter");
    await p.waitForURL(/\/animal\/thor/);
    await p.waitForTimeout(200);
    assert.deepEqual([(await focado(p)).tag, (await focado(p)).nome], ["H1", "Thor"]);
    passos.push("perfil aberto com o foco no título");
    await p.keyboard.press("Shift+Tab");
    await tabAte(p, (f) => f.nome === "Adicionar Thor aos favoritos" || f.nome.startsWith("Ampliar"));
    await p.goBack();
    await p.waitForTimeout(300);
    assert.match(p.url(), /q=thor/);
    passos.push("voltar mantém a busca");
  },

  async "favoritar e desfazer"(p, passos) {
    await tabAte(p, (f) => f.nome === "Favoritar Thor");
    await p.keyboard.press("Enter");
    await p.getByText("Thor foi adicionado aos favoritos.").waitFor();
    passos.push("aviso ao favoritar");
    await p.keyboard.press("Enter");
    await p.getByText("Thor saiu dos favoritos.").waitFor();
    await tabAte(p, (f) => f.nome === "Desfazer");
    await p.keyboard.press("Enter");
    await p.waitForTimeout(200);
    assert.equal(await p.getByRole("button", { name: "Remover Thor dos favoritos" }).count(), 1);
    assert.equal((await focado(p)).nome, "Remover Thor dos favoritos");
    passos.push("Desfazer alcançado por Tab, restaura o favorito e devolve o foco ao botão");
  },

  async "ampliar foto"(p, passos) {
    await p.goto(new URL("/animal/toby", p.url()).href, { waitUntil: "networkidle" });
    await tabAte(p, (f) => f.nome.startsWith("Ampliar: Foto 1 de 3"));
    await p.keyboard.press("Enter");
    await p.locator("dialog[open]").waitFor();
    await p.keyboard.press("ArrowRight");
    await p.getByText(/Foto 2 de 3 ·/).waitFor();
    await p.keyboard.press("ArrowLeft");
    await p.keyboard.press("ArrowLeft");
    await p.getByText(/Foto 3 de 3 ·/).waitFor();
    passos.push("setas trocam a foto");
    for (let i = 0; i < 8; i++) {
      await p.keyboard.press(i % 3 ? "Tab" : "Shift+Tab");
      assert.ok(await p.evaluate(() => !!document.activeElement.closest("dialog[open]")), "o foco saiu do diálogo");
    }
    passos.push("foco preso no diálogo");
    await p.keyboard.press("Escape");
    await p.waitForTimeout(200);
    assert.equal(await p.locator("dialog[open]").count(), 0);
    assert.match((await focado(p)).nome, /^Ampliar: Foto 3 de 3/);
    passos.push("Esc fecha e o foco volta ao botão de origem");
  },

  async "cadastrar um animal"(p, passos) {
    await p.evaluate((s) => Object.entries(s).forEach(([k, v]) => localStorage.setItem(k, v)), SESSAO);
    await p.goto(new URL("/painel/cadastro", p.url()).href, { waitUntil: "networkidle" });
    // a escuta precisa estar ativa antes do Enter, senão o evento se perde
    const escolha = p.waitForEvent("filechooser");
    await tabAte(p, (f) => f.id === "fotos");
    await p.keyboard.press("Enter");
    await (await escolha).setFiles(FOTO);
    await p.getByText("1/6").waitFor();
    passos.push("foto enviada pelo teclado");
    await tabAte(p, (f) => f.id === "nome");
    await p.keyboard.type("Teclado");
    await tabAte(p, (f) => f.id === "especie");
    await p.keyboard.type("Gato");
    await tabAte(p, (f) => f.id === "porte");
    await p.keyboard.type("Pequeno");
    await tabAte(p, (f) => f.id === "idade");
    await p.keyboard.type("8");
    await tabAte(p, (f) => f.id === "idadeUnidade");
    await p.keyboard.type("semanas");
    await p.getByText("No filtro de idade da busca:").waitFor();
    await tabAte(p, (f) => f.id === "sexo");
    await p.keyboard.type("Fêmea");
    await tabAte(p, (f) => f.id === "descricao");
    await p.keyboard.type("Oi! Este cadastro de teste foi preenchido somente com o teclado, do começo ao fim.");
    await tabAte(p, (f) => f.nome === "Salvar animal");
    await p.keyboard.press("Enter");
    await p.waitForURL(/\/painel\/animais$/);
    await p.getByText("Teclado foi cadastrado e já aparece na busca!").waitFor();
    passos.push("animal salvo e aviso exibido");
  },
};

const navegador = await abrirNavegador();
const resultado = {};
for (const [nome, fluxo] of Object.entries(FLUXOS)) {
  const { contexto, pagina } = await abrir(navegador, "/");
  const passos = [];
  try {
    await fluxo(pagina, passos);
    resultado[nome] = { ok: true, passos };
  } catch (e) {
    resultado[nome] = { ok: false, passos, erro: e.message.split("\n").slice(0, 3).join(" ") };
  }
  await contexto.close();
}
await navegador.close();
await mkdir(destino, { recursive: true });
await writeFile(`${destino}teclado.json`, JSON.stringify(resultado, null, 2));
console.log(JSON.stringify(resultado, null, 2));
if (Object.values(resultado).some((r) => !r.ok)) process.exitCode = 1;
