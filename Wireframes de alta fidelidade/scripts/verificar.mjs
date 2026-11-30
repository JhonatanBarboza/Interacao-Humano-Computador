/**
 * Verificação no navegador, item por item, do comportamento pedido no re-design.
 * Uso:  npm run build && npm run preview -- --port 4173
 *       BASE=http://localhost:4173 node scripts/verificar.mjs
 * Cada verificação cita os IDs que cobre; o resultado vai para Docs/redesign/depois/.
 */
import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import { AxeBuilder } from "@axe-core/playwright";
import { FAVORITOS, ROTAS, SESSAO, abrir, abrirNavegador } from "./comum.mjs";
import { faixaEtaria } from "../src/data/opcoes.js";
import { estiloDoCard } from "../src/data/fotos.js";

const destino = fileURLToPath(new URL("../../Docs/redesign/depois/", import.meta.url));
const foto = (nome) => fileURLToPath(new URL(`../public/animais/${nome}/foto1.png`, import.meta.url));
const DADOS = "patas-que-acolhem:dados-v1";

const navegador = await abrirNavegador();
const resultados = [];
const abertos = [];

async function tela(rota, opcoes) {
  const t = await abrir(navegador, rota, opcoes);
  t.erros = [];
  t.pagina.on("pageerror", (e) => t.erros.push(e.message));
  abertos.push(t);
  return t.pagina;
}

/** SO="H25|H27" roda só os itens que casarem (para investigar uma falha). */
const FILTRO = process.env.SO ? new RegExp(process.env.SO) : null;

async function verificar(ids, descricao, fn) {
  if (FILTRO && !FILTRO.test(ids)) return;
  try {
    const obs = await fn();
    const errosJs = abertos.flatMap((t) => t.erros);
    assert.deepEqual(errosJs, [], "erros de JavaScript na página");
    resultados.push({ ids, descricao, ok: true, obs: obs ?? "" });
  } catch (e) {
    resultados.push({ ids, descricao, ok: false, obs: e.message.split("\n").slice(0, 6).join(" ") });
  }
  while (abertos.length) await abertos.pop().contexto.close();
  const r = resultados.at(-1);
  console.log(r.ok ? "ok   " : "FALHA", r.ids, "—", r.descricao, r.obs ? `[${r.obs}]` : "");
}

const pausa = (p, ms = 250) => p.waitForTimeout(ms);
const botao = (p, name, exact = false) => p.getByRole("button", { name, exact });
const dialogo = (p) => p.locator("dialog[open]");
const focado = (p) => p.evaluate(() => `${document.activeElement.tagName} ${document.activeElement.textContent.trim()}`);
const contagem = (p) => p.locator("#resultados strong[aria-live]").textContent();
/** Espera o valor chegar ao esperado (a tela pode atualizar um instante depois da URL). */
async function igual(ler, esperado, mensagem) {
  const limite = Date.now() + 10000;
  let atual = await ler();
  while (JSON.stringify(atual) !== JSON.stringify(esperado) && Date.now() < limite) {
    await new Promise((r) => setTimeout(r, 100));
    atual = await ler();
  }
  assert.deepEqual(atual, esperado, mensagem);
}
const params = (p) => new URL(p.url()).searchParams;

/* ---------- Fase 1 ---------- */

await verificar("A10 H37", "nenhum texto visível abaixo de 14px e corpo em 16px (todas as rotas)", async () => {
  const pequenos = [];
  for (const r of ROTAS) {
    const p = await tela(r.rota, { storage: r.storage });
    const achados = await p.evaluate(() => {
      const lista = [];
      for (const el of document.querySelectorAll("body *")) {
        const proprio = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
        if (proprio && el.getClientRects().length && parseFloat(getComputedStyle(el).fontSize) < 14)
          lista.push(`${el.tagName} ${el.textContent.trim().slice(0, 25)}`);
      }
      return { lista, corpo: getComputedStyle(document.body).fontSize, fonte: getComputedStyle(document.body).fontFamily };
    });
    assert.equal(achados.corpo, "16px");
    assert.ok(!achados.fonte.includes("Inter"), "ainda declara Inter");
    pequenos.push(...achados.lista.map((x) => `${r.nome}: ${x}`));
  }
  assert.deepEqual(pequenos, []);
});

await verificar("A8 A9 A7", "borda dos controles, opção de status ativa e ícone do logotipo no painel", async () => {
  const p = await tela("/painel/animais", { storage: SESSAO });
  const v = await p.evaluate(() => {
    const ativo = document.querySelector('[aria-label="Status de Thor"] [aria-pressed="true"]');
    const logo = document.querySelector("header span[aria-hidden] svg");
    return {
      borda: getComputedStyle(document.querySelector("input[type=search]")).borderTopColor,
      bordaAtivo: getComputedStyle(ativo).borderTopColor,
      iconeAtivo: !!ativo.querySelector("svg"),
      corLogo: getComputedStyle(logo).color,
    };
  });
  assert.deepEqual(v, { borda: "rgb(138, 136, 124)", bordaAtivo: "rgb(61, 61, 58)", iconeAtivo: true, corLogo: "rgb(255, 255, 255)" });
});

await verificar("A13 A14 H7", "coração só em favoritos e régua no porte; favicon responde", async () => {
  for (const rota of ["/", "/animal/thor", "/abrigo/esperanca", "/como-ajudar"]) {
    const p = await tela(rota);
    const fora = await p.evaluate(() =>
      [...document.querySelectorAll("svg.lucide-heart")]
        .map((s) => s.closest("a,button"))
        .filter((e) => !/favorit/i.test(`${e?.getAttribute("aria-label") ?? ""} ${e?.textContent ?? ""}`)).length,
    );
    assert.equal(fora, 0, `coração fora de favoritos em ${rota}`);
  }
  const p = await tela("/");
  assert.ok(await p.locator("article").first().locator("svg.lucide-ruler").count());
  const icone = await p.request.get(new URL("/favicon.svg", p.url()).href);
  assert.equal(icone.status(), 200);
  assert.match(icone.headers()["content-type"], /svg/);
});

await verificar("A16", "atalho leva o teclado aos resultados", async () => {
  const p = await tela("/");
  await p.keyboard.press("Tab");
  await p.keyboard.press("Enter");
  await p.keyboard.press("Tab");
  assert.equal(await p.evaluate(() => document.activeElement.getAttribute("aria-label")), "Buscar por nome ou raça");
});

await verificar("A17", "rota nova: topo + foco no título; filtro não move; voltar restaura a rolagem", async () => {
  const p = await tela("/");
  await botao(p, "Gatos", true).click();
  await igual(() => p.locator("article").count(), 3);
  assert.match(await focado(p), /^BUTTON Gatos/);
  await botao(p, "Gatos", true).click();
  await igual(() => p.locator("article").count(), 8);
  const link = p.getByRole("link", { name: "Ver mais sobre Toby" });
  await link.scrollIntoViewIfNeeded();
  await pausa(p);
  const antes = await p.evaluate(() => scrollY);
  await link.click();
  await pausa(p);
  assert.equal(await p.evaluate(() => scrollY), 0);
  assert.equal(await focado(p), "H1 Toby");
  await botao(p, "Voltar").click();
  await pausa(p, 500);
  const depois = await p.evaluate(() => scrollY);
  assert.ok(antes > 200 && Math.abs(depois - antes) < 40, `rolagem ${antes} → ${depois}`);
  return `rolagem restaurada (${antes}px → ${depois}px)`;
});

await verificar("A18 A19", "título de aba próprio e exatamente um h1 em cada rota", async () => {
  const titulos = {};
  for (const r of ROTAS) {
    const p = await tela(r.rota, { storage: r.storage });
    titulos[r.nome] = await p.title();
    assert.equal(await p.locator("h1").count(), 1, `h1 em ${r.nome}`);
  }
  assert.equal(titulos.animal, "Thor · Patas que Acolhem");
  const distintos = new Set(ROTAS.filter((r) => !r.nome.startsWith("favoritos-cheio")).map((r) => titulos[r.nome]));
  assert.equal(distintos.size, ROTAS.length - 1);
});

await verificar("A25 H12", "links de nova aba avisam; WhatsApp leva o nome do animal", async () => {
  for (const [rota, storage] of [["/animal/thor"], ["/abrigo/esperanca"], ["/painel/animais", SESSAO], ["/painel/pagina", SESSAO]]) {
    const p = await tela(rota, { storage });
    const sem = await p.evaluate(() =>
      [...document.querySelectorAll('a[target="_blank"]')]
        .filter((a) => !/nova aba/.test(a.getAttribute("aria-label") ?? a.textContent))
        .map((a) => a.href),
    );
    assert.deepEqual(sem, [], rota);
  }
  const p = await tela("/animal/thor");
  const href = await p.getByRole("link", { name: /Falar com o abrigo pelo WhatsApp/ }).getAttribute("href");
  assert.match(new URL(href).searchParams.get("text"), /Thor/);
});

await verificar("A26", "com movimento reduzido não há rolagem suave", async () => {
  const p = await tela("/");
  assert.equal(await p.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior), "auto");
});

/* ---------- Fase 2 ---------- */

await verificar("U1", "painel de filtros fixo tem rolagem própria e o último controle é alcançável", async () => {
  const p = await tela("/");
  await botao(p, "Mais filtros").click();
  await p.evaluate(() => window.scrollTo(0, 600));
  const painel = p.getByRole("complementary", { name: "Filtros" });
  await painel.evaluate((e) => (e.scrollTop = e.scrollHeight));
  await pausa(p);
  const caixa = await painel.boundingBox();
  const ultimo = await botao(p, "Não", true).boundingBox();
  assert.ok(caixa.height <= 900 && ultimo.y + ultimo.height <= 900 && ultimo.y > 0, JSON.stringify({ caixa, ultimo }));
});

await verificar("U2 A15", "SRD, vira-lata e sem raça definida equivalem; há filtro de raça e raça no card", async () => {
  const totais = [];
  for (const q of ["SRD", "vira-lata", "vira lata", "sem raça definida"]) {
    const p = await tela(`/?q=${encodeURIComponent(q)}`);
    totais.push(await contagem(p));
  }
  assert.equal(new Set(totais).size, 1, totais.join(" | "));
  const p = await tela("/");
  await botao(p, "Pit Bull").click();
  await igual(() => contagem(p), "1 animal encontrado");
  assert.match(await p.locator("article").first().textContent(), /Pit Bull/);
  const textos = await p.evaluate(() => document.body.innerText);
  assert.ok(!/\bSRD\b|\bpets\b|simulada/i.test(textos), "termo antigo na tela");
  return `sinônimos: ${totais[0]}`;
});

await verificar("U4", "introdução acima da busca e primeiro animal visível na primeira tela", async () => {
  const medidas = [];
  for (const [largura, altura] of [[1280, 900], [320, 800]]) {
    const p = await tela("/", { largura, altura });
    const card = await p.locator("article").first().boundingBox();
    const intro = await p.getByRole("heading", { level: 1 }).boundingBox();
    assert.ok(intro.y < card.y && card.y + 100 < altura, `card começa em ${card.y} de ${altura}`);
    medidas.push(`${largura}px: card a ${Math.round(card.y)}px`);
  }
  return medidas.join("; ");
});

await verificar("H5 H4", "seleção múltipla na URL, ordenar por proximidade, etiquetas e contador no celular", async () => {
  const p = await tela("/");
  await botao(p, "Pequeno", true).click();
  await botao(p, "Médio", true).click();
  await igual(() => p.getByRole("list", { name: "Filtros ativos" }).getByRole("button").count(), 2);
  assert.deepEqual(params(p).getAll("porte"), ["Pequeno", "Médio"]);
  await p.getByRole("button", { name: /Porte pequeno.*remover filtro/ }).click();
  await igual(() => params(p).getAll("porte"), ["Médio"]);
  await igual(() => p.getByRole("list", { name: "Filtros ativos" }).getByRole("button").count(), 1);
  await botao(p, "Todos", true).nth(1).click();
  await igual(() => params(p).getAll("porte"), []);
  await p.getByLabel("Ordenar por").selectOption("proximos");
  await p.locator("#filtro-origem").selectOption("Ribeirão Preto - SP");
  await igual(async () => /Patas Unidas/.test(await p.locator("article").first().textContent()), true);
  assert.match(await botao(p, "Pequeno", true).getAttribute("class"), /multiplo/);
  const m = await tela("/?porte=Médio&especie=Gato&sexo=Macho", { largura: 320, altura: 800 });
  assert.match(await botao(m, /Filtrar animais/).textContent(), /3 filtros ativos/);
});

await verificar("H6", "faixas com idades na tela e coerentes com faixaEtaria", async () => {
  const casos = { "20 dias": "filhote", "8 semanas": "filhote", "5 meses": "filhote", "6 meses": "jovem", "1 ano e 6 meses": "jovem", "23 meses": "jovem", "2 anos": "adulto", "7 anos": "adulto", "8 anos": "idoso", "3": "adulto", filhote: null, "3 luas": null };
  for (const [texto, esperado] of Object.entries(casos)) assert.equal(faixaEtaria(texto), esperado, texto);
  const p = await tela("/");
  for (const r of ["Filhote (até 6 meses)", "Jovem (6 meses a 2 anos)", "Adulto (2 a 8 anos)", "Idoso (8 anos ou mais)"])
    assert.equal(await botao(p, r).count(), 1, r);
});

await verificar("H3 H35", "conflito cidade × raio é explicado e a distância é 'aproximada'", async () => {
  const p = await tela("/?cidade=Ribeirão+Preto+-+SP&raio=5");
  await p.getByText(/ficam a cerca de 92 km de São Carlos.*fora do limite de 5 km/).waitFor();
  await botao(p, "Remover o limite de distância").click();
  await igual(() => contagem(p), "2 animais encontrados");
  const a = await tela("/abrigos");
  await a.getByText("distância aproximada: cerca de 3 km").waitFor();
  await a.getByLabel("Estou em").selectOption("Araraquara - SP");
  await a.getByText("distância aproximada: cerca de 45 km").first().waitFor();
});

await verificar("H38 H39", "sem resultados: filtros ativos, sugestão e um único 'Limpar filtros'", async () => {
  const p = await tela("/?especie=Gato&porte=Grande");
  assert.equal(await botao(p, "Limpar filtros").count(), 1);
  assert.ok(await p.getByRole("list", { name: "Filtros ativos" }).count());
  assert.ok(await botao(p, /Retirar porte: \d+ anima/).count());
  await botao(p, /Retirar porte/).click();
  await igual(async () => (await contagem(p)) !== "0 animais encontrados", true);
  assert.equal(await botao(p, "Limpar filtros").count(), 1);
});

await verificar("H2", "12 por vez com 'Carregar mais'; foco no 13º; voltar mantém quantos havia", async () => {
  const p = await tela("/ajuda");
  await p.evaluate((chave) => {
    const animais = Array.from({ length: 15 }, (_, i) => ({ id: `a${i}`, nome: `Animal ${i}`, especie: "Gato", porte: "Pequeno", idade: "2 anos", sexo: "Macho", status: "disponivel", abrigoId: "esperanca", fotos: [] }));
    localStorage.setItem(chave, JSON.stringify({ animais }));
  }, DADOS);
  await p.goto(new URL("/", p.url()).href, { waitUntil: "networkidle" });
  assert.equal(await p.locator("article").count(), 12);
  assert.ok(await p.getByRole("link", { name: "Ir para os resgates e eventos" }).count());
  await botao(p, /Carregar mais/).click();
  await pausa(p);
  assert.equal(await p.locator("article").count(), 15);
  assert.equal(await p.evaluate(() => document.activeElement.getAttribute("aria-label")), "Ver mais sobre Animal 12");
  await p.keyboard.press("Enter");
  await pausa(p);
  await p.goBack();
  await pausa(p, 500);
  assert.equal(await p.locator("article").count(), 15);
});

await verificar("H1 H31 H36 A12", "card 4:3, sexo por extenso e atalho para o endereço do abrigo", async () => {
  const p = await tela("/");
  const razoes = await p.locator("article > div:first-child").evaluateAll((l) => l.map((e) => (e.clientWidth / e.clientHeight).toFixed(2)));
  assert.deepEqual([...new Set(razoes)], ["1.33"]);
  const textos = await p.locator("article").allTextContents();
  assert.ok(textos.every((t) => /Macho|Fêmea/.test(t)));
  // foto sem ponto de foco (como as enviadas pela instituição) aparece inteira
  assert.equal(estiloDoCard("data:image/jpeg;base64,AAAA").objectFit, "contain");
  assert.equal(estiloDoCard("/animais/luna/foto1.png").objectFit, "cover");
  await p.locator("article").first().getByRole("link", { name: /ver endereço e mapa/ }).click();
  await pausa(p);
  await igual(() => p.evaluate(() => document.activeElement.id), "localizacao");
  assert.match(p.url(), /\/abrigo\/esperanca#localizacao$/);
});

await verificar("H32 H33", "datas DD/MM/AAAA e 'Ver detalhes' abre diálogo que fecha com Esc", async () => {
  const p = await tela("/");
  const datas = await p.locator("#noticias time").allTextContents();
  assert.ok(datas.length && datas.every((d) => /^\d{2}\/\d{2}\/\d{4}$/.test(d)), datas.join());
  const abrirBtn = botao(p, /Ver detalhes de Resgate de 3 filhotes/);
  await abrirBtn.click();
  assert.match(await dialogo(p).textContent(), /Três filhotinhos/);
  await p.keyboard.press("Escape");
  await pausa(p);
  assert.equal(await dialogo(p).count(), 0);
  assert.ok(await abrirBtn.evaluate((e) => e === document.activeElement));
});

/* ---------- Fase 3 ---------- */

await verificar("H8 A24", "quadro da galeria do mesmo tamanho entre animais e fotos, imagem preenchendo", async () => {
  const medidas = new Set();
  const p = await tela("/animal/toby");
  const medir = () =>
    p.evaluate(() => {
      const i = document.querySelector('button[aria-label^="Ampliar"] img');
      const q = i.closest("button").parentElement.getBoundingClientRect();
      const r = i.getBoundingClientRect();
      return `${Math.round(q.width)}x${Math.round(q.height)} img ${Math.round(r.width)}x${Math.round(r.height)}`;
    });
  for (let i = 1; i <= 3; i++) {
    await botao(p, `Ver foto ${i}`).click();
    medidas.add(await medir());
  }
  await p.goto(new URL("/animal/thor", p.url()).href, { waitUntil: "networkidle" });
  medidas.add(await medir());
  assert.equal(medidas.size, 1, [...medidas].join(" | "));
  return [...medidas][0];
});

await verificar("H9 A23", "pontos com 24px ou mais; clique amplia e as setas trocam", async () => {
  const p = await tela("/animal/toby", { largura: 320, altura: 800 });
  const caixa = await botao(p, "Ver foto 2").boundingBox();
  assert.ok(caixa.width >= 24 && caixa.height >= 24);
  await botao(p, /^Ampliar: Foto 1/).click();
  await p.keyboard.press("ArrowRight");
  await p.getByText(/Foto 2 de 3 ·/).waitFor();
  return `ponto ${caixa.width}×${caixa.height}px`;
});

await verificar("H10", "um selo de status e um botão de favoritar no perfil", async () => {
  const p = await tela("/animal/thor");
  assert.equal(await p.locator("main").getByText(/Disponível para adoção|Para adoção/).count(), 1);
  assert.equal(await p.locator("main").getByRole("button", { name: /favoritos/ }).count(), 1);
});

await verificar("H11", "Voltar, trilha e 'Início' mantêm os filtros", async () => {
  const p = await tela("/?especie=Gato&porte=Pequeno");
  for (const acao of [
    () => botao(p, "Voltar").click(),
    () => p.getByRole("navigation", { name: "Trilha de navegação" }).getByRole("link", { name: "Início" }).click(),
    () => p.getByRole("navigation", { name: "Principal" }).getByRole("link", { name: "Início" }).click(),
  ]) {
    await p.getByRole("link", { name: "Ver mais sobre Luna" }).click();
    await pausa(p);
    await acao();
    await pausa(p);
    assert.equal(new URL(p.url()).search, "?especie=Gato&porte=Pequeno");
  }
  const a = await tela("/abrigo/esperanca");
  assert.ok(await botao(a, "Voltar").count());
});

await verificar("H13", "pino por foco e toque; Esc e clique fora fecham; adotados são links", async () => {
  const p = await tela("/abrigos");
  const pino = botao(p, "Patas Unidas, Ribeirão Preto - SP");
  await p.getByRole("listitem").filter({ hasText: "Patas Unidas" }).getByRole("link", { name: "Ver página" }).focus();
  await pausa(p);
  assert.equal(await pino.getAttribute("aria-pressed"), "true");
  await p.keyboard.press("Escape");
  await pausa(p);
  assert.equal(await pino.getAttribute("aria-pressed"), "false");
  await pino.click();
  await botao(p, "Fechar balão").waitFor();
  await p.getByRole("heading", { level: 1 }).click();
  await pausa(p);
  assert.equal(await botao(p, "Fechar balão").count(), 0);
  const toque = await navegador.newContext({ hasTouch: true, viewport: { width: 320, height: 800 } });
  const m = await toque.newPage();
  await m.goto(p.url());
  await m.getByText("Um lar temporário até o lar definitivo.").tap();
  await pausa(m);
  assert.equal(await botao(m, "Lar dos Bichanos, São Carlos - SP").getAttribute("aria-pressed"), "true");
  await toque.close();
  const a = await tela("/abrigo/patasunidas");
  assert.ok(await a.getByRole("link", { name: "Nina" }).count());
});

await verificar("H34", "nomes visíveis no mapa sem sobreposição em 320 e 1280px", async () => {
  for (const largura of [320, 861, 1280]) {
    const p = await tela("/abrigos", { largura });
    const caixas = await p.getByRole("region", { name: "Mapa dos abrigos" }).locator("[data-marcador] button span").evaluateAll((l) => {
      const mapa = l[0].closest('[role="region"]').getBoundingClientRect();
      return l.map((e) => {
        const r = e.getBoundingClientRect();
        return { a: r.left, b: r.top, c: r.right, d: r.bottom, dentro: r.left >= mapa.left && r.right <= mapa.right };
      });
    });
    assert.equal(caixas.length, 3);
    assert.ok(caixas.every((x) => x.dentro), `nome cortado em ${largura}px`);
    for (let i = 0; i < 3; i++)
      for (let j = i + 1; j < 3; j++) {
        const [x, y] = [caixas[i], caixas[j]];
        assert.ok(x.c <= y.a || y.c <= x.a || x.d <= y.b || y.d <= x.b, `sobreposição em ${largura}px`);
      }
  }
});

await verificar("H14 H15", "setas só quando há rolagem, cards centralizados e blocos empilhados", async () => {
  const p = await tela("/abrigo/patasunidas");
  assert.equal(await botao(p, "Próximos animais").count(), 0);
  const folga = await p.evaluate(() => {
    const slides = [...document.querySelectorAll("article")].map((a) => a.parentElement);
    const c = slides[0].parentElement.getBoundingClientRect();
    return [slides[0].getBoundingClientRect().left - c.left, c.right - slides.at(-1).getBoundingClientRect().right];
  });
  assert.ok(folga[0] > 50 && Math.abs(folga[0] - folga[1]) < 10, folga.join());
  const topos = await p.evaluate(() =>
    ["Sobre a instituição", "Como ajudar", "Últimos resgates e eventos", "Nosso impacto"].map((t) => {
      const h = [...document.querySelectorAll("h2")].find((e) => e.textContent === t);
      return Math.round(h.getBoundingClientRect().left);
    }),
  );
  assert.equal(new Set(topos).size, 1, topos.join());
  const e = await tela("/abrigo/esperanca", { largura: 900 });
  await botao(e, "Próximos animais").waitFor();
});

await verificar("H16 A22", "aviso ao favoritar/remover, Desfazer restaura a posição e o aviso não some", async () => {
  const p = await tela("/favoritos", { storage: FAVORITOS });
  assert.equal(await p.locator('[role="status"][aria-live="polite"]').count(), 1);
  await botao(p, "Remover Mia dos favoritos").click();
  await p.getByText("Mia saiu dos favoritos.").waitFor();
  await pausa(p, 6500);
  assert.ok(await botao(p, "Desfazer").isVisible(), "aviso sumiu");
  assert.ok(await botao(p, "Fechar aviso").isVisible());
  await botao(p, "Desfazer").click();
  await pausa(p);
  assert.deepEqual(JSON.parse(await p.evaluate(() => localStorage.getItem("patas-que-acolhem:favoritos"))), ["thor", "mia", "bento"]);
  await botao(p, "Remover Mia dos favoritos").click();
  await botao(p, "Fechar aviso").click();
  assert.equal(await p.getByText("Mia saiu dos favoritos.").count(), 0);
});

await verificar("H40 H17 H19", "favoritos vazio com sugestões; Quero Ajudar; ajuda e suporte no rodapé", async () => {
  const p = await tela("/favoritos");
  assert.equal(await p.locator("article").count(), 3);
  assert.ok((await p.getByRole("link", { name: "Ver cães" }).count()) && (await p.getByRole("link", { name: "Ver gatos" }).count()));
  await p.getByRole("link", { name: "Quero Ajudar" }).first().click();
  await pausa(p);
  assert.match(p.url(), /\/como-ajudar$/);
  for (const t of ["Doação em dinheiro", "Doação de itens", "Voluntariado"]) assert.ok(await p.getByRole("heading", { name: t }).count(), t);
  await p.getByRole("link", { name: "Como ajudar o Abrigo Esperança" }).first().click();
  await pausa(p);
  assert.match(p.url(), /\/abrigo\/esperanca#ajudar$/);
  assert.match(await p.locator("footer").textContent(), /suporte@exemplo\.org \(contato de demonstração/);
  await p.getByRole("link", { name: "Como funciona a adoção" }).click();
  await p.getByRole("heading", { name: "O que significa “Em processo”?" }).waitFor();
});

/* ---------- Fase 4 ---------- */

await verificar("H20 H21", "senha demo1234, 'Senha incorreta', recuperação, mostrar senha e acesso das ONGs", async () => {
  const p = await tela("/");
  await p.getByRole("link", { name: "Sou uma ONG" }).click();
  await p.locator("#email").fill("contato@abrigoesperanca.org.br");
  await p.locator("#senha").fill("errada123");
  await botao(p, "Entrar no painel").click();
  await p.getByText(/^Senha incorreta/).waitFor();
  assert.equal(await p.locator("#senha").getAttribute("aria-invalid"), "true");
  await botao(p, "Mostrar senha").click();
  assert.equal(await p.locator("#senha").getAttribute("type"), "text");
  await botao(p, "Esqueci minha senha").click();
  await p.getByText(/Demonstração: nenhum e-mail é enviado/).waitFor();
  assert.ok(await p.getByRole("heading", { name: "Seu abrigo ainda não participa?" }).count());
  await p.locator("#senha").fill("demo1234");
  await botao(p, "Entrar no painel").click();
  await pausa(p);
  assert.match(p.url(), /\/painel$/);
  await p.goto(new URL("/", p.url()).href);
  assert.ok(await p.getByRole("link", { name: "Meu painel" }).count());
});

await verificar("H22 A20", "mínimo de 1 foto e 60 caracteres; erros ligados aos campos", async () => {
  const p = await tela("/painel/cadastro", { storage: SESSAO });
  await botao(p, "Salvar animal").click();
  await p.getByText("Adicione pelo menos 1 foto.").first().waitFor();
  for (const id of ["nome", "especie", "porte", "idade", "idadeUnidade", "sexo", "descricao"]) {
    const campo = p.locator(`#${id}`);
    assert.equal(await campo.getAttribute("aria-invalid"), "true", id);
    assert.ok(await campo.evaluate((e) => e.required), `required ${id}`);
    assert.ok((await campo.getAttribute("aria-describedby")).includes(`${id}-erro`), `describedby ${id}`);
  }
  await p.locator("#descricao").fill("curta");
  await botao(p, "Salvar animal").click();
  await p.getByText(/pelo menos 60 caracteres \(faltam 55\)/).waitFor();
});

await verificar("H22", "cadastro antigo incompleto: motivo na lista, na edição (com atalho) e filtro", async () => {
  const p = await tela("/ajuda", { storage: SESSAO });
  await p.evaluate((chave) => {
    localStorage.setItem(chave, JSON.stringify({ animais: [{ id: "x", nome: "Xis", especie: "Gato", porte: "Pequeno", idade: "filhote", sexo: "Macho", descricao: "Curta.", status: "disponivel", abrigoId: "esperanca" }] }));
  }, DADOS);
  await p.goto(new URL("/painel/animais", p.url()).href, { waitUntil: "networkidle" });
  await p.getByText(/Cadastro incompleto: falta pelo menos 1 foto; a descrição tem 6 de 60/).waitFor();
  await p.getByLabel("Filtrar por status").selectOption("incompletos");
  assert.equal(await p.getByRole("link", { name: /Completar o cadastro de Xis/ }).count(), 1);
  await p.goto(new URL("/painel/animais/x/editar", p.url()).href, { waitUntil: "networkidle" });
  await p.getByText("Valor antigo: “filhote”", { exact: false }).waitFor();
  await botao(p, "a descrição tem 6 de 60 caracteres").click();
  assert.equal(await p.evaluate(() => document.activeElement.id), "descricao");
});

await verificar("H23", "idade com número e unidade, faixa na tela e migração do texto antigo", async () => {
  const p = await tela("/painel/cadastro", { storage: SESSAO });
  await p.locator("#idade").fill("8");
  await p.locator("#idadeUnidade").selectOption("semanas");
  await p.getByText("No filtro de idade da busca: Filhote").waitFor();
  const m = await tela("/ajuda", { storage: SESSAO });
  await m.evaluate((chave) => {
    localStorage.setItem(chave, JSON.stringify({ animais: [{ id: "y", nome: "Ypê", especie: "Gato", porte: "Pequeno", idade: "8 semanas", sexo: "Fêmea", status: "disponivel", abrigoId: "esperanca" }] }));
  }, DADOS);
  await m.goto(new URL("/?idade=filhote", m.url()).href, { waitUntil: "networkidle" });
  assert.equal(await contagem(m), "1 animal encontrado");
  await m.goto(new URL("/painel/animais/y/editar", m.url()).href, { waitUntil: "networkidle" });
  assert.deepEqual([await m.locator("#idade").inputValue(), await m.locator("#idadeUnidade").inputValue()], ["8", "semanas"]);
});

await verificar("H24 H30", "miniatura só visualiza; principal por botão; contador e recusados com motivo", async () => {
  const p = await tela("/painel/cadastro", { storage: SESSAO });
  const entrada = p.locator("input[type=file]");
  await entrada.setInputFiles([foto("mel"), foto("mia")]);
  await p.getByText("2/6").waitFor();
  const ordem = () => p.getByRole("list", { name: "Fotos enviadas" }).locator("img").evaluateAll((l) => l.map((i) => i.src.slice(-40)));
  const antes = await ordem();
  await botao(p, "Ver foto 2").click();
  assert.deepEqual(await ordem(), antes);
  await botao(p, "Definir como principal").click();
  assert.deepEqual(await ordem(), [antes[1], antes[0]]);
  await entrada.setInputFiles([foto("nina"), foto("pit"), foto("gaia"), foto("luna"), foto("thor")]);
  await p.getByText("6/6").waitFor();
  await p.getByText("1 arquivo não foi aceito:").waitFor();
  await entrada.setInputFiles([
    { name: "notas.txt", mimeType: "text/plain", buffer: Buffer.from("x") },
    { name: "grande.png", mimeType: "image/png", buffer: Buffer.alloc(6 * 1024 * 1024) },
  ]);
  await p.getByText("2 arquivos não foram aceitos:").waitFor();
  await p.getByText("notas.txt: formato não aceito (use JPG, PNG, WebP)").waitFor();
  await p.getByText("grande.png: passa de 5 MB").waitFor();
  const posts = await tela("/painel/posts", { storage: SESSAO });
  await posts.locator("input[type=file]").setInputFiles([foto("mel"), foto("mia"), foto("nina"), foto("pit"), foto("gaia")]);
  await posts.getByText("4/4").waitFor();
  await posts.getByText("não foi aceito: limite de 4 fotos atingido", { exact: false }).waitFor();
  assert.ok(await botao(posts, "Foto", true).isDisabled());
});

await verificar("H30", "falha de gravação mostra erro na página, no post e no cadastro (sem 'sucesso' falso)", async () => {
  const quebrar = (p) =>
    p.evaluate(() => {
      Storage.prototype.setItem = () => {
        throw new DOMException("cota", "QuotaExceededError");
      };
    });
  const p = await tela("/painel/pagina", { storage: SESSAO });
  await quebrar(p);
  await p.locator("#slogan").fill("Novo");
  await botao(p, "Salvar página").click();
  await p.getByText(/Não foi possível salvar: o armazenamento/).waitFor();
  assert.equal(await p.getByText("Página institucional atualizada.").count(), 0);
  const q = await tela("/painel/posts", { storage: SESSAO });
  await quebrar(q);
  await q.locator("#post-titulo").fill("T");
  await q.locator("#post-descricao").fill("D");
  await botao(q, "Publicar", true).click();
  await q.getByText(/Não foi possível salvar: o armazenamento/).waitFor();
  const c = await tela("/painel/cadastro", { storage: SESSAO });
  await c.locator("input[type=file]").setInputFiles(foto("mel"));
  await c.getByText("1/6").waitFor();
  await c.locator("#nome").fill("Cota");
  await c.locator("#especie").selectOption("Gato");
  await c.locator("#porte").selectOption("Pequeno");
  await c.locator("#idade").fill("2");
  await c.locator("#idadeUnidade").selectOption("anos");
  await c.locator("#sexo").selectOption("Macho");
  await c.locator("#descricao").fill("Descrição de teste com tamanho suficiente para passar na regra de sessenta caracteres.");
  await quebrar(c);
  await botao(c, "Salvar animal").click();
  await c.getByText(/Não foi possível salvar: o armazenamento/).waitFor();
  assert.match(c.url(), /\/painel\/cadastro$/);
  assert.equal(await c.getByText("Cota foi cadastrado", { exact: false }).count(), 0);
});

await verificar("H25 A21", "saúde e convivência visíveis; opcionais destacados; pré-requisitos com rótulo", async () => {
  const p = await tela("/painel/cadastro", { storage: SESSAO });
  for (const r of ["Vacinado", "Castrado", "Convive bem com crianças"]) await p.getByLabel(r).waitFor({ state: "visible", timeout: 15000 });
  assert.equal(await p.locator("#raca").isVisible(), false);
  assert.equal(await p.getByRole("group", { name: "Status" }).count(), 1);
  const g = await tela("/painel/pagina", { storage: SESSAO });
  assert.equal(await g.getByLabel("Lista de pré-requisitos para adoção").count(), 1);
});

await verificar("H26", "telefone com máscara e validação", async () => {
  const p = await tela("/painel/pagina", { storage: SESSAO });
  await p.locator("#telefone").fill("");
  await p.locator("#telefone").pressSequentially("abc16998");
  assert.equal(await p.locator("#telefone").inputValue(), "(16) 998");
  await botao(p, "Salvar página").click();
  await p.getByText(/Telefone incompleto ou inválido/).waitFor();
  await p.locator("#telefone").fill("16998765432");
  assert.equal(await p.locator("#telefone").inputValue(), "(16) 99876-5432");
});

await verificar("H27", "confirma antes de sair pelo menu, por 'Sair' e ao fechar a aba", async () => {
  for (const [rota, campo] of [["/painel/pagina", "#slogan"], ["/painel/cadastro", "#nome"], ["/painel/posts", "#post-titulo"]]) {
    const p = await tela(rota, { storage: SESSAO });
    await p.locator(campo).fill("alterado");
    await p.getByText("Há alterações não salvas").waitFor();
    assert.ok(await p.evaluate(() => !window.dispatchEvent(new Event("beforeunload", { cancelable: true }))), "beforeunload");
    await p.getByRole("link", { name: "Meus animais" }).click();
    await dialogo(p).waitFor();
    await botao(p, "Continuar editando").click();
    await pausa(p);
    assert.ok(p.url().endsWith(rota));
    assert.equal(await p.locator(campo).inputValue(), "alterado");
    await botao(p, "Sair", true).click();
    await dialogo(p).waitFor();
    await botao(p, "Continuar editando").click();
    await pausa(p);
    assert.ok(await p.evaluate(() => localStorage.getItem("patas-que-acolhem:sessao")), "sessão encerrada antes da hora");
    await botao(p, "Sair", true).click();
    await botao(p, "Descartar", true).click();
    await pausa(p, 500);
    assert.match(p.url(), /\/login$/);
    assert.equal(await p.evaluate(() => localStorage.getItem("patas-que-acolhem:sessao")), null);
  }
});

await verificar("H28", "descartar restaura o formulário e limpa os erros", async () => {
  const p = await tela("/painel/pagina", { storage: SESSAO });
  await p.locator("#nome").fill("");
  await botao(p, "Salvar página").click();
  await p.getByText("Informe o nome da instituição.").waitFor();
  await botao(p, "Descartar alterações").click();
  await botao(p, "Descartar", true).click();
  await pausa(p);
  assert.equal(await p.locator("#nome").inputValue(), "Abrigo Esperança");
  assert.equal(await p.locator('[aria-invalid="true"]').count(), 0);
  assert.equal(await p.getByText("Informe o nome da instituição.").count(), 0);
});

await verificar("H29", "excluir não abre confirmação e pode ser desfeito; sem janelas nativas", async () => {
  for (const [rota, nome, texto] of [["/painel/animais", "Excluir Thor", "Cadastro de Thor excluído."], ["/painel/posts", /^Excluir Resgate de 3/, /excluída/]]) {
    const p = await tela(rota, { storage: SESSAO });
    let nativos = 0;
    p.on("dialog", (d) => (nativos++, d.dismiss()));
    await botao(p, nome).click();
    await p.getByText(texto).first().waitFor();
    assert.equal(await dialogo(p).count(), 0);
    assert.equal(await botao(p, nome).count(), 0);
    await botao(p, "Desfazer").click();
    await pausa(p);
    assert.equal(await botao(p, nome).count(), 1);
    assert.equal(nativos, 0);
  }
  const p = await tela("/painel", { storage: SESSAO });
  await botao(p, "Restaurar dados de demonstração").click();
  await dialogo(p).waitFor();
});

await verificar("H32", "data em DD/MM/AAAA mesmo com navegador em inglês, com validação", async () => {
  const contexto = await navegador.newContext({ locale: "en-US" });
  await contexto.addInitScript(() => localStorage.setItem("patas-que-acolhem:sessao", "esperanca"));
  const p = await contexto.newPage();
  await p.goto(`${process.env.BASE ?? "http://localhost:5173"}/painel/posts`);
  try {
    assert.match(await p.locator("#post-data").inputValue(), /^\d{2}\/\d{2}\/\d{4}$/);
    await p.locator("#post-titulo").fill("Feira");
    await p.locator("#post-descricao").fill("Texto");
    await p.locator("#post-data").fill("31022026");
    await botao(p, "Publicar", true).click();
    await p.getByText("Use uma data válida no formato DD/MM/AAAA.").waitFor();
    await p.locator("#post-data").fill("05032026");
    await botao(p, "Publicar", true).click();
    await p.getByText("05/03/2026").waitFor();
  } finally {
    await contexto.close();
  }
});

await verificar("H19", "Ajuda no menu do painel", async () => {
  const p = await tela("/painel", { storage: SESSAO });
  await p.getByRole("link", { name: "Ajuda", exact: true }).click();
  await p.getByRole("heading", { name: "Quando um cadastro está completo" }).waitFor();
});

/* ---------- Regra 5 e reflow ---------- */

await verificar("Regra 5", "dados antigos, incompletos ou corrompidos no localStorage não quebram o site", async () => {
  const lixo = [
    "isto não é JSON",
    "null",
    "[]",
    '{"animais":"x","abrigos":null,"posts":{}}',
    '{"animais":[null,{"id":"z","nome":"Zé","abrigoId":"esperanca","status":"disponivel","especie":"Gato","porte":"Pequeno","sexo":"Macho"}],"abrigos":[{"id":"esperanca","nome":"Antigo","cidade":"São Carlos - SP","email":"a@b.co"}],"posts":[{"id":"p","abrigoId":"esperanca","tipo":"evento"}]}',
  ];
  for (const valor of lixo) {
    const p = await tela("/", {
      storage: { [DADOS]: valor, "patas-que-acolhem:favoritos": "{quebrado", "patas-que-acolhem:origem": "Marte", ...SESSAO },
    });
    const rotas = ["/", "/abrigos", "/abrigo/esperanca", "/favoritos", "/painel", "/painel/animais", "/painel/pagina", "/painel/posts"];
    if (valor.includes('"Zé"')) rotas.push("/animal/z", "/painel/animais/z/editar");
    for (const rota of rotas) {
      await p.goto(new URL(rota, p.url()).href, { waitUntil: "networkidle" });
      assert.equal(await p.locator("h1").count(), 1, `${rota} com ${valor.slice(0, 30)}`);
    }
  }
});

await verificar("A24", "sem rolagem horizontal em 320px em todas as rotas", async () => {
  const largas = [];
  for (const r of ROTAS) {
    const p = await tela(r.rota, { largura: 320, altura: 800, storage: r.storage });
    const w = await p.evaluate(() => document.documentElement.scrollWidth);
    if (w > 320) largas.push(`${r.nome}: ${w}`);
  }
  assert.deepEqual(largas, []);
});

await verificar("A1-A6 A21", "axe (WCAG A e AA) também em estados abertos: diálogos, erros, avisos e filtros", async () => {
  const estados = [
    ["/?especie=Gato&porte=Grande", {}, async () => {}],
    ["/", {}, async (p) => botao(p, /Ver detalhes de/).first().click()],
    ["/", {}, async (p) => (await botao(p, "Mais filtros").click(), await botao(p, "Gatos", true).click(), await botao(p, "Favoritar Mia").click())],
    ["/animal/toby", {}, async (p) => botao(p, /^Ampliar/).click()],
    ["/abrigos", {}, async (p) => botao(p, "Patas Unidas, Ribeirão Preto - SP").click()],
    ["/login", {}, async (p) => botao(p, "Entrar no painel").click()],
    ["/painel/cadastro", SESSAO, async (p) => botao(p, "Salvar animal").click()],
    ["/painel/pagina", SESSAO, async (p) => (await p.locator("#slogan").fill("x"), await botao(p, "Descartar alterações").click())],
    ["/painel/posts", SESSAO, async (p) => botao(p, "Publicar", true).click()],
    ["/painel/animais", SESSAO, async (p) => botao(p, "Excluir Thor").click()],
  ];
  const achados = [];
  for (const [rota, storage, acao] of estados) {
    const p = await tela(rota, { storage });
    await acao(p);
    await pausa(p, 400);
    const r = await new AxeBuilder({ page: p }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    achados.push(...r.violations.map((v) => `${rota}: ${v.id} ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`));
  }
  assert.deepEqual(achados, []);
  return `${estados.length} estados sem violações`;
});

await navegador.close();
await mkdir(destino, { recursive: true });
// uma execução parcial não substitui o relatório completo
if (!FILTRO) await writeFile(`${destino}verificacoes.json`, JSON.stringify(resultados, null, 2));
console.log(`${resultados.filter((r) => r.ok).length}/${resultados.length} verificações passaram`);
if (resultados.some((r) => !r.ok)) process.exitCode = 1;
