# Re-design — Patas que Acolhem (IHC, Parte 4)

Re-design do protótipo de alta fidelidade a partir de três avaliações: heurística recebida de outro grupo (**H**, 40 itens), acessibilidade (**A**, 26 itens) e Think Aloud (**U**, 4 problemas). Branch `redesign/parte-4`, a partir do commit `77250fb`.

## Resumo

| Status | Itens |
|---|---|
| Resolvido | 69 |
| Parcial | 1 (U3) |
| Não resolvido | 0 |

"Resolvido" significa que o comportamento foi verificado no navegador com a versão de produção (Edge/Chromium): 43 de 43 verificações automatizadas, axe-core, Lighthouse, 4 de 4 fluxos só por teclado, larguras e prints. **Não** significa que usuários ou leitores de tela confirmaram a melhoria.

## O que já funcionava

No Think Aloud, os usuários acharam o site simples e intuitivo; um deles encontrou com facilidade um animal compatível, e outro comentou que havia "pouco o que testar" no fluxo comum. O **SUS médio foi 91,25** em 8 respostas (mediana 91,25; notas de 82,5 a 97,5), acima do limiar de excelente (80,3). Por isso o re-design manteve a identidade visual, as rotas e o fluxo principal. Os acréscimos que aumentam a interface (filtro de raça, ordenação, introdução, páginas de ajuda) atendem a itens das avaliações. O SUS **não foi reaplicado** depois das mudanças; vale conferir se a nota se mantém.

## Itens duplicados ou sobrepostos

| Grupo | Assunto |
|---|---|
| H1 = H31 | Foto cortada no card |
| H18 = A1–A3 (relacionados a A4, A5) | Contraste de selos e avisos |
| H7 = A13 | Coração com vários significados |
| H37 = A10 | Fontes pequenas |
| H4 ~ H39, H38 | Filtros ativos e busca sem resultados |
| H3 ~ H35, A15 | Distância e localização |
| H6 ~ A15 | Faixas de idade e termos |
| H16 ~ H29 = A22 | Avisos e "Desfazer" |
| H8 ~ A24, H9 ~ A23 | Galeria |
| H17 ~ A15 | Destino do "Quero Ajudar" |
| H22 ~ H25 ~ A20 | Cadastro de animal |

## Tabela completa

Grau de 1 a 4 conforme cada avaliação de origem; o Think Aloud não atribui grau. Os prints são os arquivos de página inteira (ou da janela, nos estados com diálogo ou aviso).

| ID | Problema | Origem | Grau | Status | O que mudou | Print antes | Print depois |
|---|---|---|---|---|---|---|---|
| H1 | Foto do card cortada em moldura de altura fixa | Heurística | 2 | Resolvido | Moldura 4:3 com ponto de foco por foto; as que ainda perderiam parte do animal, e as enviadas pela instituição, aparecem inteiras sobre fundo neutro. | [antes](antes/inicio-1280.jpg) | [depois](depois/inicio-1280.jpg) |
| H2 | Notícias ficam depois de toda a lista de animais | Heurística | 1 | Resolvido | "Carregar mais" (12 por vez) e atalho "Ir para os resgates e eventos". Com os 9 animais de exemplo o botão não aparece; o comportamento foi testado com 15. | [antes](antes/inicio-1280.jpg) | [depois](depois/inicio-1280.jpg) |
| H3 | Cidade e raio se contradizem e zeram a lista sem explicar | Heurística | 2 | Resolvido | Escolha da cidade de origem ("Estou em"), rótulo "distância aproximada" e explicação do conflito com botão para removê-lo. As distâncias são fixas, de demonstração; não há CEP. | [antes](antes/inicio-cidade-e-raio-1280.jpg) | [depois](depois/inicio-cidade-e-raio-1280.jpg) |
| H4 | Filtros ativos sem etiquetas; sem contador no celular; múltipla e única iguais | Heurística | 2 | Resolvido | Etiquetas removíveis para todos os filtros, contador no botão do celular, caixas para seleção múltipla e círculos para escolha única. | [antes](antes/inicio-filtros-abertos-320.jpg) | [depois](depois/inicio-filtros-abertos-320.jpg) |
| H5 | Só uma opção por grupo e sem ordenação | Heurística | 2 | Resolvido | Seleção múltipla em espécie, raça, porte, idade e temperamento (na URL) e ordenação, incluindo "Mais próximos". | [antes](antes/inicio-filtros-aplicados-1280.jpg) | [depois](depois/inicio-filtros-aplicados-1280.jpg) |
| H6 | Faixas de idade sem as idades | Heurística | 1 | Resolvido | Idades escritas em cada opção, com os mesmos limites do cálculo. Aos 6 meses exatos o animal conta como Jovem. | [antes](antes/inicio-1280.jpg) | [depois](depois/inicio-1280.jpg) |
| H7 | Coração usado no temperamento e nos favoritos | Heurística | 1 | Resolvido | Temperamento usa um rosto; o coração ficou só nos favoritos. | [antes](antes/inicio-1280.jpg) | [depois](depois/inicio-1280.jpg) |
| H8 | Galeria muda de tamanho e deixa faixa colorida | Heurística | 2 | Resolvido | Quadro 1:1 fixo, com a imagem preenchendo 100%; mesmo tamanho medido em todas as fotos testadas. | [antes](antes/animal-varias-fotos-1280.jpg) | [depois](depois/animal-varias-fotos-1280.jpg) |
| H9 | Não dá para ampliar nem usar o teclado | Heurística | 2 | Resolvido | Clique ou Enter amplia; setas trocam, Esc fecha, foco preso no diálogo e devolvido ao botão. | [antes](antes/animal-foto-ampliada-1280.jpg) | [depois](depois/animal-foto-ampliada-1280.jpg) |
| H10 | Selo de status e botão de favoritar duplicados | Heurística | 1 | Resolvido | Um selo (junto ao nome) e um botão (sobre a foto). | [antes](antes/animal-1280.jpg) | [depois](depois/animal-1280.jpg) |
| H11 | Sem "Voltar"; "Início" apaga os filtros | Heurística | 2 | Resolvido | "Voltar" e trilha nos perfis; "Início" e o logotipo retornam à última busca. | [antes](antes/animal-1280.jpg) | [depois](depois/animal-1280.jpg) |
| H12 | WhatsApp abre sem contexto e sem avisar que é externo | Heurística | 2 | Resolvido | Mensagem preenchida com o nome do animal e ícone de link externo. | [antes](antes/animal-1280.jpg) | [depois](depois/animal-1280.jpg) |
| H13 | Mapa só reage ao mouse; balão não fecha; adotados sem link | Heurística | 2 | Resolvido | Pino destacado por foco e toque; balão fecha com Esc, botão ou clique fora; adotados viraram links. | [antes](antes/abrigos-1280.jpg) | [depois](depois/abrigos-1280.jpg) |
| H14 | Setas do carrossel sem ter o que rolar | Heurística | 1 | Resolvido | Setas só quando há rolagem; cards centralizados quando todos cabem. | [antes](antes/abrigo-1280.jpg) | [depois](depois/abrigo-1280.jpg) |
| H15 | Blocos lado a lado com grandes vazios | Heurística | 1 | Resolvido | Blocos empilhados. | [antes](antes/abrigo-1280.jpg) | [depois](depois/abrigo-1280.jpg) |
| H16 | Favoritar e remover sem aviso nem desfazer | Heurística | 2 | Resolvido | Aviso nas duas ações; a remoção tem "Desfazer", que devolve o item à mesma posição. | [antes](antes/favorito-aviso-1280.jpg) | [depois](depois/favorito-aviso-1280.jpg) |
| H17 | "Quero Ajudar" só abre a lista de abrigos | Heurística | 2 | Resolvido | Nova página com doação, itens e voluntariado, com atalho para "Como ajudar" de cada abrigo. | tela nova | [depois](depois/como-ajudar-1280.jpg) |
| H18 | Selos e alertas com contraste baixo | Heurística | 2 | Resolvido | Cores de texto escurecidas, incluindo "Cadastro incompleto" e "necessidades especiais". | [antes](antes/inicio-1280.jpg) | [depois](depois/inicio-1280.jpg) |
| H19 | Sem suporte, dúvidas frequentes ou ajuda no painel | Heurística | 2 | Resolvido | Página "Como funciona a adoção / Dúvidas frequentes", Ajuda no painel e suporte no rodapé (contato fictício, marcado como demonstração). | tela nova | [depois](depois/ajuda-1280.jpg) |
| H20 | Sem mensagem de senha incorreta | Heurística | 2 | Resolvido | Senha de demonstração demo1234, "Senha incorreta" no campo e recuperação simulada (nenhum e-mail é enviado). | [antes](antes/login-senha-incorreta-1280.jpg) | [depois](depois/login-senha-incorreta-1280.jpg) |
| H21 | Acesso das ONGs escondido; sem mostrar senha nem orientação | Heurística | 2 | Resolvido | "Sou uma ONG" / "Meu painel" no cabeçalho, "Mostrar senha" e orientação para novos abrigos. | [antes](antes/login-erros-1280.jpg) | [depois](depois/login-erros-1280.jpg) |
| H22 | "Cadastro incompleto" contradiz o formulário | Heurística | 2 | Resolvido | Regra única: 1 foto e 60 caracteres agora são obrigatórios; o motivo aparece na lista, na edição (com atalho ao campo) e há o filtro "Incompletos". | [antes](antes/painel-cadastro-erros-1280.jpg) | [depois](depois/painel-cadastro-erros-1280.jpg) |
| H23 | Idade em texto livre: "8 semanas" virava idoso | Heurística | 3 | Resolvido | Número + unidade, com a faixa mostrada na hora; textos antigos são convertidos ao carregar. | [antes](antes/painel-cadastro-idade-semanas-1280.jpg) | [depois](depois/painel-cadastro-idade-semanas-1280.jpg) |
| H24 | Ver uma foto e torná-la principal são a mesma ação | Heurística | 2 | Resolvido | A miniatura só visualiza; botão "Definir como principal". Reordenar arrastando (sugestão opcional) não foi feito. | [antes](antes/painel-editar-1280.jpg) | [depois](depois/painel-editar-1280.jpg) |
| H25 | Campos importantes escondidos no bloco opcional | Heurística | 2 | Resolvido | Saúde e convivência sempre visíveis; raça e temperamento em bloco com fundo, borda e seta. | [antes](antes/painel-cadastro-1280.jpg) | [depois](depois/painel-cadastro-1280.jpg) |
| H26 | Telefone aceita qualquer texto | Heurística | 3 | Resolvido | Máscara e validação de telefone brasileiro. | [antes](antes/painel-pagina-erros-1280.jpg) | [depois](depois/painel-pagina-erros-1280.jpg) |
| H27 | Descartar ou sair perde tudo sem confirmar | Heurística | 2 | Resolvido | Confirmação ao sair pelo menu, "Sair", voltar do navegador e fechar a aba (neste caso, o aviso é o do próprio navegador); indicação de alterações pendentes. | [antes](antes/painel-dialogo-descartar-1280.jpg) | [depois](depois/painel-dialogo-descartar-1280.jpg) |
| H28 | Descartar mantém os erros na tela | Heurística | 1 | Resolvido | Descartar restaura os valores e limpa erros e destaques. | [antes](antes/painel-pagina-1280.jpg) | [depois](depois/painel-pagina-1280.jpg) |
| H29 | Janelas do navegador, confirmação dupla e aviso que some | Heurística | 2 | Resolvido | Diálogo próprio acessível; exclusões só com "Desfazer"; aviso permanece até ser fechado. | [antes](antes/painel-dialogo-excluir-1280.jpg) | [depois](depois/painel-dialogo-excluir-1280.jpg) |
| H30 | Limite de fotos e falhas de gravação sem explicação | Heurística | 2 | Resolvido | Contador de fotos, lista de arquivos recusados com motivo e erro visível quando a gravação falha. | [antes](antes/painel-posts-1280.jpg) | [depois](depois/painel-posts-1280.jpg) |
| H31 | Corte das fotos no card (mesmo problema do H1) | Heurística | 3 | Resolvido | Ver H1. | [antes](antes/inicio-1280.jpg) | [depois](depois/inicio-1280.jpg) |
| H32 | Datas sem o ano | Heurística | 1 | Resolvido | DD/MM/AAAA no feed e no painel; o campo de data mantém o formato em navegador em inglês (perdeu o calendário nativo). | [antes](antes/painel-posts-1280.jpg) | [depois](depois/painel-posts-1280.jpg) |
| H33 | Publicações sem indicação de mais detalhes | Heurística | 2 | Resolvido | "Ver detalhes" abre texto completo e fotos (as publicações de exemplo não têm fotos). | tela nova | [depois](depois/publicacao-detalhes-1280.jpg) |
| H34 | Marcadores do mapa sem identificação | Heurística | 1 | Resolvido | Nome sempre visível; sem sobreposição em 320, 861 e 1280 px com os 3 abrigos atuais. | [antes](antes/abrigos-320.jpg) | [depois](depois/abrigos-320.jpg) |
| H35 | Distância "simulada" confunde | Heurística | 1 | Resolvido | "Distância aproximada", cidade de origem escolhida pelo usuário e aviso de que são valores de demonstração. | [antes](antes/abrigos-1280.jpg) | [depois](depois/abrigos-1280.jpg) |
| H36 | Card sem endereço do abrigo | Heurística | 1 | Resolvido | O nome do abrigo no card é um atalho para o endereço e o mapa. | [antes](antes/inicio-320.jpg) | [depois](depois/inicio-320.jpg) |
| H37 | Textos secundários pequenos | Heurística | 2 | Resolvido | Corpo em 16 px e mínimo de 14 px. | [antes](antes/inicio-320.jpg) | [depois](depois/inicio-320.jpg) |
| H38 | Busca vazia sem dizer o que ajustar | Heurística | 2 | Resolvido | Mostra os filtros ativos e quantos animais voltam ao retirar cada critério. | [antes](antes/inicio-sem-resultados-1280.jpg) | [depois](depois/inicio-sem-resultados-1280.jpg) |
| H39 | Dois "Limpar filtros" iguais | Heurística | 1 | Resolvido | Existe um só controle por vez. | [antes](antes/inicio-sem-resultados-1280.jpg) | [depois](depois/inicio-sem-resultados-1280.jpg) |
| H40 | Favoritos vazio sem sugestões | Heurística | 2 | Resolvido | Sugestões de animais e atalhos para cães e gatos. | [antes](antes/favoritos-vazio-1280.jpg) | [depois](depois/favoritos-vazio-1280.jpg) |
| A1 | Verde de "Disponível" com 3,41:1 | Acessibilidade | 3 | Resolvido | Texto #2f6b42. | [antes](antes/inicio-1280.jpg) | [depois](depois/inicio-1280.jpg) |
| A2 | Ocre de "Em processo" com 2,69:1 | Acessibilidade | 3 | Resolvido | Texto #7a5418. | [antes](antes/animal-em-processo-1280.jpg) | [depois](depois/animal-em-processo-1280.jpg) |
| A3 | Cinza de "Adotado" e saúde ausente com 3,70:1 | Acessibilidade | 2 | Resolvido | Texto #5c5c55. | [antes](antes/animal-adotado-1280.jpg) | [depois](depois/animal-adotado-1280.jpg) |
| A4 | Texto secundário sobre areia com 4,30:1 | Acessibilidade | 2 | Resolvido | Texto #55554f. | [antes](antes/abrigo-1280.jpg) | [depois](depois/abrigo-1280.jpg) |
| A5 | Terracota sobre rosa/areia com 4,29:1 | Acessibilidade | 2 | Resolvido | Texto #85463a; fundo da página mantido. | [antes](antes/painel-cadastro-1280.jpg) | [depois](depois/painel-cadastro-1280.jpg) |
| A6 | Rodapé rosa claro sobre terracota | Acessibilidade | 2 | Resolvido | Texto branco sem opacidade. | [antes](antes/animal-1280.jpg) | [depois](depois/animal-1280.jpg) |
| A7 | Ícone do logotipo do painel quase invisível | Acessibilidade | 2 | Resolvido | Regra CSS restrita ao subtítulo. | [antes](antes/painel-1280.jpg) | [depois](depois/painel-1280.jpg) |
| A8 | Bordas de controles com 1,30:1 | Acessibilidade | 2 | Resolvido | Borda #8a887c. | [antes](antes/painel-pagina-1280.jpg) | [depois](depois/painel-pagina-1280.jpg) |
| A9 | Status ativo distinguido quase só por cor | Acessibilidade | 3 | Resolvido | Ícone de marcação e borda escura. | [antes](antes/painel-animais-1280.jpg) | [depois](depois/painel-animais-1280.jpg) |
| A10 | Muito texto em 11 a 13 px | Acessibilidade | 2 | Resolvido | Corpo em 16 px e mínimo de 14 px, medido em todas as rotas. | [antes](antes/inicio-1280.jpg) | [depois](depois/inicio-1280.jpg) |
| A11 | Inter declarada mas não carregada | Acessibilidade | 1 | Resolvido | Assumida a fonte do sistema (decisão documentada abaixo). | [antes](antes/inicio-1280.jpg) | [depois](depois/inicio-1280.jpg) |
| A12 | Sexo no card só por ícone | Acessibilidade | 3 | Resolvido | "Macho" ou "Fêmea" por extenso. | [antes](antes/inicio-1280.jpg) | [depois](depois/inicio-1280.jpg) |
| A13 | Coração com vários significados | Acessibilidade | 2 | Resolvido | Coração só em favoritos; rosto, mão e estetoscópio nos demais. | [antes](antes/animal-1280.jpg) | [depois](depois/animal-1280.jpg) |
| A14 | Ícones diferentes para o mesmo conceito | Acessibilidade | 1 | Resolvido | Porte sempre com régua; espécie com cão, gato ou pata; sexo com ♂/♀ e texto. | [antes](antes/animal-1280.jpg) | [depois](depois/animal-1280.jpg) |
| A15 | "SRD", "pets", "(simulada)" e faixas sem idade | Acessibilidade | 2 | Resolvido | "Sem raça definida", "outros animais", distância aproximada, faixas com idades e destino próprio para "Quero Ajudar". | [antes](antes/inicio-1280.jpg) | [depois](depois/inicio-1280.jpg) |
| A16 | Sem atalho para o conteúdo | Acessibilidade | 2 | Resolvido | "Pular para os resultados" / "Pular para o conteúdo"; a busca fica a 1 Tab do atalho. | [antes](antes/inicio-1280.jpg) | [depois](depois/inicio-1280.jpg) |
| A17 | Foco e rolagem perdidos ao trocar de tela | Acessibilidade | 3 | Resolvido | Topo e foco no título a cada rota; filtros não movem a tela; a busca restaura a rolagem. | [antes](antes/animal-1280.jpg) | [depois](depois/animal-1280.jpg) |
| A18 | Mesmo título de aba em todas as telas | Acessibilidade | 2 | Resolvido | Título próprio por tela (não aparece em print). | [antes](antes/animal-1280.jpg) | [depois](depois/animal-1280.jpg) |
| A19 | Painel sem h1; nas públicas o h1 era o site | Acessibilidade | 2 | Resolvido | Um h1 por tela com o assunto. | [antes](antes/painel-1280.jpg) | [depois](depois/painel-1280.jpg) |
| A20 | Erros não ligados aos campos | Acessibilidade | 3 | Resolvido | required, aria-invalid e aria-describedby; grupos com legenda. | [antes](antes/painel-cadastro-erros-1280.jpg) | [depois](depois/painel-cadastro-erros-1280.jpg) |
| A21 | "Pré-requisitos" sem rótulo | Acessibilidade | 3 | Resolvido | label ligado ao campo. | [antes](antes/painel-pagina-1280.jpg) | [depois](depois/painel-pagina-1280.jpg) |
| A22 | Aviso com "Desfazer" some em 5 s | Acessibilidade | 3 | Resolvido | Fica até ser fechado ou substituído por outro, tem botão de fechar e usa região aria-live permanente. | [antes](antes/painel-aviso-status-1280.jpg) | [depois](depois/painel-aviso-status-1280.jpg) |
| A23 | Pontos da galeria com 9×9 px | Acessibilidade | 2 | Resolvido | Área de 28×28 px. | [antes](antes/animal-varias-fotos-320.jpg) | [depois](depois/animal-varias-fotos-320.jpg) |
| A24 | Estouro em 320 px | Acessibilidade | 2 | Resolvido | Nenhuma das 18 rotas passa de 320 px (antes: perfil com 328 px nesta medição). | [antes](antes/animal-320.jpg) | [depois](depois/animal-320.jpg) |
| A25 | Nova aba sem aviso | Acessibilidade | 1 | Resolvido | Ícone e texto ou nome acessível "abre em nova aba". | [antes](antes/abrigo-1280.jpg) | [depois](depois/abrigo-1280.jpg) |
| A26 | Rolagem suave ignora menos movimento | Acessibilidade | 1 | Resolvido | Respeita prefers-reduced-motion (não aparece em print). | [antes](antes/inicio-1280.jpg) | [depois](depois/inicio-1280.jpg) |
| U1 | Parte de baixo dos filtros só aparece no fim da página | Think Aloud | — | Resolvido | Painel com altura máxima e rolagem própria. | [antes](antes/inicio-filtros-rolagem-1280.jpg) | [depois](depois/inicio-filtros-rolagem-1280.jpg) |
| U2 | Não conseguiu filtrar nem buscar por raça | Think Aloud | — | Resolvido | Reproduzido em parte: a busca já comparava a raça, mas os sinônimos não se equivaliam. Agora há filtro de raça gerado dos dados, SRD = vira-lata = sem raça definida, e a raça aparece no card. | [antes](antes/inicio-busca-raca-1280.jpg) | [depois](depois/inicio-busca-raca-1280.jpg) |
| U3 | Faltaram fotos dos animais | Think Aloud | — | Parcial | Todas as 13 imagens do repositório já estavam em uso. A galeria e a ampliação melhoram o uso delas, mas 7 animais continuam com uma só foto. | [antes](antes/animal-varias-fotos-1280.jpg) | [depois](depois/animal-varias-fotos-1280.jpg) |
| U4 | Ficou perdido no início | Think Aloud | — | Resolvido | Introdução curta acima da busca; o primeiro card continua na primeira tela (a 310 px em 1280×900 e a 556 px em 320×800). Falta confirmar com usuários. | [antes](antes/inicio-320.jpg) | [depois](depois/inicio-320.jpg) |

## Itens parciais ou não resolvidos

- **U3 (fotos):** só foi permitido usar imagens que já estavam no repositório. Precisam de mais fotos: **Thor, Luna, Mia, Nina, Mel, Gaia e Pit** (1 cada). Bento e Toby têm 3. Recomendação: 3 ou mais por animal (corpo inteiro, rosto e interação com pessoas).

## Discussão com prints

### Cores, fontes e leitura (A1–A11, H18, H37)

Poucas combinações de cor geravam quase todas as falhas de contraste. Criar variantes de cor só para texto, em `tokens.css`, preservou a identidade terracota, areia e sage. Aumentar as fontes alargou alguns blocos, o que exigiu ajustes de reflow.

| Antes | Depois |
|---|---|
| <img src="antes/animal-em-processo-1280.jpg" width="420" alt="Antes: Cores, fontes e leitura (A1–A11, H18, H37)"> | <img src="depois/animal-em-processo-1280.jpg" width="420" alt="Depois: Cores, fontes e leitura (A1–A11, H18, H37)"> |

### Card de animal (H1, H31, H36, A12, U2)

A foto é a principal informação do card. A moldura 4:3 com foco por foto reduz o corte; quando não basta, a foto aparece inteira. Em troca, algumas ficam com faixas neutras. O card ganhou raça e sexo por extenso, por isso ficou um pouco mais alto.

| Antes | Depois |
|---|---|
| <img src="antes/inicio-1280.jpg" width="420" alt="Antes: Card de animal (H1, H31, H36, A12, U2)"> | <img src="depois/inicio-1280.jpg" width="420" alt="Depois: Card de animal (H1, H31, H36, A12, U2)"> |

### Filtros fixos (U1)

O painel continua fixo, o que ajuda a refinar a busca, mas agora rola por dentro. Remover o `sticky` também resolveria, com mais rolagem para o usuário.

| Antes | Depois |
|---|---|
| <img src="antes/inicio-filtros-rolagem-1280.jpg" width="420" alt="Antes: Filtros fixos (U1)"> | <img src="depois/inicio-filtros-rolagem-1280.jpg" width="420" alt="Depois: Filtros fixos (U1)"> |

### Busca sem resultados (H3, H38, H39)

Em vez de só informar que não há animais, a tela explica o conflito, mostra os filtros ativos e diz quantos animais voltam ao retirar cada um.

| Antes | Depois |
|---|---|
| <img src="antes/inicio-cidade-e-raio-1280.jpg" width="420" alt="Antes: Busca sem resultados (H3, H38, H39)"> | <img src="depois/inicio-cidade-e-raio-1280.jpg" width="420" alt="Depois: Busca sem resultados (H3, H38, H39)"> |

### Perfil do animal (H8–H12, A23, A24)

O quadro de proporção fixa elimina o salto de layout. O recorte 1:1 corta bordas de fotos verticais; a foto inteira está a um clique. Status e favorito deixaram de se repetir.

| Antes | Depois |
|---|---|
| <img src="antes/animal-1280.jpg" width="420" alt="Antes: Perfil do animal (H8–H12, A23, A24)"> | <img src="depois/animal-1280.jpg" width="420" alt="Depois: Perfil do animal (H8–H12, A23, A24)"> |

### Cadastro de animal (H22–H25, A20)

Tornar foto e descrição mínima obrigatórias acaba com a contradição do selo, ao custo de não permitir mais salvar um rascunho incompleto. Se o abrigo precisar de rascunhos, a alternativa é voltar a só sinalizar.

| Antes | Depois |
|---|---|
| <img src="antes/painel-cadastro-erros-1280.jpg" width="420" alt="Antes: Cadastro de animal (H22–H25, A20)"> | <img src="depois/painel-cadastro-erros-1280.jpg" width="420" alt="Depois: Cadastro de animal (H22–H25, A20)"> |

### Confirmações e avisos (H29, A22)

Antes a exclusão abria a janela do navegador, que não aparece em print: o texto dela está em `antes/relatorio-prints.json`. Agora exclui direto e oferece "Desfazer" sem limite de tempo.

| Antes | Depois |
|---|---|
| <img src="antes/painel-dialogo-excluir-1280.jpg" width="420" alt="Antes: Confirmações e avisos (H29, A22)"> | <img src="depois/painel-dialogo-excluir-1280.jpg" width="420" alt="Depois: Confirmações e avisos (H29, A22)"> |

### Mapa dos abrigos (H13, H34)

Nomes fixos facilitam ligar o mapa à lista. Com muitos abrigos próximos, os rótulos precisariam de outra solução, como agrupamento.

| Antes | Depois |
|---|---|
| <img src="antes/abrigos-320.jpg" width="420" alt="Antes: Mapa dos abrigos (H13, H34)"> | <img src="depois/abrigos-320.jpg" width="420" alt="Depois: Mapa dos abrigos (H13, H34)"> |

## Resultados: axe-core antes e depois

axe-core 4.14.1, WCAG 2.0 a 2.2 (A e AA) e boas práticas, 1280×900. Números são ocorrências somadas. Antes: 15 telas; depois: 18 (3 novas). O relatório de acessibilidade original citava 104 ocorrências de contraste em 13 telas; esta medição inicial avaliou mais telas e estados, por isso o número é outro.

| Regra | Antes | Depois |
|---|---|---|
| color-contrast | 116 | 0 |
| heading-order (boa prática) | 1 | 0 |
| label | 1 | 0 |
| page-has-heading-one (boa prática) | 6 | 0 |
| target-size | 3 | 0 |

Também sem violações WCAG A/AA em 10 estados abertos (diálogos, erros, avisos, balão do mapa e filtros).

## Resultados: Lighthouse (Acessibilidade)

Lighthouse 13.6.0. A medição inicial usou o servidor de desenvolvimento e a final, o build de produção.

| Tela | Antes | Depois |
|---|---|---|
| Início | 94 | 100 |
| Perfil do animal | 96 | 100 |
| Abrigos | 96 | 100 |
| Página do abrigo | 95 | 100 |
| Favoritos (vazio) | 94 | 100 |
| Login | 95 | 100 |
| Quero ajudar | tela nova | 100 |
| Como funciona a adoção | tela nova | 100 |

## Decisões

- **Fonte:** fonte do sistema (A11). Não há arquivo para baixar nem dependência nova; a aparência varia um pouco entre sistemas, mas agora de forma declarada.
- **Roteador:** passou a `createBrowserRouter`, com as mesmas rotas, para permitir a confirmação ao sair de formulários. A troca fez o campo de busca perder letras na digitação rápida; o teste de teclado detectou e o campo foi corrigido.
- **Dependências:** só de desenvolvimento, `playwright` e `@axe-core/playwright`, para prints e verificações. O Lighthouse roda via `npx`. Nada novo vai para o site.
- **Dados antigos:** o `localStorage` é adaptado ao carregar, sem apagar nada; testado com dados antigos, incompletos e corrompidos.
- **Conteúdo de demonstração:** senha `demo1234`, `suporte@exemplo.org`, distâncias e os textos de "Como funciona a adoção" são fictícios.

## Limitações conhecidas

- Não testado com leitor de tela (NVDA, VoiceOver, TalkBack), Firefox, Safari nem celular físico.
- O aviso com "Desfazer" fica no fim da ordem de tabulação: se o botão que o gerou continua na tela, chegar nele por Tab pode exigir muitos toques. Ele não expira, e quando o item some o foco vai direto para "Desfazer".
- O link do WhatsApp foi conferido pelo endereço gerado, sem abrir o aplicativo.
- No servidor de desenvolvimento (`npm run dev`), os primeiros cliques em filtros podem demorar alguns segundos; no build de produção a tela atualizou em 12 a 70 ms.
- Os testes automatizados tiveram instabilidade: em uma rodada completa, H25 e H27 falharam; passaram em 5 repetições isoladas e na rodada completa seguinte. No H25 o teste não esperava a tela (corrigido); a causa no H27 (um clique que esperou 30 s) não foi identificada, então vale conferir à mão.
- As páginas "antes" não têm print das janelas nativas do navegador (limitação da captura).

## Como reproduzir

```bash
cd "Wireframes de alta fidelidade"
npm install
npm run build
npm run preview -- --port 4173          # deixe rodando
# em outro terminal:
BASE=http://localhost:4173 node scripts/prints.mjs depois
BASE=http://localhost:4173 node scripts/axe.mjs depois
BASE=http://localhost:4173 node scripts/lighthouse.mjs depois
BASE=http://localhost:4173 node scripts/teclado.mjs
BASE=http://localhost:4173 node scripts/verificar.mjs   # mais de 10 minutos
```

No PowerShell, defina antes `$env:BASE = "http://localhost:4173"`. Os scripts usam o Edge instalado (`CANAL=chrome` ou `CANAL=chromium` para trocar). Resultados em [depois/](depois): `axe.json`, `lighthouse.json`, `teclado.json`, `verificacoes.json` e `relatorio-prints.json`.
