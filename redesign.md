---
description: Re-design do protótipo Patas que Acolhem a partir das avaliações heurística, de acessibilidade e com usuários
---

# Re-design — Patas que Acolhem (IHC, Parte 4)

Faça o re-design do protótipo de alta fidelidade em `Wireframes de alta fidelidade/` (React + Vite + CSS Modules, sem backend, dados em `localStorage`). Não altere a pasta `Wireframes/`.

Argumento opcional: `$ARGUMENTS` (ex.: `fase 2`). Se vier vazio, execute todas as fases em ordem.

## Regras

1. Leia o código antes de editar. Os problemas abaixo foram observados no commit `77250fb`; se algum já estiver corrigido ou não se reproduzir, registre isso em vez de forçar uma mudança.
2. Trabalhe na branch `redesign/parte-4`. Um commit por grupo, com os IDs na mensagem (ex.: `fix(galeria): H8 H9 A23`). Não faça push nem merge sem eu pedir.
3. Preserve a identidade visual (terracota, areia, sage, tipografia) e as rotas existentes. Cores e tamanhos vão em `src/styles/tokens.css`, não soltos nos componentes.
4. Sem backend e sem serviços externos pagos. Evite dependências novas; se precisar de uma, justifique.
5. Os dados salvos em `localStorage` por versões antigas não podem quebrar o site.
6. Não invente conteúdo real (telefones, e-mails de suporte, depoimentos). Use textos claramente marcados como demonstração.
7. Nunca declare um item resolvido sem ter verificado no navegador.

Origem dos IDs: **H** = avaliação heurística recebida (aba "Avaliação Grupo", grau 1 a 4); **A** = avaliação de acessibilidade; **U** = Think Aloud.

## Fase 0 — Preparação e prints "antes"

- `npm install`, `npm run build`, `npm run lint`. Anote o estado inicial.
- Crie `scripts/prints.mjs` (Playwright) que fotografa todas as rotas em 1280×900 e 320×800, incluindo estados: filtros aplicados, busca sem resultados, favoritos vazio e cheio, erros de formulário, avisos e diálogos.
- Salve em `Docs/redesign/antes/` **antes de mudar qualquer código**. Para o painel, defina `localStorage["patas-que-acolhem:sessao"] = "esperanca"`.
- Rode o axe-core em todas as rotas e guarde o resultado inicial.

## Fase 1 — Base visual e acessibilidade global

**Cores e contraste** (A1–A9, H18)
- A1: texto verde de sucesso `#2f6b42` (selos "Disponível" / "Para adoção").
- A2: texto ocre `#7a5418` ("Em processo").
- A3: texto cinza `#5c5c55` ("Adotado", item de saúde ausente).
- A4: texto secundário `#55554f`.
- A5: texto terracota sobre rosa ou areia `#85463a`. Não mude o fundo da página por causa disso.
- A6: rodapé e links sobre o fundo terracota em branco, sem opacidade.
- A7: em `PainelShell.module.css`, a regra `.brand span` apaga o ícone do logotipo. Restrinja-a ao subtítulo.
- A8: borda de campos e controles `#8a887c`.
- A9: status ativo em "Meus animais" com ícone de marcação e borda escura, não só cor.
- H18: conferir também "Cadastro incompleto" e "Tem necessidades especiais". Meta: 4,5:1 para texto e 3:1 para controles.

**Fontes** (A10, A11, H37)
- Corpo em 16 px; informações em no mínimo 14 px, inclusive selos, dicas e contador de favoritos.
- Inclua a fonte Inter no projeto (arquivos locais) ou assuma a fonte do sistema. Documente a escolha.

**Ícones** (A13, A14, H7)
- Coração só para favoritos. Temperamento: rosto. "Quero Ajudar": mão. Necessidades especiais: estetoscópio.
- Porte sempre com a régua; espécie com cão, gato ou pata; sexo com ♂/♀ acompanhado de texto.
- Padronize a pata do logotipo e crie o favicon, se faltar.

**Navegação e semântica** (A16–A19, A25, A26)
- Link "Pular para o conteúdo" / "Pular para os resultados".
- A cada troca de rota: rolar ao topo e focar o título (sem fazer isso ao mudar só os filtros). Ao voltar para a busca, restaurar a posição.
- Título de aba por tela (ex.: "Thor · Patas que Acolhem").
- Um `h1` por tela com o assunto dela; o nome do site deixa de ser `h1`. Corrija a ordem dos níveis.
- Links que abrem nova aba avisam no texto ou no nome acessível, com ícone.
- Respeitar `prefers-reduced-motion`.

## Fase 2 — Início, busca e filtros

- **U1:** o painel de filtros é `sticky` sem altura máxima, e a parte de baixo só aparece no fim da página. Dê `max-height: calc(100vh - espaçamento)` com rolagem própria, ou remova o `sticky`.
- **U2:** o usuário não conseguiu filtrar nem buscar por raça. A busca em `Home.jsx` já compara nome e raça, então reproduza antes. Acrescente um filtro de raça gerado a partir dos dados, trate "SRD", "vira-lata" e "sem raça definida" como equivalentes e mostre a raça no card.
- **U4:** o usuário ficou perdido no início. Adicione uma introdução curta acima da busca explicando o que fazer, sem empurrar os animais para fora da primeira tela.
- **H5:** seleção múltipla em Espécie, Porte, Idade e Temperamento ("Todos" limpa o grupo; parâmetros continuam na URL) e ordenação dos resultados, incluindo "mais próximos".
- **H4:** etiquetas removíveis para todos os filtros ativos; contador no botão "Filtrar animais" no celular; opções múltiplas visualmente diferentes das exclusivas.
- **H6, A15:** faixas com idades: Filhote (até 6 meses), Jovem (6 meses a 2 anos), Adulto (2 a 8 anos), Idoso (8 anos ou mais). Confira com `faixaEtaria` em `data/opcoes.js`.
- **H3, H35:** cidade e raio não podem gerar lista vazia sem explicação. Deixe o usuário escolher a cidade de origem (distâncias fixas de demonstração), rotule como "distância aproximada" e explique o conflito quando houver.
- **A15:** trocar "SRD" por "Sem raça definida", "pets" por "outros animais", remover "(simulada)" do texto solto e usar a explicação de distância aproximada.
- **H38, H39:** sem resultados, mostrar os filtros ativos, sugerir qual relaxar e ter um único "Limpar filtros".
- **H1, H31:** foto do card em proporção 4:3, sem cortar o animal. Prefira `object-fit` com ponto de foco por foto; se ainda cortar, mostre a foto inteira sobre fundo neutro.
- **H36:** atalho no card para o endereço ou o mapa do abrigo, sem poluir o card.
- **A12:** escrever "Macho" ou "Fêmea" no card.
- **H2:** "Carregar mais" (12 por vez), mantendo as notícias alcançáveis.
- **H32, H33:** datas em DD/MM/AAAA e "Ver detalhes" nas publicações, abrindo o texto completo e as fotos.

## Fase 3 — Perfil, abrigos e favoritos

- **H8, A24:** galeria com proporção fixa, imagem ocupando toda a moldura, sem faixa lateral nem salto de layout; nada passa de 320 px.
- **H9, A23:** clicar amplia a foto; setas do teclado trocam, Esc fecha, foco fica preso no diálogo e volta ao botão de origem. Pontos com área de pelo menos 24×24 px.
- **U3:** o usuário sentiu falta de fotos. Use apenas imagens já existentes no repositório; não baixe imagens. Liste no relatório quais animais precisam de mais fotos.
- **H10:** um só selo de status (junto ao nome) e um só botão de favoritar (sobre a foto).
- **H11:** botão "Voltar" ou trilha no perfil do animal e do abrigo, mantendo os filtros. O item "Início" também não deve apagar a busca sem querer.
- **H12:** mensagem do WhatsApp já preenchida com o nome do animal.
- **H13:** pino destacado também por foco e toque; balão fecha com Esc ou clique fora; animais adotados viram links.
- **H34:** nomes visíveis nos marcadores do mapa, sem sobreposição no celular.
- **H14:** setas do carrossel só quando houver rolagem; centralizar quando todos couberem.
- **H15:** empilhar os blocos desiguais do perfil do abrigo.
- **H16:** aviso ao favoritar e remover, com "Desfazer" na remoção.
- **H40:** favoritos vazio com sugestões de animais e atalhos para cães e gatos.
- **H17:** "Quero Ajudar" leva a uma seção de doação, itens e voluntariado, com atalho para "Como ajudar" de cada abrigo.
- **H19:** página "Como funciona a adoção / Dúvidas frequentes" (inclui o significado de "Em processo") e contato de suporte de demonstração no rodapé.

## Fase 4 — Login e painel da instituição

- **H20:** definir senha de demonstração `demo1234`, mostrar "Senha incorreta" no campo e oferecer recuperação. Atualize o texto que diz que qualquer senha funciona.
- **H21:** acesso "Sou uma ONG" no cabeçalho ("Meu painel" se logado), mostrar/ocultar senha e orientação para novos abrigos.
- **H19:** item "Ajuda" no menu do painel (regras de cadastro completo, formatos aceitos, suporte).
- **H22:** formulário e selo usam a mesma regra. Informar o mínimo de 1 foto e 60 caracteres, mostrar o motivo na lista e na edição com link para o campo, e criar o filtro "Incompletos".
- **H23:** idade como número + unidade (dias, semanas, meses, anos), mostrando a faixa resultante. Migre os textos antigos. Hoje "8 semanas" vira "idoso".
- **H24:** clicar na miniatura só visualiza; botão separado "Definir como principal".
- **H25:** saúde e convivência visíveis por padrão; demais opcionais em bloco bem destacado.
- **H26:** máscara e validação de telefone brasileiro.
- **H27, H28:** confirmar antes de descartar ou sair (menu, "Sair", fechar aba) com alterações não salvas; indicar pendências; descartar limpa também os erros.
- **H29, A22:** trocar `window.confirm` por diálogo próprio acessível. Em exclusões com "Desfazer", usar só o "Desfazer". O aviso fica até ser fechado, tem botão de fechar e é anunciado por região `aria-live` que já existe no DOM.
- **H30:** contador de fotos (ex.: "4/4"), listar cada arquivo recusado e o motivo, e mostrar erro quando a gravação falhar.
- **A20, A21:** `required`, `aria-invalid`, `aria-describedby` em todos os formulários; `label` ligado ao campo "Pré-requisitos para adoção" e aos grupos de opções.
- **H32:** o campo de data mostra DD/MM/AAAA também em navegador configurado em inglês.
- **A24:** posts e menu do painel sem estouro nem corte em 320 px.

## Fase 5 — Verificação e relatório

1. `npm run build` e `npm run lint` sem erros.
2. axe-core (WCAG 2.0 a 2.2, A e AA) em todas as rotas, inclusive as novas: zero violações. Lighthouse Acessibilidade nas telas públicas.
3. Testar só com teclado os fluxos: buscar e abrir um animal, favoritar e desfazer, ampliar foto, cadastrar um animal.
4. Conferir 320 px em todas as rotas, sem rolagem horizontal da página.
5. Tirar os prints em `Docs/redesign/depois/`, com os mesmos nomes dos de "antes".
6. Criar `Docs/redesign/REDESIGN.md` com:
   - uma tabela com **todos** os IDs (H1–H40, A1–A26, U1–U4): problema, origem, grau (se houver), status (resolvido / parcial / não resolvido), o que mudou, print antes e print depois;
   - itens duplicados agrupados (ex.: H1 = H31; H18 = A1–A3; H7 = A13; H37 = A10);
   - para cada item parcial ou não resolvido, o motivo;
   - resultados antes e depois do axe-core e do Lighthouse.
7. Registrar também o retorno positivo (usuário achou o site simples e intuitivo; SUS médio 91,25 em 8 respostas) e evitar mudanças que aumentem a complexidade sem necessidade.

No fim, responda com o resumo por status e o que eu preciso revisar manualmente.
