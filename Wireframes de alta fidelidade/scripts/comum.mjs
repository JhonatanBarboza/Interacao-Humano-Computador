/** Utilidades compartilhadas pelos scripts de verificação (prints e axe-core). */
import { chromium } from "playwright";

export const BASE = process.env.BASE ?? "http://localhost:5173";

/** Usa o Edge instalado; defina CANAL=chrome ou CANAL=chromium para trocar. */
export function abrirNavegador() {
  const canal = process.env.CANAL ?? "msedge";
  return chromium.launch(canal === "chromium" ? {} : { channel: canal });
}

export const SESSAO = { "patas-que-acolhem:sessao": "esperanca" };
export const FAVORITOS = { "patas-que-acolhem:favoritos": JSON.stringify(["thor", "mia", "bento"]) };

/** Abre a rota num contexto limpo, com o localStorage já preparado. */
export async function abrir(navegador, rota, { largura = 1280, altura = 900, storage = {} } = {}) {
  const contexto = await navegador.newContext({
    viewport: { width: largura, height: altura },
    locale: "pt-BR",
    reducedMotion: "reduce",
  });
  await contexto.addInitScript((itens) => {
    if (sessionStorage.getItem("preparado")) return;
    for (const [chave, valor] of Object.entries(itens)) localStorage.setItem(chave, valor);
    sessionStorage.setItem("preparado", "1");
  }, storage);
  const pagina = await contexto.newPage();
  await pagina.goto(BASE + rota, { waitUntil: "networkidle" });
  return { contexto, pagina };
}

/** Rotas avaliadas. `nova` marca telas criadas no re-design. */
export const ROTAS = [
  { nome: "inicio", rota: "/" },
  { nome: "animal", rota: "/animal/thor" },
  { nome: "animal-varias-fotos", rota: "/animal/toby" },
  { nome: "abrigos", rota: "/abrigos" },
  { nome: "abrigo", rota: "/abrigo/esperanca" },
  { nome: "favoritos-vazio", rota: "/favoritos" },
  { nome: "favoritos-cheio", rota: "/favoritos", storage: FAVORITOS },
  { nome: "login", rota: "/login" },
  { nome: "nao-encontrada", rota: "/nao-existe" },
  { nome: "painel", rota: "/painel", storage: SESSAO },
  { nome: "painel-animais", rota: "/painel/animais", storage: SESSAO },
  { nome: "painel-cadastro", rota: "/painel/cadastro", storage: SESSAO },
  { nome: "painel-editar", rota: "/painel/animais/thor/editar", storage: SESSAO },
  { nome: "painel-pagina", rota: "/painel/pagina", storage: SESSAO },
  { nome: "painel-posts", rota: "/painel/posts", storage: SESSAO },
  { nome: "como-ajudar", rota: "/como-ajudar", nova: true },
  { nome: "ajuda", rota: "/ajuda", nova: true },
  { nome: "painel-ajuda", rota: "/painel/ajuda", storage: SESSAO, nova: true },
];
