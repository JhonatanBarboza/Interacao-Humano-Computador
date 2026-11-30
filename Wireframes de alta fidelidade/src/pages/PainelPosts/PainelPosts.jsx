import { useRef, useState } from "react";
import { ImagePlus, Pencil, Send, Trash2, X } from "lucide-react";
import { PainelShell } from "../../components/PainelShell/PainelShell";
import { PainelCabecalho } from "../../components/PainelShell/PainelCabecalho";
import { Button } from "../../components/Button/Button";
import { Field } from "../../components/Field/Field";
import { controlClass } from "../../components/Field/controlClass";
import { FilterChip } from "../../components/FilterChip/FilterChip";
import { CampoData } from "../../components/CampoData/CampoData";
import { TIPOS_POST, excluirPost, formatarData, getPosts, salvarPost, useDados } from "../../data";
import { FORMATOS_FOTO, MAX_FOTOS_POST, MAX_MB } from "../../data/regras";
import { processarFotos } from "../../utils/imagem";
import { brParaIso, isoParaBR } from "../../utils/formatos";
import { avisar } from "../../hooks/avisos";
import { PERDER_ALTERACOES, confirmar } from "../../hooks/confirmar";
import { useAlteracoesNaoSalvas } from "../../hooks/useAlteracoesNaoSalvas";
import { useTitulo } from "../../hooks/useTitulo";
import styles from "./PainelPosts.module.css";

function hoje() {
  const d = new Date();
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
}

const novoPost = () => ({ tipo: "resgate", titulo: "", data: hoje(), descricao: "", fotos: [] });
/** No formulário a data fica como DD/MM/AAAA; no armazenamento, ISO. */
const paraFormulario = (post) => ({ ...post, data: isoParaBR(post.data), fotos: post.fotos ?? [] });

function Posts({ abrigo }) {
  useTitulo("Resgates e eventos");
  const dados = useDados();
  const posts = getPosts(dados, abrigo.id);
  const inputFotos = useRef(null);
  const formRef = useRef(null);
  const [base, setBase] = useState(novoPost);
  const [form, setForm] = useState(base);
  const [erros, setErros] = useState({});
  const [erroSalvar, setErroSalvar] = useState("");
  const [recusadas, setRecusadas] = useState([]);
  const editando = !!form.id;
  const alterado = JSON.stringify(form) !== JSON.stringify(base);
  useAlteracoesNaoSalvas(alterado);

  function set(campo, valor) {
    setForm((f) => ({ ...f, [campo]: valor }));
    if (erros[campo]) setErros((e) => ({ ...e, [campo]: undefined }));
  }

  /** Recomeça o formulário a partir de `inicial`, limpando erros e avisos. */
  function reiniciar(inicial) {
    setBase(inicial);
    setForm(inicial);
    setErros({});
    setErroSalvar("");
    setRecusadas([]);
  }

  async function trocarFormulario(inicial) {
    if (alterado && !(await confirmar(PERDER_ALTERACOES))) return false;
    reiniciar(inicial);
    return true;
  }

  async function adicionarFotos(arquivos) {
    const { novas, recusadas } = await processarFotos(arquivos, MAX_FOTOS_POST - form.fotos.length, MAX_FOTOS_POST);
    setRecusadas(recusadas);
    if (novas.length) setForm((f) => ({ ...f, fotos: [...f.fotos, ...novas].slice(0, MAX_FOTOS_POST) }));
  }

  async function editar(post) {
    if (!(await trocarFormulario(paraFormulario(post)))) return;
    formRef.current?.scrollIntoView();
    document.getElementById("post-titulo")?.focus({ preventScroll: true });
  }

  // H29: sem janela de confirmação — o "Desfazer" é a única proteção
  function excluir(post) {
    if (!excluirPost(post.id)) {
      avisar({ mensagem: `Não foi possível excluir “${post.titulo}”.`, erro: true });
      return;
    }
    if (form.id === post.id) reiniciar(novoPost());
    avisar({
      mensagem: `Publicação “${post.titulo}” excluída.`,
      acao: {
        label: "Desfazer",
        onClick: () => {
          if (!salvarPost(post)) avisar({ mensagem: "Não foi possível restaurar a publicação.", erro: true });
        },
      },
    });
  }

  function handleSubmit(ev) {
    ev.preventDefault();
    setErroSalvar("");
    const e = {};
    const dataIso = brParaIso(form.data);
    if (!form.titulo.trim()) e.titulo = "Dê um título à publicação.";
    if (!form.data) e.data = "Informe a data.";
    else if (!dataIso) e.data = "Use uma data válida no formato DD/MM/AAAA.";
    if (!form.descricao.trim()) e.descricao = "Escreva uma descrição.";
    setErros(e);
    if (Object.keys(e).length) {
      document.getElementById(`post-${Object.keys(e)[0]}`)?.focus();
      return;
    }
    const salvo = salvarPost({ ...form, data: dataIso, titulo: form.titulo.trim(), abrigoId: abrigo.id });
    if (!salvo) {
      setErroSalvar("Não foi possível salvar: o armazenamento do navegador está cheio. Remova algumas fotos e tente de novo.");
      avisar({ mensagem: "Falha ao salvar a publicação.", erro: true });
      return;
    }
    avisar({ mensagem: editando ? "Publicação atualizada." : "Publicado! Já aparece no feed da plataforma e na sua página." });
    reiniciar(novoPost());
  }

  return (
    <>
      <PainelCabecalho
        titulo="Resgates e eventos"
        descricao="Divulgue resgates, campanhas e eventos. As publicações aparecem no feed da página inicial e na sua página institucional."
      />

      <form ref={formRef} className={styles.form} onSubmit={handleSubmit} noValidate>
        <div className={styles.formTopo}>
          <h2>{editando ? "Editar publicação" : "Nova publicação"}</h2>
          {editando && (
            <Button variant="ghost" size="sm" onClick={() => trocarFormulario(novoPost())}>
              Cancelar edição
            </Button>
          )}
        </div>

        <fieldset className={styles.tiposGrupo}>
          <legend>Tipo de publicação</legend>
          <div className={styles.tipos}>
            {Object.entries(TIPOS_POST).map(([valor, label]) => (
              <FilterChip exclusivo key={valor} selected={form.tipo === valor} onClick={() => set("tipo", valor)}>
                {label}
              </FilterChip>
            ))}
          </div>
        </fieldset>

        <div className={styles.duas}>
          <Field label="Título" htmlFor="post-titulo" required error={erros.titulo}>
            <input
              id="post-titulo"
              className={controlClass}
              placeholder="Ex.: Feira de adoção no sábado"
              value={form.titulo}
              onChange={(e) => set("titulo", e.target.value)}
            />
          </Field>
          <Field label="Data" htmlFor="post-data" required error={erros.data} hint="Dia/mês/ano">
            <CampoData id="post-data" className={controlClass} value={form.data} onChange={(v) => set("data", v)} />
          </Field>
        </div>

        <Field label="Descrição" htmlFor="post-descricao" required error={erros.descricao}>
          <textarea
            id="post-descricao"
            className={controlClass}
            placeholder="Conte o que aconteceu ou o que vai acontecer, onde e como as pessoas podem participar."
            value={form.descricao}
            onChange={(e) => set("descricao", e.target.value)}
          />
        </Field>

        <fieldset className={styles.tiposGrupo}>
          <legend>
            Fotos (opcional) <span className={styles.contador}>{form.fotos.length}/{MAX_FOTOS_POST}</span>
          </legend>
          <div className={styles.fotos}>
            {form.fotos.map((foto, i) => (
              <div key={`${i}-${foto.slice(-24)}`} className={styles.thumb}>
                <img src={foto} alt={`Foto ${i + 1}`} />
                <button type="button" aria-label={`Remover foto ${i + 1}`} onClick={() => set("fotos", form.fotos.filter((_, j) => j !== i))}>
                  <X size={14} aria-hidden="true" />
                </button>
              </div>
            ))}
            <button
              type="button"
              className={styles.addFoto}
              disabled={form.fotos.length >= MAX_FOTOS_POST}
              aria-describedby="post-fotos-dica"
              onClick={() => inputFotos.current?.click()}
            >
              <ImagePlus size={20} aria-hidden="true" /> Foto
            </button>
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
          </div>
          <p id="post-fotos-dica" className={styles.dica}>
            {Object.values(FORMATOS_FOTO).join(", ")} · até {MAX_MB} MB cada · máximo de {MAX_FOTOS_POST} fotos
            {form.fotos.length >= MAX_FOTOS_POST && " · limite atingido: remova uma para enviar outra"}
          </p>
          <div role="alert">
            {recusadas.length > 0 && (
              <ul className={styles.recusadas}>
                {recusadas.map((r, i) => (
                  <li key={i}>
                    {r.nome} não foi aceito: {r.motivo}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </fieldset>

        {erroSalvar && (
          <p className={styles.erroSalvar} role="alert">
            {erroSalvar}
          </p>
        )}

        <div className={styles.formRodape}>
          {alterado && <span className={styles.pendente}>Há alterações não salvas</span>}
          <Button type="submit">
            <Send size={16} aria-hidden="true" /> {editando ? "Salvar alterações" : "Publicar"}
          </Button>
        </div>
      </form>

      <h2 className={styles.listaTitulo}>Suas publicações ({posts.length})</h2>
      {posts.length === 0 ? (
        <p className={styles.vazio}>Você ainda não publicou nada.</p>
      ) : (
        <ul className={styles.lista}>
          {posts.map((post) => (
            <li key={post.id} className={[styles.item, form.id === post.id ? styles.itemEditando : ""].join(" ")}>
              <div className={styles.itemInfo}>
                <span className={styles.itemMeta}>
                  {TIPOS_POST[post.tipo]} · {formatarData(post.data)}
                </span>
                <strong>{post.titulo}</strong>
                <p>{post.descricao}</p>
              </div>
              <div className={styles.itemAcoes}>
                <button type="button" title="Editar" aria-label={`Editar ${post.titulo}`} onClick={() => editar(post)}>
                  <Pencil size={16} aria-hidden="true" />
                </button>
                <button type="button" title="Excluir" aria-label={`Excluir ${post.titulo}`} onClick={() => excluir(post)}>
                  <Trash2 size={16} aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export function PainelPosts() {
  return <PainelShell>{(abrigo) => <Posts abrigo={abrigo} />}</PainelShell>;
}
