import { useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ImagePlus, Save, Star, Trash2, TriangleAlert } from "lucide-react";
import { PainelShell } from "../../components/PainelShell/PainelShell";
import { PainelCabecalho } from "../../components/PainelShell/PainelCabecalho";
import { Button } from "../../components/Button/Button";
import { Field } from "../../components/Field/Field";
import { controlClass } from "../../components/Field/controlClass";
import { FilterChip } from "../../components/FilterChip/FilterChip";
import {
  ESPECIES,
  FAIXAS_ETARIAS,
  PORTES,
  SEXOS,
  STATUS_LABEL,
  TEMPERAMENTOS,
  UNIDADES_IDADE,
  faixaEtaria,
  getAnimalById,
  salvarAnimal,
  separarIdade,
  textoDaIdade,
  useDados,
} from "../../data";
import {
  FORMATOS_FOTO,
  MAX_DESCRICAO,
  MAX_FOTOS_ANIMAL,
  MAX_MB,
  MIN_DESCRICAO,
  MIN_FOTOS,
  pendencias,
} from "../../data/regras";
import { processarFotos } from "../../utils/imagem";
import { avisar } from "../../hooks/avisos";
import { useAlteracoesNaoSalvas } from "../../hooks/useAlteracoesNaoSalvas";
import { useTitulo } from "../../hooks/useTitulo";
import styles from "./PainelCadastro.module.css";

const VAZIO = {
  nome: "",
  especie: "",
  porte: "",
  idade: "",
  idadeValor: "",
  idadeUnidade: "",
  sexo: "",
  descricao: "",
  status: "disponivel",
  fotos: [],
  raca: "",
  temperamento: "",
  vacinado: false,
  castrado: false,
  compativelCriancas: false,
  compativelPets: false,
  necessidadesEspeciais: false,
};

function valoresIniciais(animal) {
  if (!animal) return VAZIO;
  const partes = animal.idadeUnidade ? null : separarIdade(animal.idade);
  return {
    ...VAZIO,
    ...animal,
    fotos: animal.fotos ?? [],
    idadeValor: String(animal.idadeValor ?? partes?.valor ?? ""),
    idadeUnidade: animal.idadeUnidade ?? partes?.unidade ?? "",
  };
}

function validar(form) {
  const e = {};
  // a ordem das chaves segue a ordem da tela: o foco vai para o primeiro erro
  const faltas = Object.fromEntries(pendencias(form).map((p) => [p.campo, p.texto]));
  if (faltas.fotos) e.fotos = `Adicione pelo menos ${MIN_FOTOS} foto.`;
  if (!form.nome.trim()) e.nome = "Dê um nome ao animal.";
  if (!form.especie) e.especie = "Escolha a espécie.";
  if (!form.porte) e.porte = "Escolha o porte.";
  if (!/^\d+$/.test(String(form.idadeValor).trim()) || Number(form.idadeValor) < 1)
    e.idade = "Informe a idade em número inteiro, a partir de 1.";
  if (!form.idadeUnidade) e.idadeUnidade = "Escolha a unidade da idade.";
  if (!form.sexo) e.sexo = "Escolha o sexo.";
  if (faltas.descricao) {
    const faltam = MIN_DESCRICAO - form.descricao.trim().length;
    e.descricao = `A descrição precisa de pelo menos ${MIN_DESCRICAO} caracteres (faltam ${faltam}).`;
  }
  return e;
}

/** Primeira frase da descrição, usada como resumo no card da busca. */
function gerarResumo(descricao) {
  const texto = descricao.trim().replace(/\s+/g, " ");
  const frase = texto.match(/^.{20,160}?[.!?](\s|$)/)?.[0] ?? texto.slice(0, 140);
  return frase.trim();
}

function irParaCampo(id) {
  const campo = document.getElementById(id);
  campo?.focus();
  campo?.scrollIntoView({ block: "center" });
}

function Formulario({ abrigo, animal }) {
  useTitulo(animal ? `Editar ${animal.nome}` : "Cadastrar animal");
  const navigate = useNavigate();
  const inputFotos = useRef(null);
  const inicial = useMemo(() => valoresIniciais(animal), [animal]);
  const [form, setForm] = useState(inicial);
  const [erros, setErros] = useState({});
  const [recusadas, setRecusadas] = useState([]);
  const [erroSalvar, setErroSalvar] = useState("");
  const [vista, setVista] = useState(0);
  const editando = !!animal;
  const alterado = JSON.stringify(form) !== JSON.stringify(inicial);
  const { liberar } = useAlteracoesNaoSalvas(alterado);
  const idade = textoDaIdade(form.idadeValor, form.idadeUnidade);
  const faixa = FAIXAS_ETARIAS.find((x) => x.valor === faixaEtaria(idade));
  const idadeAntigaIlegivel = editando && animal.idade && !separarIdade(animal.idade) && !animal.idadeUnidade;
  const faltasSalvas = editando ? pendencias(animal) : [];
  const indiceVista = Math.min(vista, Math.max(form.fotos.length - 1, 0));
  const cheio = form.fotos.length >= MAX_FOTOS_ANIMAL;

  function set(campo, valor) {
    setForm((f) => ({ ...f, [campo]: valor }));
    const chave = campo === "idadeValor" ? "idade" : campo;
    if (erros[chave]) setErros((e) => ({ ...e, [chave]: undefined }));
  }

  async function adicionarFotos(arquivos) {
    const { novas, recusadas } = await processarFotos(arquivos, MAX_FOTOS_ANIMAL - form.fotos.length, MAX_FOTOS_ANIMAL);
    setRecusadas(recusadas);
    if (!novas.length) return;
    setForm((f) => ({ ...f, fotos: [...f.fotos, ...novas].slice(0, MAX_FOTOS_ANIMAL) }));
    setErros((e) => ({ ...e, fotos: undefined }));
  }

  function removerFoto(i) {
    set("fotos", form.fotos.filter((_, j) => j !== i));
    setVista(0);
  }

  function definirPrincipal(i) {
    set("fotos", [form.fotos[i], ...form.fotos.filter((_, j) => j !== i)]);
    setVista(0);
  }

  function handleSubmit(ev) {
    ev.preventDefault();
    setErroSalvar("");
    const e = validar(form);
    setErros(e);
    if (Object.keys(e).length) {
      irParaCampo(Object.keys(e)[0]);
      return;
    }
    const salvo = salvarAnimal({
      ...form,
      nome: form.nome.trim(),
      idade,
      idadeValor: Number(form.idadeValor),
      resumo: gerarResumo(form.descricao),
      abrigoId: abrigo.id,
    });
    if (!salvo) {
      setErroSalvar("Não foi possível salvar: o armazenamento do navegador está cheio. Remova algumas fotos e tente de novo.");
      avisar({ mensagem: "Falha ao salvar o cadastro.", erro: true });
      return;
    }
    liberar();
    avisar({ mensagem: editando ? `Alterações em ${salvo.nome} salvas.` : `${salvo.nome} foi cadastrado e já aparece na busca!` });
    navigate("/painel/animais");
  }

  const qtdErros = Object.values(erros).filter(Boolean).length;
  const cancelar = () => navigate("/painel/animais"); // a confirmação vem de useAlteracoesNaoSalvas
  const caixa = (campo, rotulo) => (
    <label>
      <input type="checkbox" checked={!!form[campo]} onChange={(e) => set(campo, e.target.checked)} /> {rotulo}
    </label>
  );

  return (
    <form onSubmit={handleSubmit} noValidate>
      <PainelCabecalho
        titulo={editando ? `Editar ${animal.nome}` : "Cadastrar novo animal"}
        descricao={
          editando ? "Atualize as informações do animal." : "Preencha as informações do animal para que ele possa encontrar um novo lar."
        }
        acao={
          <Button variant="ghost" size="sm" onClick={cancelar}>
            <ArrowLeft size={15} aria-hidden="true" /> Voltar para a lista
          </Button>
        }
      />

      {faltasSalvas.length > 0 && (
        <div className={styles.incompleto}>
          <p>
            <TriangleAlert size={18} aria-hidden="true" /> <strong>Cadastro incompleto.</strong> O que falta:
          </p>
          <ul>
            {faltasSalvas.map((p) => (
              <li key={p.campo}>
                <button type="button" onClick={() => irParaCampo(p.campo)}>
                  {p.texto}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className={styles.obrigatorios}>
        Campos marcados com * são obrigatórios. É preciso pelo menos {MIN_FOTOS} foto e uma descrição com {MIN_DESCRICAO} caracteres.
      </p>

      {qtdErros > 0 && (
        <p className={styles.resumoErros} role="alert">
          {qtdErros === 1 ? "1 campo precisa de correção" : `${qtdErros} campos precisam de correção`} — veja os destaques abaixo.
        </p>
      )}

      <div className={styles.grid}>
        {/* ---------- Fotos ---------- */}
        <fieldset className={styles.fotosCol}>
          <legend className={styles.legenda}>
            Fotos <span aria-hidden="true">*</span>
            <span className={styles.contadorFotos}>
              {form.fotos.length}/{MAX_FOTOS_ANIMAL}
            </span>
          </legend>

          <div className={styles.fotoPrincipal}>
            {form.fotos.length ? (
              <img
                src={form.fotos[indiceVista]}
                alt={`Pré-visualização da foto ${indiceVista + 1}${indiceVista === 0 ? " (principal)" : ""}`}
              />
            ) : (
              <div className={styles.fotoVazia}>
                <ImagePlus size={40} aria-hidden="true" />
                <span>Fotos de boa qualidade atraem mais adotantes. Prefira o animal inteiro e bem enquadrado.</span>
              </div>
            )}
          </div>

          {form.fotos.length > 0 && (
            <>
              <div className={styles.acoesFoto}>
                {indiceVista === 0 ? (
                  <span className={styles.etiquetaPrincipal}>
                    <Star size={16} fill="currentColor" aria-hidden="true" /> Esta é a foto principal
                  </span>
                ) : (
                  <Button variant="secondary" size="sm" onClick={() => definirPrincipal(indiceVista)}>
                    <Star size={16} aria-hidden="true" /> Definir como principal
                  </Button>
                )}
                <Button variant="ghost" size="sm" onClick={() => removerFoto(indiceVista)}>
                  <Trash2 size={16} aria-hidden="true" /> Remover foto {indiceVista + 1}
                </Button>
              </div>
              <ul className={styles.thumbs} aria-label="Fotos enviadas">
                {form.fotos.map((foto, i) => (
                  <li key={`${i}-${foto.slice(-24)}`}>
                    <button
                      type="button"
                      aria-pressed={i === indiceVista}
                      aria-label={i === 0 ? `Principal: ver foto ${i + 1}` : `Ver foto ${i + 1}`}
                      onClick={() => setVista(i)}
                    >
                      <img src={foto} alt="" />
                      {i === 0 && <span className={styles.thumbTag}>Principal</span>}
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}

          <input
            ref={inputFotos}
            type="file"
            accept={Object.keys(FORMATOS_FOTO).join(",")}
            multiple
            hidden
            onChange={(e) => {
              adicionarFotos(e.target.files);
              e.target.value = "";
            }}
          />

          <div
            className={styles.dropzone}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              adicionarFotos(e.dataTransfer.files);
            }}
          >
            <button
              type="button"
              id="fotos"
              className={styles.enviar}
              aria-describedby={[erros.fotos ? "fotos-erro" : "", "fotos-dica"].join(" ").trim()}
              disabled={cheio}
              onClick={() => inputFotos.current?.click()}
            >
              <ImagePlus size={16} aria-hidden="true" /> Enviar fotos
            </button>
            <span id="fotos-dica">
              ou arraste aqui · {Object.values(FORMATOS_FOTO).join(", ")} · até {MAX_MB} MB · de {MIN_FOTOS} a {MAX_FOTOS_ANIMAL} fotos
              {cheio && " · limite atingido: remova uma para enviar outra"}
            </span>
          </div>
          {erros.fotos && (
            <p id="fotos-erro" className={styles.erroFoto}>
              {erros.fotos}
            </p>
          )}
          <div role="alert">
            {recusadas.length > 0 && (
              <div className={styles.recusadas}>
                <strong>{recusadas.length === 1 ? "1 arquivo não foi aceito:" : `${recusadas.length} arquivos não foram aceitos:`}</strong>
                <ul>
                  {recusadas.map((r, i) => (
                    <li key={i}>
                      {r.nome}: {r.motivo}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </fieldset>

        {/* ---------- Campos essenciais ---------- */}
        <div className={styles.campos}>
          <Field label="Nome do animal" htmlFor="nome" required error={erros.nome}>
            <input id="nome" className={controlClass} placeholder="Ex.: Thor" value={form.nome} onChange={(e) => set("nome", e.target.value)} />
          </Field>

          <div className={styles.duas}>
            <Field label="Espécie" htmlFor="especie" required error={erros.especie}>
              <select id="especie" className={controlClass} value={form.especie} onChange={(e) => set("especie", e.target.value)}>
                <option value="">Selecione</option>
                {ESPECIES.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </Field>
            <Field label="Porte" htmlFor="porte" required error={erros.porte}>
              <select id="porte" className={controlClass} value={form.porte} onChange={(e) => set("porte", e.target.value)}>
                <option value="">Selecione</option>
                {PORTES.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </Field>
          </div>

          <div className={styles.duas}>
            <Field
              label="Idade aproximada"
              htmlFor="idade"
              required
              error={erros.idade}
              hint={idadeAntigaIlegivel ? `Valor antigo: “${animal.idade}”. Informe número e unidade.` : undefined}
            >
              <input
                id="idade"
                className={controlClass}
                inputMode="numeric"
                maxLength={3}
                placeholder="Ex.: 8"
                value={form.idadeValor}
                onChange={(e) => set("idadeValor", e.target.value.replace(/\D/g, ""))}
              />
            </Field>
            <Field label="Unidade da idade" htmlFor="idadeUnidade" required error={erros.idadeUnidade}>
              <select
                id="idadeUnidade"
                className={controlClass}
                value={form.idadeUnidade}
                onChange={(e) => set("idadeUnidade", e.target.value)}
              >
                <option value="">Selecione</option>
                {UNIDADES_IDADE.map((u) => (
                  <option key={u.valor} value={u.valor}>
                    {u.valor}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <p className={styles.faixa} role="status">
            {faixa ? (
              <>
                No filtro de idade da busca: <strong>{faixa.label}</strong> ({faixa.detalhe})
              </>
            ) : (
              "Informe número e unidade para ver a faixa usada no filtro da busca."
            )}
          </p>

          <Field label="Sexo" htmlFor="sexo" required error={erros.sexo}>
            <select id="sexo" className={controlClass} value={form.sexo} onChange={(e) => set("sexo", e.target.value)}>
              <option value="">Selecione</option>
              {SEXOS.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </Field>

          <Field
            label="Descrição / Sobre o animal"
            htmlFor="descricao"
            required
            error={erros.descricao}
            hint={`${form.descricao.trim().length} caracteres (mínimo ${MIN_DESCRICAO}, máximo ${MAX_DESCRICAO}) · Dica: escreva como se o animal se apresentasse (“Oi, eu sou...”).`}
          >
            <textarea
              id="descricao"
              className={controlClass}
              maxLength={MAX_DESCRICAO}
              placeholder="Conte a história, a personalidade e os cuidados de que ele precisa."
              value={form.descricao}
              onChange={(e) => set("descricao", e.target.value)}
            />
          </Field>

          <fieldset className={styles.statusGrupo}>
            <legend>
              Status <span aria-hidden="true">*</span>
            </legend>
            <div className={styles.statusOpcoes}>
              {Object.entries(STATUS_LABEL).map(([valor, label]) => (
                <label key={valor} className={[styles.statusOpcao, styles[`st-${valor}`], form.status === valor ? styles.statusMarcado : ""].join(" ")}>
                  <input type="radio" name="status" required value={valor} checked={form.status === valor} onChange={() => set("status", valor)} />
                  <span className={styles.statusDot} aria-hidden="true" />
                  {label}
                </label>
              ))}
            </div>
            <span className={styles.dica}>Você pode mudar o status a qualquer momento direto na lista de animais.</span>
          </fieldset>
        </div>
      </div>

      {/* ---------- Saúde e convivência: visíveis por padrão (H25) ---------- */}
      <section className={styles.saude} aria-labelledby="titulo-saude">
        <h2 id="titulo-saude">Saúde e convivência</h2>
        <p>Estes dados alimentam os filtros da busca. Marque o que se aplica.</p>
        <div className={styles.checks}>
          <fieldset>
            <legend>Saúde</legend>
            {caixa("vacinado", "Vacinado")}
            {caixa("castrado", "Castrado")}
            {caixa("necessidadesEspeciais", "Tem necessidades especiais")}
          </fieldset>
          <fieldset>
            <legend>Convivência</legend>
            {caixa("compativelCriancas", "Convive bem com crianças")}
            {caixa("compativelPets", "Convive bem com outros animais")}
          </fieldset>
        </div>
      </section>

      <details className={styles.opcionais} open={editando || undefined}>
        <summary>
          <span>Mais informações (opcional): raça e temperamento — ajudam o animal a aparecer nos filtros</span>
        </summary>
        <div className={styles.opcionaisCorpo}>
          <Field label="Raça" htmlFor="raca" hint="Deixe em branco se for sem raça definida (vira-lata).">
            <input id="raca" className={controlClass} placeholder="Ex.: Pit Bull" value={form.raca} onChange={(e) => set("raca", e.target.value)} />
          </Field>
          <fieldset className={styles.temperamentos}>
            <legend>Temperamento (escolha um)</legend>
            <div className={styles.chips}>
              {TEMPERAMENTOS.map((t) => (
                <FilterChip exclusivo key={t} selected={form.temperamento === t} onClick={() => set("temperamento", form.temperamento === t ? "" : t)}>
                  {t}
                </FilterChip>
              ))}
            </div>
          </fieldset>
        </div>
      </details>

      {erroSalvar && (
        <p className={styles.resumoErros} role="alert">
          {erroSalvar}
        </p>
      )}

      <div className={styles.rodape}>
        {alterado && <span className={styles.pendente}>Há alterações não salvas</span>}
        <Button variant="secondary" onClick={cancelar}>
          Cancelar
        </Button>
        <Button type="submit">
          <Save size={16} aria-hidden="true" /> {editando ? "Salvar alterações" : "Salvar animal"}
        </Button>
      </div>
    </form>
  );
}

export function PainelCadastro() {
  const { id } = useParams();
  const dados = useDados();

  return (
    <PainelShell>
      {(abrigo) => {
        if (!id) return <Formulario key="novo" abrigo={abrigo} />;
        const animal = getAnimalById(dados, id);
        // só a instituição dona pode editar o cadastro
        if (!animal || animal.abrigoId !== abrigo.id) return <AnimalNaoEncontrado />;
        return <Formulario key={animal.id} abrigo={abrigo} animal={animal} />;
      }}
    </PainelShell>
  );
}

function AnimalNaoEncontrado() {
  return (
    <div style={{ textAlign: "center", padding: "var(--space-10) 0" }}>
      <h1>Animal não encontrado</h1>
      <p>Este cadastro não existe ou pertence a outra instituição.</p>
      <Button to="/painel/animais">Voltar para Meus animais</Button>
    </div>
  );
}
