/**
 * Fotografa todas as rotas e estados em 1280×900 e 320×800.
 * Uso (com `npm run dev` rodando):  node scripts/prints.mjs antes|depois
 * Os mesmos nomes de arquivo são usados nas duas rodadas.
 */
import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { ROTAS, SESSAO, FAVORITOS, abrir, abrirNavegador } from "./comum.mjs";

const rodada = process.argv[2] ?? "depois";
const destino = fileURLToPath(new URL(`../../Docs/redesign/${rodada}/`, import.meta.url));
const TAMANHOS = [
  { largura: 1280, altura: 900 },
  { largura: 320, altura: 800 },
];

const clicar = (p, nome) => p.getByRole("button", { name: nome }).first().click({ timeout: 3000 });

/** Estados que exigem interação. `janela: true` fotografa só a área visível. */
const ESTADOS = [
  { nome: "inicio-filtros-aplicados", rota: "/?especie=Cachorro&porte=M%C3%A9dio&idade=adulto" },
  { nome: "inicio-sem-resultados", rota: "/?q=zzz&especie=Gato&porte=Grande" },
  { nome: "inicio-cidade-e-raio", rota: "/?cidade=Ribeir%C3%A3o+Preto+-+SP&raio=5" },
  { nome: "inicio-busca-raca", rota: "/?q=sem+ra%C3%A7a+definida" },
  { nome: "inicio-filtros-rolagem", rota: "/", janela: true, acao: (p) => p.evaluate(() => window.scrollTo(0, 700)) },
  {
    nome: "inicio-filtros-abertos",
    rota: "/?especie=Gato",
    acao: async (p, largura) => {
      if (largura < 980) await clicar(p, /Filtrar animais/);
    },
  },
  { nome: "animal-em-processo", rota: "/animal/mia" },
  { nome: "animal-adotado", rota: "/animal/nina" },
  {
    nome: "animal-foto-ampliada",
    rota: "/animal/toby",
    janela: true,
    acao: (p) => p.locator("main img").first().click({ timeout: 3000 }),
  },
  { nome: "favorito-aviso", rota: "/favoritos", storage: FAVORITOS, janela: true, acao: (p) => clicar(p, /Remover Thor dos favoritos/) },
  { nome: "publicacao-detalhes", rota: "/", janela: true, acao: (p) => clicar(p, /Ver detalhes/) },
  { nome: "login-erros", rota: "/login", acao: (p) => clicar(p, /Entrar no painel/) },
  {
    nome: "login-senha-incorreta",
    rota: "/login",
    acao: async (p) => {
      await p.locator("#email").fill("contato@abrigoesperanca.org.br");
      await p.locator("#senha").fill("errada123");
      await clicar(p, /Entrar no painel/);
    },
  },
  { nome: "painel-cadastro-erros", rota: "/painel/cadastro", storage: SESSAO, acao: (p) => clicar(p, /Salvar animal/) },
  {
    nome: "painel-cadastro-idade-semanas",
    rota: "/painel/cadastro",
    storage: SESSAO,
    acao: async (p) => {
      const unidade = p.locator("#idadeUnidade");
      if (await unidade.count()) {
        await p.locator("#idade").fill("8");
        await unidade.selectOption("semanas");
      } else await p.locator("#idade").fill("8 semanas");
    },
  },
  {
    nome: "painel-pagina-erros",
    rota: "/painel/pagina",
    storage: SESSAO,
    acao: async (p) => {
      await p.locator("#nome").fill("");
      await p.locator("#telefone").fill("1234");
      await clicar(p, /Salvar página/);
    },
  },
  { nome: "painel-posts-erros", rota: "/painel/posts", storage: SESSAO, acao: (p) => clicar(p, /^Publicar$/) },
  {
    nome: "painel-aviso-status",
    rota: "/painel/animais",
    storage: SESSAO,
    janela: true,
    acao: (p) => p.getByRole("group", { name: "Status de Thor" }).getByRole("button", { name: /Em processo/ }).click(),
  },
  { nome: "painel-dialogo-excluir", rota: "/painel/animais", storage: SESSAO, janela: true, acao: (p) => clicar(p, /Excluir Thor/) },
  {
    nome: "painel-dialogo-descartar",
    rota: "/painel/pagina",
    storage: SESSAO,
    janela: true,
    acao: async (p) => {
      await p.locator("#slogan").fill("Texto alterado");
      await clicar(p, /Descartar alterações/);
    },
  },
];

const navegador = await abrirNavegador();
await mkdir(destino, { recursive: true });
const relatorio = { larguraDaPaginaEm320: {}, dialogosNativos: [], estadosSemInteracao: [] };

const telas = [...ROTAS.filter((r) => rodada !== "antes" || !r.nova), ...ESTADOS];
for (const tela of telas) {
  for (const { largura, altura } of TAMANHOS) {
    const { contexto, pagina } = await abrir(navegador, tela.rota, { largura, altura, storage: tela.storage });
    // diálogos nativos (window.confirm) não aparecem em screenshots: registra o texto
    pagina.on("dialog", async (d) => {
      relatorio.dialogosNativos.push(`${tela.nome} (${largura}px): ${d.message()}`);
      await d.dismiss();
    });
    try {
      await tela.acao?.(pagina, largura);
      await pagina.waitForTimeout(250);
    } catch (e) {
      relatorio.estadosSemInteracao.push(`${tela.nome} (${largura}px): ${e.message.split("\n")[0]}`);
    }
    // imagens com carregamento adiado precisam aparecer no print de página inteira
    await pagina.evaluate(async () => {
      const imagens = [...document.images];
      imagens.forEach((i) => (i.loading = "eager"));
      await Promise.all(imagens.map((i) => i.decode().catch(() => {})));
    });
    if (largura === 320) {
      relatorio.larguraDaPaginaEm320[tela.nome] = await pagina.evaluate(() => document.documentElement.scrollWidth);
    }
    await pagina.screenshot({ path: `${destino}${tela.nome}-${largura}.jpg`, type: "jpeg", quality: 70, fullPage: !tela.janela });
    await contexto.close();
  }
}

await navegador.close();
await writeFile(`${destino}relatorio-prints.json`, JSON.stringify(relatorio, null, 2));
console.log(JSON.stringify(relatorio, null, 2));
