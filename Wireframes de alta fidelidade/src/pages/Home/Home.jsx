import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Baby,
  Calendar,
  ChevronDown,
  Dna,
  MapPin,
  Newspaper,
  RotateCcw,
  Search,
  SlidersHorizontal,
  VenusAndMars,
  X,
} from "lucide-react";
import { PageShell } from "../../components/PageShell/PageShell";
import { Panel } from "../../components/Panel/Panel";
import { AnimalGrid } from "../../components/AnimalGrid/AnimalGrid";
import { FilterChip } from "../../components/FilterChip/FilterChip";
import { Button } from "../../components/Button/Button";
import { SectionTitle } from "../../components/SectionTitle/SectionTitle";
import { PostList } from "../../components/PostList/PostList";
import { IconeEspeciais, IconeEspecie, IconePorte, IconeTemperamento } from "../../components/icones";
import { controlClass } from "../../components/Field/controlClass";
import { FAIXAS_ETARIAS, PORTES, RAIOS_KM, SEXOS, TEMPERAMENTOS, getAbrigoById, getPosts, useDados } from "../../data";
import { ORDENS, etiquetasAtivas, lerFiltros, ordenar, passaFiltros, sugestoesDeAjuste } from "../../data/busca";
import { racaBase } from "../../data/raca";
import { ORIGENS, distanciaAte, nomeCidade } from "../../data/distancias";
import { useOrigem } from "../../hooks/useOrigem";
import { useTitulo } from "../../hooks/useTitulo";
import { guardarBusca } from "../../hooks/ultimaBusca";
import styles from "./Home.module.css";

const FILTROS_AVANCADOS = ["sexo", "criancas", "pets", "especiais"];
const POR_PAGINA = 12;
/** Quantos cards estavam à mostra em cada busca, para restaurar ao voltar. */
const visiveisPorBusca = new Map();

/** Seleção múltipla (caixas): "Todos" limpa o grupo. */
function GrupoMultiplo({ icon: Icon, label, opcoes, valores, onAlternar, onLimpar, todosLabel = "Todos" }) {
  return (
    <fieldset className={styles.grupo}>
      <legend className={styles.grupoLabel}>
        <Icon size={18} aria-hidden="true" /> {label}
        <span className={styles.tipoSelecao}>várias</span>
      </legend>
      <div className={styles.opcoes}>
        <FilterChip selected={!valores.length} onClick={onLimpar}>
          {todosLabel}
        </FilterChip>
        {opcoes.map((op) => (
          <FilterChip key={op.valor} multiplo selected={valores.includes(op.valor)} onClick={() => onAlternar(op.valor)}>
            {op.label}
            {op.detalhe && <span className={styles.detalhe}> ({op.detalhe})</span>}
          </FilterChip>
        ))}
      </div>
    </fieldset>
  );
}

/** Escolha única (marcador redondo). */
function GrupoUnico({ icon: Icon, label, opcoes, valor, onChange, todosLabel = "Todos", children }) {
  return (
    <fieldset className={styles.grupo}>
      <legend className={styles.grupoLabel}>
        <Icon size={18} aria-hidden="true" /> {label}
        <span className={styles.tipoSelecao}>só uma</span>
      </legend>
      <div className={styles.opcoes}>
        <FilterChip exclusivo selected={!valor} onClick={() => onChange("")}>
          {todosLabel}
        </FilterChip>
        {opcoes.map((op) => (
          <FilterChip exclusivo key={op.valor} selected={valor === op.valor} onClick={() => onChange(op.valor)}>
            {op.label}
          </FilterChip>
        ))}
      </div>
      {children}
    </fieldset>
  );
}

const asOpcoes = (lista) => lista.map((v) => ({ valor: v, label: v }));

export function Home() {
  useTitulo("Animais para adoção");
  const dados = useDados();
  const [params, setParams] = useSearchParams();
  const [origem, setOrigem] = useOrigem();
  const f = lerFiltros(params);
  const busca = params.toString();
  const [filtrosAbertos, setFiltrosAbertos] = useState(false);
  const [avancadosAbertos, setAvancadosAbertos] = useState(() => FILTROS_AVANCADOS.some((k) => f[k]));
  const [extra, setExtra] = useState({ busca, total: visiveisPorBusca.get(busca) ?? POR_PAGINA });
  const visiveis = extra.busca === busca ? extra.total : (visiveisPorBusca.get(busca) ?? POR_PAGINA);
  const focarCard = useRef(null);
  const lista = useRef(null);
  const campoBusca = useRef(null);

  // O campo guarda o próprio texto: a URL é atualizada um instante depois, e um campo
  // controlado por ela perderia letras. Só é reescrito quando a mudança vem de fora.
  useEffect(() => {
    const campo = campoBusca.current;
    if (campo && document.activeElement !== campo && campo.value !== f.q) campo.value = f.q;
  }, [f.q]);

  useEffect(() => {
    guardarBusca(busca ? `?${busca}` : "");
  }, [busca]);

  useEffect(() => {
    if (focarCard.current === null) return;
    lista.current?.querySelectorAll("article")[focarCard.current]?.querySelector("a[data-ver-mais]")?.focus();
    focarCard.current = null;
  }, [visiveis]);

  function alterar(mudanca) {
    setParams(
      (atual) => {
        const prox = new URLSearchParams(atual);
        mudanca(prox);
        return prox;
      },
      { replace: true, preventScrollReset: true },
    );
  }

  const setFiltro = (chave, valor) =>
    alterar((p) => {
      if (valor) p.set(chave, valor);
      else p.delete(chave);
    });

  const alternar = (chave, valor) =>
    alterar((p) => {
      const atuais = p.getAll(chave);
      p.delete(chave);
      const novos = atuais.includes(valor) ? atuais.filter((v) => v !== valor) : [...atuais, valor];
      novos.forEach((v) => p.append(chave, v));
    });

  const removerEtiqueta = ({ chave, valor }) => (Array.isArray(f[chave]) ? alternar(chave, valor) : setFiltro(chave, ""));

  /** A ordenação é preferência de exibição: "Limpar filtros" não a apaga. */
  const limparFiltros = () => setParams(f.ordem ? {} : params.has("ordem") ? { ordem: params.get("ordem") } : {}, { replace: true });

  const abrigoDe = (animal) => getAbrigoById(dados, animal.abrigoId);
  const filtrar = (filtros) => dados.animais.filter((a) => passaFiltros(a, abrigoDe(a), filtros, origem));
  const ordem = params.get("ordem") ?? "";
  const resultado = ordenar(filtrar(f), ordem, abrigoDe, origem);
  const mostrados = resultado.slice(0, visiveis);
  const restantes = resultado.length - mostrados.length;

  function carregarMais() {
    const total = visiveis + POR_PAGINA;
    visiveisPorBusca.set(busca, total);
    focarCard.current = visiveis;
    setExtra({ busca, total });
  }

  const cidades = [...new Set(dados.abrigos.map((a) => a.cidade))];
  const racas = [...new Set([...dados.animais.filter((a) => a.status !== "adotado").map((a) => racaBase(a.raca)), ...f.raca])].sort(
    (a, b) => a.localeCompare(b, "pt-BR"),
  );
  const etiquetas = etiquetasAtivas(f, dados);
  const qtdFiltros = etiquetas.filter((e) => e.chave !== "q").length;
  const contagem = resultado.length === 1 ? "1 animal encontrado" : `${resultado.length} animais encontrados`;
  const sugestoes = resultado.length === 0 ? sugestoesDeAjuste(f, (filtros) => filtrar(filtros).length) : [];

  // H3: cidade e raio que se contradizem recebem uma explicação própria
  const distanciasDaCidade = f.cidade
    ? dados.abrigos.filter((a) => a.cidade === f.cidade).map((a) => distanciaAte(a, origem))
    : [];
  const maisProximoDaCidade = distanciasDaCidade.every((km) => km !== null) ? Math.min(...distanciasDaCidade) : null;
  const conflitoDistancia =
    f.cidade && f.raio && distanciasDaCidade.length > 0 && maisProximoDaCidade !== null && maisProximoDaCidade > Number(f.raio)
      ? `Os abrigos de ${nomeCidade(f.cidade)} ficam a cerca de ${maisProximoDaCidade} km de ${nomeCidade(origem)} (distância aproximada), fora do limite de ${f.raio} km.`
      : "";

  const etiquetasRemoviveis = etiquetas.length > 0 && (
    <ul className={styles.etiquetas} aria-label="Filtros ativos">
      {etiquetas.map((e) => (
        <li key={`${e.chave}-${e.valor}`}>
          <button type="button" className={styles.tagFiltro} onClick={() => removerEtiqueta(e)}>
            {e.texto}
            <X size={16} aria-hidden="true" />
            <span className="sr-only"> — remover filtro</span>
          </button>
        </li>
      ))}
    </ul>
  );

  return (
    <PageShell pular={{ alvo: "resultados", children: "Pular para os resultados" }}>
      <main id="conteudo" tabIndex={-1} className="container">
        <div className={styles.intro}>
          <h1>Encontre um animal para adotar</h1>
          <p>
            Busque ou use os filtros, abra o perfil em “Ver mais” e fale direto com o abrigo.{" "}
            <Link to="/ajuda">Como funciona a adoção</Link>
          </p>
        </div>

        <div className={styles.layout}>
          <aside className={[styles.filtros, filtrosAbertos ? styles.filtrosAbertos : ""].join(" ")} aria-label="Filtros">
            <button
              type="button"
              className={styles.filtrosToggle}
              aria-expanded={filtrosAbertos}
              onClick={() => setFiltrosAbertos((v) => !v)}
            >
              <SlidersHorizontal size={18} aria-hidden="true" />
              <span>Filtrar animais</span>
              {qtdFiltros > 0 && (
                <span className={styles.contador}>
                  {qtdFiltros}
                  <span className="sr-only"> {qtdFiltros === 1 ? "filtro ativo" : "filtros ativos"}</span>
                </span>
              )}
              <ChevronDown size={18} className={styles.chevron} aria-hidden="true" />
            </button>
            <h2 className={styles.filtrosTitulo}>
              <SlidersHorizontal size={18} aria-hidden="true" /> Filtrar animais
            </h2>

            <div className={styles.filtrosCorpo}>
              <GrupoMultiplo
                icon={IconeEspecie}
                label="Espécie"
                opcoes={[
                  { valor: "Cachorro", label: "Cães" },
                  { valor: "Gato", label: "Gatos" },
                ]}
                valores={f.especie}
                onAlternar={(v) => alternar("especie", v)}
                onLimpar={() => setFiltro("especie", "")}
              />
              <GrupoMultiplo
                icon={Dna}
                label="Raça"
                todosLabel="Todas"
                opcoes={asOpcoes(racas)}
                valores={f.raca}
                onAlternar={(v) => alternar("raca", v)}
                onLimpar={() => setFiltro("raca", "")}
              />
              <GrupoMultiplo
                icon={IconePorte}
                label="Porte"
                opcoes={asOpcoes(PORTES)}
                valores={f.porte}
                onAlternar={(v) => alternar("porte", v)}
                onLimpar={() => setFiltro("porte", "")}
              />
              <GrupoMultiplo
                icon={Calendar}
                label="Idade"
                todosLabel="Todas"
                opcoes={FAIXAS_ETARIAS}
                valores={f.idade}
                onAlternar={(v) => alternar("idade", v)}
                onLimpar={() => setFiltro("idade", "")}
              />
              <GrupoMultiplo
                icon={IconeTemperamento}
                label="Temperamento"
                opcoes={asOpcoes(TEMPERAMENTOS)}
                valores={f.temperamento}
                onAlternar={(v) => alternar("temperamento", v)}
                onLimpar={() => setFiltro("temperamento", "")}
              />

              <fieldset className={styles.grupo}>
                <legend className={styles.grupoLabel}>
                  <MapPin size={18} aria-hidden="true" /> Localização
                </legend>
                <label className={styles.rotulo} htmlFor="filtro-origem">
                  Estou em
                </label>
                <select id="filtro-origem" className={controlClass} value={origem} onChange={(e) => setOrigem(e.target.value)}>
                  {ORIGENS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <label className={styles.rotulo} htmlFor="filtro-cidade">
                  Cidade do abrigo
                </label>
                <select
                  id="filtro-cidade"
                  className={controlClass}
                  value={f.cidade}
                  onChange={(e) => setFiltro("cidade", e.target.value)}
                >
                  <option value="">Todas as cidades</option>
                  {cidades.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <div className={[styles.opcoes, styles.raios].join(" ")} role="group" aria-label="Distância máxima aproximada">
                  <FilterChip exclusivo selected={!f.raio} onClick={() => setFiltro("raio", "")}>
                    Qualquer distância
                  </FilterChip>
                  {RAIOS_KM.map((km) => (
                    <FilterChip exclusivo key={km} selected={f.raio === String(km)} onClick={() => setFiltro("raio", String(km))}>
                      Até {km} km
                    </FilterChip>
                  ))}
                </div>
                <p className={styles.dica}>
                  Distância aproximada a partir do centro de {nomeCidade(origem)}. Valores fixos de demonstração.
                </p>
              </fieldset>

              <button
                type="button"
                className={styles.maisFiltros}
                aria-expanded={avancadosAbertos}
                onClick={() => setAvancadosAbertos((v) => !v)}
              >
                {avancadosAbertos ? "Menos filtros" : "Mais filtros"}
                <ChevronDown size={16} className={avancadosAbertos ? styles.chevronAberto : ""} aria-hidden="true" />
              </button>

              {avancadosAbertos && (
                <>
                  <GrupoUnico icon={VenusAndMars} label="Sexo" opcoes={asOpcoes(SEXOS)} valor={f.sexo} onChange={(v) => setFiltro("sexo", v)} />
                  <fieldset className={styles.grupo}>
                    <legend className={styles.grupoLabel}>
                      <Baby size={18} aria-hidden="true" /> Convivência
                      <span className={styles.tipoSelecao}>várias</span>
                    </legend>
                    <div className={styles.opcoes}>
                      <FilterChip multiplo selected={!!f.criancas} onClick={() => setFiltro("criancas", f.criancas ? "" : "1")}>
                        Convive com crianças
                      </FilterChip>
                      <FilterChip multiplo selected={!!f.pets} onClick={() => setFiltro("pets", f.pets ? "" : "1")}>
                        Convive com outros animais
                      </FilterChip>
                    </div>
                  </fieldset>
                  <GrupoUnico
                    icon={IconeEspeciais}
                    label="Necessidades especiais"
                    todosLabel="Indiferente"
                    opcoes={[
                      { valor: "sim", label: "Sim" },
                      { valor: "nao", label: "Não" },
                    ]}
                    valor={f.especiais}
                    onChange={(v) => setFiltro("especiais", v)}
                  />
                </>
              )}

              <Button variant="primary" block className={styles.verResultados} onClick={() => setFiltrosAbertos(false)}>
                Ver {contagem}
              </Button>
            </div>
          </aside>

          <section id="resultados" tabIndex={-1} aria-labelledby="titulo-resultados" className={styles.resultados}>
            <h2 id="titulo-resultados" className="sr-only">
              Resultados
            </h2>
            <div className={styles.busca}>
              <Search size={18} className={styles.buscaIcon} aria-hidden="true" />
              <input
                type="search"
                className={[controlClass, styles.buscaInput].join(" ")}
                placeholder="Nome ou raça (ex.: Thor, vira-lata)"
                aria-label="Buscar por nome ou raça"
                ref={campoBusca}
                defaultValue={f.q}
                onChange={(e) => setFiltro("q", e.target.value)}
              />
            </div>

            <div className={styles.resultadoHeader}>
              <strong aria-live="polite">{contagem}</strong>
              <label className={styles.ordem}>
                Ordenar por
                <select className={controlClass} value={ordem} onChange={(e) => setFiltro("ordem", e.target.value)}>
                  {ORDENS.map((o) => (
                    <option key={o.valor} value={o.valor}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {resultado.length > 0 && etiquetas.length > 0 && (
              <div className={styles.barraFiltros}>
                {etiquetasRemoviveis}
                <button type="button" className={styles.limparLink} onClick={limparFiltros}>
                  <RotateCcw size={16} aria-hidden="true" /> Limpar filtros
                </button>
              </div>
            )}

            {resultado.length === 0 ? (
              <Panel className={styles.vazio}>
                <h3>Nenhum animal encontrado com esses filtros</h3>
                {conflitoDistancia && (
                  <div className={styles.conflito}>
                    <p>{conflitoDistancia}</p>
                    <Button variant="secondary" size="sm" onClick={() => setFiltro("raio", "")}>
                      Remover o limite de distância
                    </Button>
                  </div>
                )}
                {etiquetas.length > 0 && (
                  <>
                    <p>Filtros ativos (toque para remover):</p>
                    {etiquetasRemoviveis}
                  </>
                )}
                {sugestoes.length > 0 && (
                  <>
                    <p>O que ajustar:</p>
                    <ul className={styles.sugestoes}>
                      {sugestoes.map((s) => (
                        <li key={s.chave}>
                          <Button variant="ghost" size="sm" onClick={() => setFiltro(s.chave, "")}>
                            Retirar {s.nome}: {s.total} {s.total === 1 ? "animal" : "animais"}
                          </Button>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
                {etiquetas.length > 0 && (
                  <Button onClick={limparFiltros}>
                    <RotateCcw size={16} aria-hidden="true" /> Limpar filtros
                  </Button>
                )}
              </Panel>
            ) : (
              <div ref={lista}>
                <AnimalGrid animais={mostrados} colunas={2} />
              </div>
            )}

            {restantes > 0 && (
              <div className={styles.carregarMais}>
                <Button variant="secondary" className={styles.carregarBtn} onClick={carregarMais}>
                  Carregar mais ({Math.min(restantes, POR_PAGINA)} de {restantes} restantes)
                </Button>
                <Link to="#noticias" className={styles.irNoticias}>
                  Ir para os resgates e eventos
                </Link>
              </div>
            )}
          </section>
        </div>

        <Panel className={styles.feed} id="noticias">
          <SectionTitle icon={Newspaper} title="Últimos resgates e eventos" subtitle="Novidades de todos os abrigos parceiros" />
          <PostList posts={getPosts(dados).slice(0, 4)} mostrarAbrigo />
        </Panel>
      </main>
    </PageShell>
  );
}
